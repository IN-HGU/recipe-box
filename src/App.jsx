import { useEffect, useState } from "react";
import TodayMenuPage from "./pages/TodayMenuPage";
import ReviewPage from "./pages/ReviewPage";
import AllMenuPage from "./pages/AllMenuPage";
import { getReviewErrorMessage, saveReview, subscribeReviews } from "./api/reviewApi";
import "./index.css";

export default function App() {
  const [page, setPage] = useState("home");
  // 리뷰 화면에서 뒤로가기를 누르면 돌아갈 화면 ("home" 또는 "allMenu")
  const [previousPage, setPreviousPage] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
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

  // 선택한 메뉴의 리뷰 화면으로 이동 (지금 화면을 기억해 둔다)
  function handleSelectDish(menu) {
    setPreviousPage(page);
    setSelectedMenu(menu);
    setPage("review");
  }

  // 원하는 화면으로 이동하고 햄버거 메뉴를 닫는다.
  function goToPage(nextPage) {
    setPage(nextPage);
    setSelectedMenu(null);
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }

  // 홈 화면으로 이동
  function handleGoHome() {
    goToPage("home");
  }

  // 리뷰 화면에서 뒤로가기: 들어오기 전 화면으로 돌아간다.
  function handleBackFromReview() {
    goToPage(previousPage);
  }

  // 리뷰 추가
  async function handleAddReview(input) {
    await saveReview(input);
    // 목록 갱신은 위 구독에서 처리하여 같은 리뷰가 두 번 추가되지 않게 한다.
  }

  return (
    <div className="recipe-app-shell">
      <header className="app-header">
        <button
          type="button"
          className="hamburger-button"
          aria-label="메뉴 열기"
          aria-expanded={menuOpen}
          aria-controls="side-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

        <h1>
          <button type="button" className="app-title" onClick={handleGoHome}>
            오늘의 메뉴 IN HGU
          </button>
        </h1>

        {menuOpen && (
          <nav id="side-menu" className="side-menu" aria-label="페이지 이동">
            <ul>
              <li>
                <button
                  type="button"
                  className={page === "home" ? "active" : ""}
                  onClick={() => goToPage("home")}
                >
                  오늘의 메뉴
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={page === "allMenu" ? "active" : ""}
                  onClick={() => goToPage("allMenu")}
                >
                  전체 메뉴
                </button>
              </li>
            </ul>
          </nav>
        )}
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

        {page === "allMenu" && (
          <AllMenuPage reviews={reviews} onSelectDish={handleSelectDish} onBack={handleGoHome} />
        )}

        {page === "review" && selectedMenu && (
          <ReviewPage
            menu={selectedMenu}
            reviews={reviews}
            onAddReview={handleAddReview}
            onBack={handleBackFromReview}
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
