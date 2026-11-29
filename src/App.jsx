import { useEffect, useState } from "react";
import TodayMenuPage from "./pages/TodayMenuPage";
import ReviewPage from "./pages/ReviewPage";
import "./index.css";

const REVIEW_STORAGE_KEY = "hgu-menu-reviews";

// 저장된 리뷰 불러오기
function loadReviews() {
  try {
    const saved = localStorage.getItem(REVIEW_STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const data = JSON.parse(saved);

    if (!Array.isArray(data)) {
      return [];
    }

    return data.filter(
      (review) =>
        review !== null &&
        typeof review === "object" &&
        typeof review.id === "string" &&
        typeof review.dishId === "string" &&
        typeof review.comment === "string" &&
        Number.isInteger(review.rating) &&
        review.rating >= 1 &&
        review.rating <= 5,
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [page, setPage] = useState("home");
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [reviews, setReviews] = useState(loadReviews);
  const [saveError, setSaveError] = useState("");

  // 리뷰가 변경되면 브라우저에 저장
  useEffect(() => {
    try {
      localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviews));

      setSaveError("");
    } catch {
      setSaveError(
        "리뷰를 저장하지 못했습니다. 새로고침하면 사라질 수 있습니다.",
      );
    }
  }, [reviews]);

  // 선택한 메뉴의 리뷰 화면으로 이동
  function handleSelectDish(menu) {
    setSelectedMenu(menu);
    setPage("review");
  }

  // 홈 화면으로 이동
  function handleGoHome() {
    setPage("home");
    setSelectedMenu(null);
  }

  // 리뷰 추가
  function handleAddReview(input) {
    const newReview = {
      id: Date.now().toString() + "-" + Math.random().toString(36).slice(2),
      dishId: input.dishId,
      rating: input.rating,
      comment: input.comment.trim(),
      createdAt: new Date().toISOString(),
    };

    setReviews((previousReviews) => [...previousReviews, newReview]);
  }

  return (
    <div className="recipe-app-shell">
      <header className="app-header">
        <h1>
          <button type="button" className="app-title" onClick={handleGoHome}>
            오늘의 메뉴 IN HGU
          </button>
        </h1>
      </header>

      <main id="top" className="recipe-main">
        {saveError && <p role="alert">{saveError}</p>}

        {page === "home" && (
          <TodayMenuPage reviews={reviews} onSelectDish={handleSelectDish} />
        )}

        {page === "review" && selectedMenu && (
          <ReviewPage
            menu={selectedMenu}
            reviews={reviews}
            onAddReview={handleAddReview}
            onBack={handleGoHome}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>오늘의 메뉴 IN HGU</p>

        <p>
          Based on{" "}
          <a
            href="https://github.com/a2rp/recipe-box"
            target="_blank"
            rel="noopener noreferrer"
          >
            Recipe Box
          </a>{" "}
          by Ashish Ranjan
        </p>
      </footer>
    </div>
  );
}
