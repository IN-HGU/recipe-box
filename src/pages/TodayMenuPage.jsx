import { useEffect, useState } from "react";
import CafeteriaSection from "../components/campusMenu/CafeteriaSection";
import { fetchMenu, todayInKorea } from "../components/campusMenu/menuApi";
import "../components/campusMenu/style.css";

const RANKING_WINDOW_MS = 30 * 60 * 1000;
const RANKING_LIMIT = 5;
const MIN_RANKING_REVIEWS = 3;

function addRating(summaries, dishId, rating) {
    if (!summaries.has(dishId)) {
        summaries.set(dishId, { total: 0, count: 0 });
    }

    const summary = summaries.get(dishId);
    summary.total += rating;
    summary.count += 1;
}

function getRatingSummaries(reviews, now) {
    const allRatings = new Map();
    const recentRatings = new Map();
    const windowStart = now - RANKING_WINDOW_MS;

    for (const review of reviews) {
        const { dishId, rating, createdAt } = review;
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) continue;

        addRating(allRatings, dishId, rating);

        // Review timestamps can be milliseconds or ISO date strings.
        const reviewTime = typeof createdAt === "number" ? createdAt : Date.parse(createdAt);
        if (reviewTime > windowStart && reviewTime <= now) {
            addRating(recentRatings, dishId, rating);
        }
    }

    return { allRatings, recentRatings };
}

function getTopDishes(cafeterias, recentRatings) {
    const sections = cafeterias.flatMap((cafeteria) => cafeteria.sections);
    const dishes = sections.flatMap((section) => section.options.flat());
    const rankedDishes = [];
    const seenDishIds = new Set();

    for (const dish of dishes) {
        if (!dish.dishId) continue;
        const rating = recentRatings.get(dish.dishId);
        if (!rating || rating.count < MIN_RANKING_REVIEWS) continue;
        if (seenDishIds.has(dish.dishId)) continue;

        seenDishIds.add(dish.dishId);
        rankedDishes.push({
            dish,
            average: rating.total / rating.count,
            count: rating.count,
        });
    }

    // Break ties by putting the dish with more recent reviews first.
    rankedDishes.sort((first, second) => {
        if (first.average !== second.average) return second.average - first.average;
        return second.count - first.count;
    });

    return rankedDishes.slice(0, RANKING_LIMIT);
}

// 학생식당은 코너(든든한동, H:plate 등)마다 카드를 따로 만든다.
// 섹션 이름이 "든든한동 · 아침"이면 "든든한동" 카드 안에 "아침"으로 넣는다.
function splitCorners(cafeteria) {
    const cornerCards = [];

    for (const section of cafeteria.sections) {
        const [corner, meal] = section.label.split(" · ");
        let card = cornerCards.find((item) => item.name === corner);
        if (!card) {
            card = { key: `${cafeteria.key}-${corner}`, name: corner, sections: [] };
            cornerCards.push(card);
        }
        card.sections.push({ ...section, label: meal || "" });
    }

    return cornerCards;
}

// 화면에 보여줄 묶음을 만든다: [{ title: "학생식당", cards }, { title: "다른 식당", cards }]
// 메뉴가 없는 곳도 같은 모양의 카드로 보여준다.
function buildGroups(cafeterias) {
    const haksik = { title: "학생식당", cards: [] };
    const others = { title: "다른 식당", cards: [] };

    for (const cafeteria of cafeterias) {
        if (cafeteria.key === "haksik") {
            const canSplit = !cafeteria.unassigned && cafeteria.sections.length > 0;
            haksik.cards.push(...(canSplit ? splitCorners(cafeteria) : [cafeteria]));
        } else {
            others.cards.push(cafeteria);
        }
    }

    return [haksik, others].filter((group) => group.cards.length > 0);
}

