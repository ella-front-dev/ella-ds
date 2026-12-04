# ADR-0009 내부 링크 이동: 버튼은 `buttonClassName`, 핸들러 주입은 보류

상태: 채택(버튼) / 보류(핸들러 주입). 핸들러 주입은 아래 "다시 열 조건"을 만족할 때 재검토한다.

## 상황
Button과 ListItem은 `href`를 주면 `<a>`로 그린다([ADR-0003](0003-blocked-link-drops-href.md)). 외부 주소는 이것으로 충분하다. 문제는 SPA 안의 내부 이동이다.

- `<a href="/job/list">`를 그냥 클릭하면 브라우저가 페이지를 새로 불러온다. 앱이 처음부터 다시 시작하고, 메모리에 있던 상태가 사라지고, 라우터의 화면 전환 처리도 거치지 않는다.
- 라우터를 쓰는 앱(vue-router, Next 등)은 클릭을 가로채 `router.push`로 이동해야 한다. 라우터가 제공하는 링크 컴포넌트(`<RouterLink>`, Next `<Link>`)가 이 일을 해 주지만, DS Button·ListItem은 그 컴포넌트로 그려지지 않는다.

ella-vue-lab 적용(A 단계)에서 버튼 약 10곳과 목록 항목 1곳이 이 문제에 걸렸고, 호출부마다 `@click`에서 `router.push`를 부르는 임시 처리로 넘겼다.

## 검토한 선택지
| 안 | 방식 | 한계 |
|---|---|---|
| A. `as` prop | `<eds-button :as="RouterLink" to="/x">` | 호출부가 장황하다. 라우터마다 prop 이름이 다르다(`to`와 `href`). Vue와 React의 출력을 같게 맞추기 어렵다 |
| B. Vue 전용 `to` prop | DS가 vue-router를 직접 안다 | DS가 특정 라우터에 묶인다. React·Next 설계와 맞지 않는다 |
| C. 이동 핸들러 주입 | 앱 루트에서 `navigate(href)`를 한 번 등록하고, DS는 진짜 `<a href>`를 그리며 조건을 만족하는 클릭만 가로채 호출한다 | 아래 "C의 한계" |
| D. 클래스만 받기 | 라우터 링크 컴포넌트를 앱이 그대로 쓰고 DS는 모양(클래스)만 준다. 이미 `buttonClassName`으로 존재한다 | 버튼에만 있다. 다른 컴포넌트에는 같은 헬퍼가 없다 |

## 결정
**버튼은 D안(기존 `buttonClassName`)을 쓴다. DS 변경은 없다.**

- Vue: `<router-link :to="..." :class="buttonClassName({ variant: 'secondary' })">`
- React/Next: `<Link href="..." className={buttonClassName({ ... })}>` (서버 컴포넌트에서는 `@ella-ds/react/server`)
- 라우터 링크 컴포넌트가 그대로 쓰이므로 Next `<Link>`의 prefetch·옵션과 vue-router의 active 클래스를 잃지 않는다.
- ELLAFI(T28)와 career-hub(T39에서 서버 컴포넌트의 `buttonClassName` 호출을 확인)는 Next 앱이고 이 방식이라 이 문제가 없었다.
- 이것을 정식 규칙으로 하고 `docs/design.md`의 "버튼 모양의 링크" 항목이 이미 같은 내용이다.

**C안(핸들러 주입)은 보류한다.** 처음 제안했으나, 버튼에는 D안이 이미 있고 C안은 Next prefetch를 잃는 한계가 있어서 지금 만들 이유가 약하다.

## ListItem은 임시 처리를 유지한다
ListItem에는 `buttonClassName` 같은 헬퍼가 없다. 현재 쓰는 곳은 ella-vue-lab `JobList` 1곳이라, 새 API를 만들지 않고 호출부의 처리를 유지한다.

```vue
<eds-list-item :href="router.resolve(to).href" @click="onItemClick($event, id)">
```
`onItemClick`은 Ctrl·Cmd·Shift·Alt 클릭을 브라우저에 맡기고, 일반 클릭만 `preventDefault` 후 `router.push`한다. 링크(`<a>`)라서 키보드 접근과 새 탭 열기가 유지된다.

### 다시 열 조건
다음 중 하나가 생기면 이 항목을 다시 검토한다.
- ListItem 링크를 쓰는 곳이 둘 이상이 된다.
- Next 앱에서 ListItem(또는 `buttonClassName`이 없는 다른 컴포넌트)에 내부 링크가 필요해진다.

그때의 후보는 두 가지다.
1. `listItemClassName` 헬퍼를 export한다(D안을 ListItem으로 확장). Next prefetch를 잃지 않는다.
2. C안(핸들러 주입)을 구현한다. 여러 컴포넌트에 한 번에 적용되지만 아래 한계가 따른다.

## C의 한계 (보류 이유 기록)
1. **Next `<Link>`의 prefetch를 잃는다.** `<Link>`는 화면에 보이면(프로덕션) 이동할 페이지를 미리 불러와 클릭하면 바로 열린다. 일반 `<a>`에서 클릭 후 `router.push`를 부르면 그 시점부터 불러와 첫 이동이 느릴 수 있다.
2. **`<Link>`의 옵션(`replace`, `scroll` 등)을 못 준다.** `navigate(href)`는 주소만 받는다.
3. **vue-router의 active 클래스(`router-link-active`)가 붙지 않는다.**
4. **`href`가 문자열이어야 한다.** 이름 있는 라우트나 객체를 주던 호출부는 `router.resolve(...).href`로 바꿔야 한다.
5. **같은 출처의 다른 앱 경로를 잘못 가로챌 수 있다.** 같은 도메인에 별도 앱이 `/admin`으로 떠 있는데 `href="/admin"`을 쓰면 `navigate`가 가로채 SPA 라우터에서 못 찾는다. `navigate`가 처리하지 않으면 `false`를 돌려주게 하는 방법이 있다(열린 결정).
6. **같은 출처의 절대 주소(`https://내도메인/x`)는 외부로 취급된다.** core는 `location`을 모르므로 출처를 비교하지 않는다.
7. **JS가 로드되기 전의 클릭은 전체 새로고침이다.** 서버 렌더링에서 하이드레이션 전 클릭이 해당한다.

가로채는 조건(구현 시): 왼쪽 버튼 클릭, 수정 키 없음, `target`이 없거나 `_self`, `download` 없음, 내부 경로(`/`로 시작하고 `//`가 아님). 주소 모양으로 판단하며 내부 링크를 미리 등록하지 않는다.

## 결과
- 얻은 것: 버튼의 내부 이동에 DS 변경이 필요 없다. ella-vue-lab은 `router.push` 클릭 핸들러(약 10곳)를 `buttonClassName` + `<router-link>`로 바꾼다.
- 치른 것: 버튼의 내부 이동은 `<EdsButton href>`가 아니라 호출부가 링크 컴포넌트에 클래스를 붙이는 방식이 된다. 막힌 링크(loading·disabled)의 `href` 제거 같은 [ADR-0003](0003-blocked-link-drops-href.md)의 규칙은 이 경우 적용되지 않으므로 호출부가 `RouterLink`의 `disabled` 처리를 직접 해야 한다.
- 알려진 한계: ListItem 링크는 호출부 임시 처리에 의존한다.
