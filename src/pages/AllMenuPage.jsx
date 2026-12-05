import { useState } from "react";
import MenuItem from "../components/campusMenu/MenuItem";
import { allMenu, menuDates } from "../data/allMenu";
import "../components/campusMenu/style.css";

// 메뉴별 평균 별점을 구한다. (dishId → 평균)
function getAverageRatings(reviews) {
  const totals = {};

  for (const review of reviews) {
    if (!totals[review.dishId]) {
      totals[review.dishId] = { total: 0, count: 0 };
    }
    totals[review.dishId].total += review.rating;
    totals[review.dishId].count += 1;
  }

  const averages = {};
  for (const dishId in totals) {
    averages[dishId] = totals[dishId].total / totals[dishId].count;
  }
  return averages;
}

// "2026-12-02" → "12.02"
function formatShortDate(date) {
  return date.slice(5).replace("-", ".");
}

export default function AllMenuPage({ reviews = [], onSelectDish, onBack }) {
  const [keyword, setKeyword] = useState("");

  const averages = getAverageRatings(reviews);
  const searchText = keyword.trim();
  const firstDate = menuDates[0];
  const lastDate = menuDates[menuDates.length - 1];

  // 검색어가 들어간 메뉴만 남기고, 메뉴가 하나도 없는 코너는 빼고 보여준다.
  const cafeterias = allMenu.map((cafeteria) => ({
    ...cafeteria,
    corners: cafeteria.corners
      .map((corner) => ({
        ...corner,
        dishes: corner.dishes.filter((dish) => dish.name.includes(searchText)),
      }))
      .filter((corner) => corner.dishes.length > 0),
  }));

  let dishCount = 0;
  for (const cafeteria of cafeterias) {
    for (const corner of cafeteria.corners) {
      dishCount += corner.dishes.length;
    }
  }

  return (
    <section className="campus-menu" lang="ko" aria-labelledby="all-menu-title">
      <button type="button" onClick={onBack}>
        뒤로가기
      </button>

      <header className="campus-menu-heading">
        <h1 id="all-menu-title">전체 메뉴</h1>
        <p className="all-menu-period">
          {formatShortDate(firstDate)} ~ {formatShortDate(lastDate)} 동안 나온 메뉴 {dishCount}개
        </p>
      </header>

      <label className="all-menu-search">
        메뉴 검색
        <input
          type="search"
          value={keyword}
          placeholder="예: 돈까스"
          onChange={(event) => setKeyword(event.target.value)}
        />
      </label>

      {dishCount === 0 && <p>검색 결과가 없습니다.</p>}

      <div className="campus-menu-grid">
        {cafeterias.map(
          (cafeteria) =>
            cafeteria.corners.length > 0 && (
              <article key={cafeteria.key} className="campus-menu-card">
                <h2>{cafeteria.name}</h2>
                {cafeteria.corners.map((corner) => (
                  <section key={corner.name}>
                    <h3>{corner.name}</h3>
                    <ul>
                      {corner.dishes.map((dish) => (
                        <MenuItem
                          key={dish.dishId}
                          dish={dish}
                          average={averages[dish.dishId]}
                          detail={`마지막 제공 ${formatShortDate(dish.lastServed)}`}
                          onSelectDish={onSelectDish}
                        />
                      ))}
                    </ul>
                  </section>
                ))}
              </article>
            ),
        )}
      </div>
    </section>
  );
}
