import { useRef, useState } from "react";
import { getReviewErrorMessage } from "../../api/reviewApi";

export default function ReviewForm({ onAddReview, disabled = false }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  const commentRef = useRef(null);
  const submittingRef = useRef(false);

  const handleSubmit = async event => {
    event.preventDefault();
    if (submittingRef.current || disabled) return;
    setSuccess("");

    let hasText = false; // 리뷰 내용에 공백이 아닌 문자가 있는지 확인

    for (let i = 0; i < comment.length; i++) {
      if (comment[i] !== " " && comment[i] !== "\n" && comment[i] !== "\r" && comment[i] !== "\t") {
        hasText = true;
      }
    }

    if (!hasText) {
      setError("리뷰 내용을 입력해주세요.");
      commentRef.current.focus();
      return;
    }

    if (comment.trim().length > 500) {
      setError("리뷰는 500자 이내로 작성해주세요.");
      commentRef.current.focus();
      return;
    }

    if (rating !== 1 && rating !== 2 && rating !== 3 && rating !== 4 && rating !== 5) {
      setError("별점은 1~5점으로 선택해주세요.");
      return;
    }

    submittingRef.current = true;
    setSaving(true);
    setError("");
    try {
      await onAddReview({ rating, comment: comment.trim() });
      setRating(5);
      setComment("");
      setSuccess("리뷰가 저장되었습니다.");
    } catch (error) {
      console.error("리뷰 저장 실패:", error);
      setError(error.code ? getReviewErrorMessage(error) : error.message);
    } finally {
      submittingRef.current = false;
      setSaving(false);
      commentRef.current?.focus();
    }
  };

  return (
    <form className="review-form" onSubmit={handleSubmit} aria-busy={saving}>
      <label>
        별점
        <select disabled={saving || disabled} value={rating} onChange={event => setRating(Number(event.target.value))}>
          <option value={1}>1점</option>
          <option value={2}>2점</option>
          <option value={3}>3점</option>
          <option value={4}>4점</option>
          <option value={5}>5점</option>
        </select>
      </label>

      <label>
        리뷰 내용
        <textarea
          ref={commentRef}
          rows={4}
          maxLength={500}
          readOnly={saving || disabled}
          value={comment}
          onChange={event => setComment(event.target.value)}
          placeholder="메뉴에 대한 의견을 입력하세요."
        />
      </label>

      <p className="review-error" role="alert">{error}</p>
      <p role="status">{saving ? "리뷰를 저장하고 있습니다…" : success}</p>

      <button type="submit" disabled={saving || disabled}>
        {saving ? "저장 중…" : "리뷰 등록"}
      </button>
    </form>
  );
}
