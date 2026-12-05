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
    window.scrollTo(0, 0);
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
    <div className="d-flex flex-column min-vh-100 bg-light">
      {/* 상단 Navbar: 사이트 이름 + 오른쪽 햄버거 버튼 */}
      <nav className="navbar navbar-dark bg-hgu shadow-sm">
        <div className="container position-relative">
          {/* 제목을 가운데에 두기 위해 햄버거 버튼과 같은 너비의 빈 칸 */}
          <span className="invisible p-2" style={{ width: "42px" }} aria-hidden="true"></span>

          <button
            type="button"
            className="navbar-brand btn btn-link text-white fw-bold fs-4 text-decoration-none mx-auto"
            onClick={handleGoHome}
          >
            오늘의 메뉴 IN HGU
          </button>

          {/* 햄버거 버튼: 흰색 선 세 줄 (열려 있으면 배경이 밝아진다) */}
          <button
            type="button"
            className={"hamburger-button btn border-0 rounded-3 p-2" + (menuOpen ? " open" : "")}
            aria-label="메뉴 열기"
            aria-expanded={menuOpen}
            aria-controls="side-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="d-flex flex-column gap-1">
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
            </span>
          </button>

          {menuOpen && (
            <div id="side-menu" className="side-menu card shadow">
              <div className="list-group list-group-flush">
                <button
                  type="button"
                  className={"list-group-item list-group-item-action" + (page === "home" ? " active" : "")}
                  onClick={() => goToPage("home")}
                >
                  오늘의 메뉴
                </button>
                <button
                  type="button"
                  className={"list-group-item list-group-item-action" + (page === "allMenu" ? " active" : "")}
                  onClick={() => goToPage("allMenu")}
                >
                  전체 메뉴
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>

      <main id="top" className="container py-4 flex-grow-1">
        {reviewsLoading && <p className="text-secondary" role="status">리뷰를 불러오는 중입니다…</p>}
        {reviewError && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
            <span>{reviewError}</span>
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={retryReviews}>
              리뷰 다시 불러오기
            </button>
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

      {/* 하단 Footer */}
      <footer className="bg-white border-top py-3 text-center text-secondary small">
        <p className="mb-1">오늘의 메뉴 IN HGU</p>
        <p className="mb-0">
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
