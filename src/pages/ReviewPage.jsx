import ReviewList from "../components/review/ReviewList";
import ReviewForm from "../components/review/ReviewForm";
import { getAverageRating } from "../utils/reviewUtils";
import "../components/review/review.css";

export default function ReviewPage({ menu, reviews, onAddReview, onBack, reviewsLoading, reviewError }) {
  if (!menu) {
    return <p>메뉴를 선택해주세요.</p>;
  }

  const menuReviews = reviews.filter((review) => review.dishId === menu.dishId);

  const average = getAverageRating(menuReviews);

  const handleAddReview = (input) => {
    return onAddReview({
      dishId: menu.dishId,
      rating: input.rating,
      comment: input.comment,
    });
  };

  return (
    <section className="review-page mx-auto" style={{ maxWidth: "720px" }}>
      <button type="button" className="btn btn-outline-secondary btn-sm mb-3" onClick={onBack}>
        ← 뒤로가기
      </button>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h2 className="card-title fw-bold text-hgu">{menu.name}</h2>
          <p className="text-secondary mb-3">
            {menu.cafeteria}
            {menu.corner ? " / " + menu.corner : ""}
          </p>

          {!reviewsLoading && !reviewError && (
            <div className="d-flex gap-2">
              {typeof average === "number" ? (
                <span className="badge text-bg-warning fs-6">★ {average.toFixed(1)}</span>
              ) : (
                <span className="badge text-bg-light border fs-6">{average}</span>
              )}
              <span className="badge text-bg-secondary fs-6">리뷰 {menuReviews.length}개</span>
            </div>
          )}
        </div>
      </div>

      {!reviewsLoading && !reviewError && (
        <div className="card shadow-sm mb-4">
          <h3 className="card-header fs-5 fw-bold">작성된 리뷰</h3>
          <div className="card-body">
            <ReviewList reviews={menuReviews} />
          </div>
        </div>
      )}

      <div className="card shadow-sm">
        <h3 className="card-header fs-5 fw-bold">리뷰 작성</h3>
        <div className="card-body">
          <ReviewForm
            key={menu.dishId}
            onAddReview={handleAddReview}
            disabled={reviewsLoading || Boolean(reviewError)}
          />
        </div>
      </div>
    </section>
  );
}
