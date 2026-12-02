import { useEffect, useState } from "react";
import TodayMenuPage from "./pages/TodayMenuPage";
import ReviewPage from "./pages/ReviewPage";
import { getReviewErrorMessage, saveReview, subscribeReviews } from "./api/reviewApi";
import "./index.css";

export default function App() {
  const [page, setPage] = useState("home");
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewError, setReviewError] = useState("");
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewAttempt, setReviewAttempt] = useState(0);

  // Firestore 변경을 구독하고 화면을 떠날 때 구독을 해제한다.
  useEffect(() => {
    return subscribeReviews(
      (data) => {
        setReviews(data);
        setReviewError("");
        setReviewsLoading(false);
      },
      (error) => {
        console.error("리뷰 조회 실패:", error);
        setReviewError(getReviewErrorMessage(error));
        setReviewsLoading(false);
      },
    );
  }, [reviewAttempt]);

  function retryReviews() {
    setReviewError("");
    setReviewsLoading(true);
    setReviewAttempt((previous) => previous + 1);
  }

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
  async function handleAddReview(input) {
    await saveReview(input);
    // 목록 갱신은 위 구독에서 처리하여 같은 리뷰가 두 번 추가되지 않게 한다.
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
        {reviewsLoading && <p role="status">리뷰를 불러오는 중입니다…</p>}
        {reviewError && (
          <div role="alert">
            <p>{reviewError}</p>
            <button type="button" onClick={retryReviews}>리뷰 다시 불러오기</button>
          </div>
        )}

        {page === "home" && (
          <TodayMenuPage reviews={reviews} onSelectDish={handleSelectDish} />
        )}

        {page === "review" && selectedMenu && (
          <ReviewPage
            menu={selectedMenu}
            reviews={reviews}
            onAddReview={handleAddReview}
            onBack={handleGoHome}
            reviewsLoading={reviewsLoading}
            reviewError={reviewError}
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
