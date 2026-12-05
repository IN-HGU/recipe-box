import { useState } from "react";
import MenuItem from "./MenuItem";

// 지금 시각(한국 시간)에 맞는 식사 이름: 10시 전 아침, 15시 전 점심, 그 뒤 저녁
function getCurrentMeal() {
    const hour = Number(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Seoul", hour: "numeric", hourCycle: "h23" }),
    );
    if (hour < 10) return "아침";
    if (hour < 15) return "점심";
    return "저녁";
}

// 처음 보여줄 식사 탭: 지금 시간대 식사가 있으면 그것, 없으면 메뉴가 있는 첫 식사
function getDefaultIndex(sections) {
    const currentMeal = getCurrentMeal();
    const currentIndex = sections.findIndex(
        (section) => section.label === currentMeal && section.options.length > 0,
    );
    if (currentIndex !== -1) return currentIndex;

    const firstWithMenu = sections.findIndex((section) => section.options.length > 0);
    return firstWithMenu === -1 ? 0 : firstWithMenu;
}

// 식사 한 개(아침/점심/저녁)의 메뉴 목록
function MealMenu({ section, ratingSummaries, onSelectDish }) {
    if (section.options.length === 0) {
        return <p className="text-secondary small mb-0">이 시간에는 메뉴가 없습니다.</p>;
    }

    return section.options.map((dishes, optionIndex) => (
        <div key={optionIndex}>
            {optionIndex > 0 && <p className="text-center text-secondary small my-2">또는</p>}
            <div className="list-group">
                {dishes.map((dish, dishIndex) => {
                    const rating = ratingSummaries.get(dish.dishId);
                    const average = rating ? rating.total / rating.count : null;

                    return (
                        <MenuItem
                            key={`${dish.dishId}-${dishIndex}`}
                            dish={dish}
                            average={average}
                            onSelectDish={dish.dishId ? onSelectDish : undefined}
                        />
                    );
                })}
            </div>
        </div>
    ));
}

// 식당(또는 학생식당의 코너) 하나를 Bootstrap Card로 보여준다.
// 아침/점심/저녁처럼 식사가 여러 개면 nav-pills 탭으로 하나씩 보여준다.
export default function CafeteriaSection({ cafeteria, ratingSummaries, onSelectDish }) {
    const { sections } = cafeteria;
    const hasMenu = sections.some((section) => section.options.length > 0);
    const useTabs = hasMenu && sections.length > 1 && sections.every((section) => section.label);
    const [selectedIndex, setSelectedIndex] = useState(() => getDefaultIndex(sections));

    return (
        <article className="card shadow-sm border-0">
            <h3 className="card-header bg-hgu-subtle text-hgu fs-5 fw-bold text-center py-3 border-0">
                {cafeteria.name}
            </h3>
            <div className="card-body">
                {cafeteria.unassigned && (
                    <p className="text-secondary small">일부 메뉴가 누락되어 코너 또는 식사 시간대를 확인할 수 없습니다.</p>
                )}

                {/* 메뉴가 없는 곳은 같은 카드 안에 한 줄만 보여준다 */}
                {!hasMenu && !cafeteria.unassigned && (
                    <p className="text-secondary text-center small mb-0">
                        {cafeteria.unavailable ? "식단을 확인할 수 없습니다." : "오늘 메뉴가 없습니다."}
                    </p>
                )}

                {hasMenu && (useTabs ? (
                    <>
                        <ul className="nav nav-pills nav-fill mb-3">
                            {sections.map((section, index) => (
                                <li key={section.sourceRow} className="nav-item">
                                    <button
                                        type="button"
                                        className={"nav-link py-1" + (index === selectedIndex ? " active" : "")}
                                        onClick={() => setSelectedIndex(index)}
                                    >
                                        {section.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <MealMenu
                            section={sections[selectedIndex]}
                            ratingSummaries={ratingSummaries}
                            onSelectDish={onSelectDish}
                        />
                    </>
                ) : (
                    sections.map((section) => (
                        <section key={section.sourceRow} className="mb-3">
                            {section.label && <h4 className="fs-6 fw-bold text-hgu mb-2">{section.label}</h4>}
                            <MealMenu
                                section={section}
                                ratingSummaries={ratingSummaries}
                                onSelectDish={onSelectDish}
                            />
                        </section>
                    ))
                ))}
            </div>
        </article>
    );
}
