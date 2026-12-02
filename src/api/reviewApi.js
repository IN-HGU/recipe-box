import { addDoc, collection, onSnapshot, serverTimestamp } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import { auth, db } from "../firebase";

let loginPromise = null;

async function getReviewAuthor() {
  // 새로고침할 때 기존 익명 로그인 복원이 끝난 후 확인한다.
  await auth.authStateReady();
  if (auth.currentUser) return auth.currentUser;

  if (!loginPromise) {
    loginPromise = signInAnonymously(auth).finally(() => {
      loginPromise = null;
    });
  }

  const result = await loginPromise;
  return result.user;
}

export function subscribeReviews(onChange, onError) {
  return onSnapshot(
    collection(db, "reviews"),
    { includeMetadataChanges: true },
    (snapshot) => {
      const reviews = [];

      for (const document of snapshot.docs) {
        // 서버 저장이 완료된 리뷰만 목록과 평균에 반영한다.
        if (document.metadata.hasPendingWrites) continue;

        const data = document.data();
        if (
          typeof data.dishId !== "string" ||
          typeof data.comment !== "string" ||
          !Number.isInteger(data.rating) ||
          data.rating < 1 || data.rating > 5
        ) continue;

        reviews.push({
          id: document.id,
          dishId: data.dishId,
          rating: data.rating,
          comment: data.comment,
          // 기존 랭킹 계산에서 사용할 수 있도록 Timestamp를 숫자로 변환한다.
          createdAt: data.createdAt?.toMillis?.() ?? 0,
        });
      }

      reviews.sort((first, second) => first.createdAt - second.createdAt);
      onChange(reviews);
    },
    onError,
  );
}

export async function saveReview(input) {
  const comment = typeof input.comment === "string" ? input.comment.trim() : "";

  if (typeof input.dishId !== "string" || !input.dishId || input.dishId.length > 200) {
    throw new Error("메뉴를 다시 선택해주세요.");
  }
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw new Error("별점은 1~5점으로 선택해주세요.");
  }
  if (!comment || comment.length > 500) {
    throw new Error("리뷰는 공백을 제외한 내용이 있어야 하며 500자 이내로 작성해주세요.");
  }

  const author = await getReviewAuthor();
  return addDoc(collection(db, "reviews"), {
    dishId: input.dishId,
    rating: input.rating,
    comment,
    authorId: author.uid,
    createdAt: serverTimestamp(),
  });
}

export function getReviewErrorMessage(error) {
  if (error.code === "permission-denied") {
    return "리뷰 접근 권한이 없습니다. 관리자에게 문의해주세요.";
  }
  if (error.code?.startsWith("auth/")) {
    return "리뷰 작성자 인증에 실패했습니다. 잠시 후 다시 시도해주세요.";
  }
  return "리뷰 서버에 연결하지 못했습니다. 네트워크를 확인하고 다시 시도해주세요.";
}
