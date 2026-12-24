# 변경 기록

패키지(`@ella-ds/tokens`, `@ella-ds/css`, `@ella-ds/vue`, `@ella-ds/react`)는 같은 버전으로 함께 배포한다.
0.x 동안은 마이너 버전에서 테마 값과 API가 바뀔 수 있다.

## 0.2.0 (2026-12-24)

### 추가
- **Table** (T57): 열 정의(`columns`)와 행(`rows`)으로 그리는 데이터 표. `caption` 필수(`hideCaption`으로 화면에서만 숨김), `density`, `emptyText`, `rowKey`, 열마다 `align`·`width`·`render`(Vue는 `cell-<key>` 슬롯). 가로로 넘칠 때만 키보드로 스크롤할 수 있는 영역이 된다. 행 타입은 interface도 받고, Vue는 행 타입 제네릭과 슬롯 타입을 갖는다. 빈 caption은 개발 모드에서 경고한다. 정렬·선택·페이지네이션은 없다.
- **DateInput** (T58): 브라우저 기본 `<input type="date">`를 Input 모양으로. `min`·`max`, 라벨·도움말·오류는 Input과 같다.
- **Link** (T49)와 계약 `color.text.link`.
- **Badge `accent` 변형** (T61): 테두리만 장식용 강조색, 글자는 본문색.
- 계약 `color.accent.decorative` (T53): 장식용 강조색. 글자·의미 전달에는 쓰지 않는다.
- 계약 `color.scheme` (T59): 테마 영역마다 `light`/`dark`. 브라우저 기본 컨트롤(달력 아이콘 등)이 다크·라이트 영역이 여러 단 겹쳐도 가장 가까운 영역의 모드를 따른다.
- 색 모드 기본값 옵션 `defaultMode` (T52, `useColorMode`·초기 스크립트).

### 바뀐 점 (테마 값)
- ella: 회색을 stone 계열로 (T51). 라이트는 흰 카드와 갈색 기본 버튼 (T53).
- teal: 라이트의 `bg.surface`·`action.secondary.bg`를 흰색으로 (T56).
- 색 대비 수정과 다크 영역 선택자 수정 (T48). 대비 검사 쌍 96 → 104.

### 계약
- semantic 토큰 52 → 55개 (`color.text.link`, `color.accent.decorative`, `color.scheme`). 새 테마는 전부 정의해야 빌드된다.

## 0.1.0 (2026-12-11)
- 첫 공개 배포. 토큰·테마(ella, teal)·계약 검사, 컴포넌트 17종과 색 모드 토글을 Vue·React에 구현.