export default function TodayMenuPage({ reviews = [], onSelectDish }) {
    const [date] = useState(todayInKorea);
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState(null);
    const [now, setNow] = useState(Date.now);

    useEffect(() => {
        if (!reviews.length) return;

        setNow(Date.now());
        const timer = setInterval(() => setNow(Date.now()), 600000);
        return () => clearInterval(timer);
    }, [reviews.length]);

    useEffect(() => {
        const controller = new AbortController();

        async function loadMenu() {
            try {
                const cafeterias = await fetchMenu(date, controller.signal);
                if (!controller.signal.aborted) setResult({ cafeterias });
            } catch {
                if (!controller.signal.aborted) setResult({ failed: true });
            }
        }

        loadMenu();
        return () => controller.abort();
    }, [date, attempt]);

    const { allRatings, recentRatings } = getRatingSummaries(reviews, now);
    const topDishes = getTopDishes(result?.cafeterias ?? [], recentRatings);
    const groups = buildGroups(result?.cafeterias ?? []);

    function retry() {
        setResult(null);
        setAttempt((previous) => previous + 1);
    }

    return (
        <section lang="ko" aria-labelledby="campus-menu-title">
            <header className="d-flex justify-content-between align-items-end mb-4">
                <h1 id="campus-menu-title" className="fw-bold text-hgu mb-0">오늘의 메뉴</h1>
                <time className="badge text-bg-secondary fs-6" dateTime={date}>{date}</time>
            </header>
            {!result && (
                <div className="text-center text-secondary py-5" role="status">
                    <div className="spinner-border text-hgu mb-2" aria-hidden="true"></div>
                    <p className="mb-0">식단을 불러오는 중입니다…</p>
                </div>
            )}
            {result?.failed && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center">
                    <span role="alert">식단을 불러오지 못했습니다.</span>
                    <button type="button" className="btn btn-outline-danger btn-sm" onClick={retry}>다시 시도</button>
                </div>
            )}
            {result?.cafeterias && (
                <>
                    {topDishes.length === 0 ? (
                        <p className="alert alert-light border small py-2 mb-4">
                            🏆 최근 30분 인기 메뉴: 아직 리뷰가 {MIN_RANKING_REVIEWS}개 이상 쌓인 메뉴가 없어요.
                        </p>
                    ) : (
                        <section className="card border-warning shadow-sm mb-4" aria-labelledby="campus-menu-ranking-title">
                            <div className="card-body">
                                <h2 id="campus-menu-ranking-title" className="fs-5 fw-bold mb-3">
                                    🏆 최근 30분 인기 메뉴 TOP 5
                                </h2>
                                <ol className="list-group list-group-numbered" tabIndex={0}>
                                    {topDishes.map(({ dish, average }) => (
                                        <li
                                            key={dish.dishId}
                                            className="list-group-item d-flex justify-content-between align-items-start"
                                        >
                                            <div className="ms-2 me-auto">
                                                <div className="fw-bold">{dish.name}</div>
                                                <small className="text-secondary">{dish.cafeteria}</small>
                                            </div>
                                            <span className="badge rounded-pill text-bg-warning">★ {average.toFixed(1)}</span>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        </section>
                    )}

                    {groups.map((group) => (
                        <section key={group.title} className="mb-4">
                            <h2 className="fs-4 fw-bold text-hgu border-bottom pb-2 mb-3">{group.title}</h2>
                            {/* 화면이 넓으면 한 줄에 3개(col-lg-4), 중간이면 2개(col-md-6), 좁으면 1개(col-12) */}
                            <div className="row g-4 align-items-start">
                                {group.cards.map((card) => (
                                    <div key={card.key} className="col-12 col-md-6 col-lg-4">
                                        <CafeteriaSection
                                            cafeteria={card}
                                            ratingSummaries={allRatings}
                                            onSelectDish={onSelectDish}
                                        />
                                    </div>
                                ))}
                            </div>
                        </section>
                    ))}

                    {groups.length === 0 && (
                        <p className="alert alert-secondary">오늘은 운영하는 식당이 없습니다.</p>
                    )}
                </>
            )}
        </section>
    );
}
