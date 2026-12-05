export function getAverageRating(reviews) {
  if (reviews.length === 0) {
    return "평가 없음";
  }

  let total = 0;

  for (let i = 0; i < reviews.length; i++) {
    total = total + reviews[i].rating;
  }

  return total / reviews.length;
}

// 리뷰 작성 시간(밀리초 숫자)을 "2026.12.05 14:30" 형태의 글자로 바꾼다.
// 저장 직후에는 서버 시간이 아직 없어서 0이 들어올 수 있으므로 따로 처리한다.
export function formatReviewDate(createdAt) {
  if (!createdAt) {
    return "작성 시간 확인 중";
  }

  const date = new Date(createdAt);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");

  return `${year}.${month}.${day} ${hour}:${minute}`;
}
