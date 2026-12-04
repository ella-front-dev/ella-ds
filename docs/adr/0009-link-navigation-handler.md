# ADR-0009 내부 링크 이동은 핸들러를 주입해 처리한다

상태: 제안 (아직 구현하지 않음. 승인 대기)

## 상황
Button과 ListItem은 `href`를 주면 `<a>`로 그린다([ADR-0003](0003-blocked-link-drops-href.md)). 외부 주소는 이것으로 충분하다. 문제는 SPA 안의 내부 이동이다.

- `<a href="/job/list">`를 그냥 클릭하면 브라우저가 페이지를 새로 불러온다. 앱이 처음부터 다시 시작하고, 메모리에 있던 상태가 사라지고, 라우터가 쓰는 화면 전환 처리도 거치지 않는다.
- 라우터를 쓰는 앱(vue-router, Next 등)은 클릭을 가로채 `router.push`로 이동해야 한다.
- 라우터가 제공하는 링크 컴포넌트(`<RouterLink>`, Next `<Link>`)가 이 일을 해 주지만, DS Button·ListItem은 그 컴포넌트로 그려지지 않는다.

ella-vue-lab 적용(A 단계)에서 버튼 약 10곳과 목록 항목이 이 문제에 걸렸고, 지금은 호출부마다 `@click`에서 `router.push`를 부르는 임시 처리로 넘겼다.

## 선택지
| 안 | 방식 | 한계 |
|---|---|---|
| A. `as` prop | `<eds-button :as="RouterLink" to="/x">`로 라우터 컴포넌트를 그대로 쓴다 | 호출부가 장황하다. 라우터마다 prop 이름이 다르다(`to`와 `href`). Vue와 React의 출력을 같게 맞추기 어렵다 |
| B. Vue 전용 `to` prop | DS가 vue-router를 직접 안다 | DS가 특정 라우터에 묶인다. React·Next 설계와 맞지 않는다 |
| C. 이동 핸들러 주입 | 앱 루트에서 `navigate(href)`를 한 번 등록한다. DS는 진짜 `<a href>`를 그리고, 조건을 만족하는 클릭만 가로채 `navigate`를 부른다 | 아래 "C의 한계" |

## 결정 (제안)
C안으로 간다. A안(`as`)은 Next 적용 시 prefetch가 필요해지면 C와 별개로 추가한다.

가로채는 조건(core의 순수 함수 `shouldInterceptClick`):
- 왼쪽 버튼 클릭이고 Ctrl·Cmd·Shift·Alt 키가 눌리지 않았다
- `target`이 없거나 `_self`이고 `download`가 없다
- 내부 경로다: `/`로 시작하고 `//`로 시작하지 않는다
- 그 외(`http(s)://`, `//`, `mailto:`, `tel:`, `#...`, 상대 경로)는 브라우저 기본 동작에 맡긴다

"내부 링크를 미리 목록으로 등록"하는 방식이 아니라 **주소 모양으로 판단하는 규칙**이다. 핸들러를 등록하지 않으면 지금처럼 브라우저 기본 이동이다.

구성: core는 판단 함수와 `NavigateFn` 타입, Vue는 `provide/inject`(`createEds({ navigate })` 또는 `<EdsProvider>`), React는 `<EdsProvider navigate>` 컨텍스트. 대상은 Button과 ListItem의 `href`이며 막힌 링크는 기존 규칙대로 `href`를 뺀다.

## C의 한계 (알고 가는 것)
1. **Next `<Link>`의 prefetch를 잃는다.** Next의 `<Link>`는 화면에 보이면(프로덕션) 이동할 페이지를 미리 불러와 둬서 클릭하면 바로 열린다. 일반 `<a>`에서 클릭 후 `router.push`를 부르면 그 시점부터 불러오므로 첫 이동이 느릴 수 있다. React/Next 적용(12월 이후) 때 `as`(A안)를 추가해야 하는지 판단한다.
2. **`<Link>`의 옵션(`replace`, `scroll` 등)을 DS 링크에서 못 준다.** `navigate(href)`는 주소만 받는다. 필요하면 옵션을 받는 시그니처로 확장한다.
3. **vue-router의 active 클래스(`router-link-active`)가 붙지 않는다.** 현재 위치 표시는 ListItem의 `active`처럼 호출부가 직접 준다.
4. **`href`가 문자열이어야 한다.** `to`에 이름 있는 라우트나 객체를 주던 호출부는 `router.resolve(...).href`로 문자열을 만들어 넘긴다.
5. **같은 출처의 다른 앱 경로를 잘못 가로챌 수 있다.** 예: 같은 도메인에 별도 앱이 `/admin`으로 떠 있는데 `href="/admin"`을 쓰면 `navigate`가 가로채 SPA 라우터에서 못 찾는다. 해결 방법은 `navigate`가 처리하지 않으면 `false`를 돌려주게 해서 DS가 브라우저 기본 동작으로 돌아가게 하는 것이다(열린 결정).
6. **같은 출처의 절대 주소(`https://내도메인/x`)는 외부로 취급된다.** core는 `location`을 모르므로 출처를 비교하지 않는다. 내부 경로는 `/x`로 써야 한다.
7. **JS가 로드되기 전의 클릭은 전체 새로고침이다.** `<a href>`라서 동작은 하지만 SPA 이동은 아니다. 서버 렌더링에서 하이드레이션 전 클릭에 해당한다.

## 결과 (구현 후 채운다)
- 얻을 것: 호출부는 `href`만 쓰고 라우터 종류를 몰라도 된다. 임시 처리(클릭마다 `router.push`) 제거.
- 열린 결정: `navigate`가 `false`를 돌려주면 기본 동작으로 돌아가는 규칙을 넣을지.
