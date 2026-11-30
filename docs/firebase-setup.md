# Firebase 리뷰 저장 설정

## 콘솔 설정

1. `today-menu-in-hgu` Firebase 프로젝트에서 Cloud Firestore Standard 데이터베이스 `(default)`를 생성한다.
2. Authentication → 로그인 방법 → 익명(Anonymous)을 활성화한다.
3. Firestore → 규칙에 저장소 루트의 `firestore.rules` 내용을 복사하고 게시한다. 이 파일을 GitHub에 올리는 것만으로 규칙이 적용되지는 않는다.
4. `src/firebase.js`의 웹 앱 설정이 팀 프로젝트의 설정인지 확인한다.

리뷰 조회는 공개이며, 등록할 때 익명 인증을 수행한다. 수정·삭제는 허용하지 않는다. 익명 인증은 학교 구성원 인증이나 중복 계정 방지 수단이 아니다.

## 데이터 흐름

- `src/api/reviewApi.js`: Firestore 실시간 구독, 익명 인증, 입력 검증, 리뷰 저장.
- `src/App.jsx`: 구독한 리뷰를 state로 관리하여 메뉴 평점과 리뷰 화면에 전달.
- `src/pages/ReviewPage.jsx`: 메뉴의 dishId를 포함한 저장 요청을 부모에게 전달.
- `src/components/review/ReviewForm.jsx`: 서버 저장 완료까지 기다리고, 실패 시 입력 유지.

작성 시각은 서버 Timestamp로 저장한 뒤 조회 시 밀리초로 변환한다. 기존 랭킹의 최근 30분 기준은 그대로 사용한다. 서버 저장 대기 중인 리뷰는 목록과 평균에 포함하지 않는다.

기존 localStorage의 `hgu-menu-reviews`는 삭제하지 않으며 자동 업로드하지 않는다. 화면은 이제 Firestore 리뷰만 표시한다. 실제 공유 데이터에 mock 리뷰를 자동으로 넣지 않는다.

## 실행 및 검증

```bash
npm run dev
npm run build
```

1. 메뉴를 선택하고 별점·댓글을 등록한다. 저장 중 버튼이 비활성화되고 성공 후 입력이 초기화되는지 확인한다.
2. Firebase Console → Firestore → 데이터에서 `reviews` 문서와 dishId, rating, comment, authorId, createdAt을 확인한다.
3. 새로고침 후 동일 메뉴를 선택하여 리뷰가 유지되는지 확인한다.
4. 다른 브라우저에서도 동일 메뉴의 리뷰와 평균이 표시되는지 확인한다.
5. 빈 댓글·500자 초과·잘못된 별점을 차단하는지 확인한다. 저장 실패 시 댓글이 유지되어야 한다.

`permission-denied`는 게시된 Firestore 규칙을, `auth/operation-not-allowed`는 익명 인증 활성화를 확인한다. 인터넷 연결이 끊기면 저장이 대기할 수 있으므로 성공 메시지를 확인한 뒤 페이지를 떠난다.

초기 MVP는 전체 리뷰를 구독한다. 데이터가 많아지면 메뉴별 조회와 별도 평점 집계로 읽기 범위를 줄여야 한다. 이 코드는 리뷰 데이터의 실시간 공유를 구현하며, 랭킹의 최소 리뷰 3개·10분 갱신 조건은 별도 작업이다.
