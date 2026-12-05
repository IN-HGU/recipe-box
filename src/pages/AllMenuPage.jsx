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
    <section lang="ko" aria-labelledby="all-menu-title">
      <button type="button" className="btn btn-outline-secondary btn-sm mb-3" onClick={onBack}>
        ← 뒤로가기
      </button>

      <header className="mb-3">
        <h1 id="all-menu-title" className="fw-bold text-hgu">전체 메뉴</h1>
        <p className="text-secondary mb-0">
          {formatShortDate(firstDate)} ~ {formatShortDate(lastDate)} 동안 나온 메뉴{" "}
          <span className="badge bg-hgu">{dishCount}개</span>
        </p>
      </header>

      <div className="mb-4" style={{ maxWidth: "360px" }}>
        <label htmlFor="all-menu-search" className="form-label fw-bold">메뉴 검색</label>
        <input
          id="all-menu-search"
          type="search"
          className="form-control"
          value={keyword}
          placeholder="예: 돈까스"
          onChange={(event) => setKeyword(event.target.value)}
        />
      </div>

      {dishCount === 0 && <div className="alert alert-secondary">검색 결과가 없습니다.</div>}

      <div className="row g-4 align-items-start">
        {cafeterias.map(
          (cafeteria) =>
            cafeteria.corners.length > 0 && (
              <div key={cafeteria.key} className="col-12 col-md-6 col-lg-4">
                <article className="card shadow-sm border-0">
                  <h2 className="card-header bg-hgu-subtle text-hgu fs-5 fw-bold text-center py-3 border-0">
                    {cafeteria.name}
                  </h2>
                  <div className="card-body">
                    {cafeteria.corners.map((corner) => (
                      <section key={corner.name} className="mb-3">
                        {/* 코너가 없는 식당(맘스키친, 라운지)은 코너 제목을 생략한다 */}
                        {corner.name !== "메뉴" && <h3 className="fs-6 fw-bold text-hgu mb-2">{corner.name}</h3>}
                        <div className="list-group">
                          {corner.dishes.map((dish) => (
                            <MenuItem
                              key={dish.dishId}
                              dish={dish}
                              average={averages[dish.dishId]}
                              detail={`마지막 제공 ${formatShortDate(dish.lastServed)}`}
                              onSelectDish={onSelectDish}
                            />
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                </article>
              </div>
            ),
        )}
      </div>
    </section>
  );
}
