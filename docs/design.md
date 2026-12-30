# 디자인 시스템 설계

이 문서는 ella-ds가 어떻게 만들어져 있고 왜 그렇게 만들었는지를 구현된 내용 기준으로 설명한다. 개별 결정의 근거와 대안은 [ADR](adr/)에, 사용법은 [README](../README.md)에 있다.

## 목차
1. 목표와 비목표
2. 아키텍처
3. 핵심 결정 (ADR)
4. 토큰 설계
5. 컴포넌트 API
6. 측정 목표
7. 품질 관문 (CI)
8. 저장소 구조
9. 실제 적용에서 배운 것

## 1. 목표와 비목표

**목표**
- 테마(브랜드)를 바꿀 때 컴포넌트를 고치지 않는다. 토큰 값만 바뀐다.
- Vue 3와 React 19(Next.js 포함)에서 같은 모양과 같은 API로 동작한다.
- 이미 쓰는 CSS(Tailwind, Vuetify 등)와 한 화면에서 공존한다. 서비스 스타일이 `!important` 없이 덮어쓸 수 있다.
- 접근성(키보드, 스크린리더, 색 대비)을 컴포넌트가 기본으로 보장한다.
- 런타임 스타일 비용이 없다(CSS-in-JS 금지).

**비목표**
- 모든 UI 라이브러리의 기능을 대체하지 않는다. 데이터 테이블, 날짜 선택, 토스트, 커스텀 드롭다운(검색·다중 선택), 레이아웃 컴포넌트(`v-main`, `v-app-bar`)는 만들지 않았다. 도입 시점은 [ADR-0008](adr/0008-deferred-items.md)에 있다.
- 패키지 배포는 아직 하지 않았다(`private`). 소비 앱에는 로컬 tarball로 연결해 시험했다.

## 2. 아키텍처

```
tokens  → 테마 CSS 변수(--eds-*)        어떤 색·크기인가
css     → 컴포넌트 CSS(@layer)           어떻게 생겼나   (semantic 변수만 참조)
core    → 순수 TypeScript                어떤 상태에 어떤 클래스·aria를 붙이나
vue/react → 얇은 래퍼                    core의 결과를 렌더링하고 프레임워크 관용구를 맞춘다
```

- **core는 순수 TS다.** `window`, `document`, `localStorage`, 프레임워크 import를 쓰지 않으며, `lib`에서 DOM 타입을 빼서 타입 검사 단계에서 막는다. 클래스 이름, aria 속성, 키 입력 해석, 페이지 번호 계산, 검증 규칙 같은 "규칙"만 담는다.
- **래퍼는 규칙을 만들지 않는다.** core 함수의 결과를 그리고, 프레임워크별 일(Vue의 `v-model`·슬롯, React의 `ref`·`useId`, 포털, 효과 정리)만 한다. 그래서 규칙이 한 곳에 있고 Vue와 React가 어긋나기 어렵다.
- **DOM이 필요한 동작은 래퍼에 둔다.** 다크 모드 저장(`localStorage`, `matchMedia`), 대화상자의 포커스 이동과 스크롤 잠금이 그렇다. 판단 규칙은 core(`resolveColorMode`, `getNextFocusIndex`)에 두고 부수효과만 래퍼가 한다.
- **core는 배포하지 않는다.** 번들에 포함하고, 공개 타입은 vue·react에 다시 선언한다. core와 같은지는 타입 테스트가 빌드 때 확인한다([ADR-0004](adr/0004-core-not-published-types-duplicated.md)).

## 3. 핵심 결정 (ADR)

| 번호 | 결정 |
|---|---|
| [0001](adr/0001-multi-framework-strategy.md) | 공통 CSS + core 로직 + 프레임워크별 얇은 래퍼 (Web Components·코드 생성 대신) |
| [0002](adr/0002-loading-uses-aria-busy.md) | loading은 `disabled`가 아니라 `aria-busy` (포커스 유지) |
| [0003](adr/0003-blocked-link-drops-href.md) | 막힌 링크 버튼은 `href`를 뺀다 (클릭만 막으면 새 탭 열기가 뚫린다) |
| [0004](adr/0004-core-not-published-types-duplicated.md) | core는 배포하지 않고 공개 타입은 복제해서 검사한다 |
| [0005](adr/0005-layer-order-for-coexistence.md) | 호스트 CSS와의 공존은 `@layer` 순서로 푼다 |
| [0007](adr/0007-theme-as-primary-axis.md) | 테마를 1순위 축으로 두고 계약 검사와 primitive 참조 검사를 둔다 |
| [0008](adr/0008-deferred-items.md) | 보류한 것, 도입 시점, 만들지 않기로 한 것 |

공존 규칙은 [공존 가이드](coexistence.md)에 있다.

## 4. 토큰 설계

**계층**: primitive(원시 값: 색 스케일, 그림자, 시간) → semantic(역할: `color.text.primary`) → component(꼭 필요할 때만, 지금은 없음).

- 컴포넌트 CSS와 래퍼는 **semantic만 참조한다.** primitive 직접 참조는 빌드가 막는다(`check-primitive-refs`).
- **계약**(`packages/tokens/contract.json`)은 모든 테마가 정의해야 하는 semantic 이름 목록이다(55개). 테마 4파일(ella·teal × 라이트·다크) 중 하나라도 빠지면 빌드가 실패한다(`check-contract`). 그래서 새 테마를 추가해도 컴포넌트가 깨지지 않는다.
- `color.accent.decorative`는 **장식 전용** 강조색이다(링크 밑줄 등). 정보를 전달하지 않아 대비 검사에서 뺀다. 아이콘·테두리처럼 의미 있는 비텍스트 요소에는 쓰지 않는다(그 경우 3:1 기준이 필요).
- **테마 CSS**: 라이트는 `:where(:root), [data-theme="x"]`, 다크는 `[data-theme="x"][data-mode="dark"], :where([data-mode="dark"]) [data-theme="x"]`. 하위 선택자 덕분에 `<html data-mode="dark">` 안의 `<App theme="x">`도 다크가 된다. 다크 페이지 안에 라이트 영역을 두려면 같은 요소에 `data-theme`과 `data-mode="light"`를 함께 단다. `:where`로 특이도를 0으로 낮춰 서비스가 덮어쓰기 쉽게 한다.
- **색 대비**: `check-contrast`가 tokens 빌드에서 글자 4.5:1, 글자가 아닌 UI(입력 테두리·포커스 링·오류 테두리·체크박스 선택 색) 3:1을 4개 테마·모드 조합으로 계산해 미달이면 빌드를 실패시킨다. jsdom의 axe는 색을 계산하지 못해 color-contrast를 꺼 두었으므로 이 검사가 그 자리를 맡는다. `text.disabled`는 WCAG 기준 제외라 검사하지 않고, 스피너 원호는 상태를 라벨로 전달하는 장식으로 보아 제외한다. 검사할 글자·배경 쌍은 스크립트 안의 목록으로 관리하며 CSS에서 자동으로 뽑지는 않는다.
- **다크 모드**: 별도 컴포넌트 CSS 없이 `<html data-mode="dark">`가 다크 토큰 값으로 바꾼다. 카드 그림자처럼 다크에서 값이 달라져야 하는 것은 `shadow.smDark` 같은 primitive를 다크 테마가 골라 쓴다.

## 5. 컴포넌트 API

**목록** (core·css·Vue·React 모두): Button, Input, Textarea, Checkbox, Select, DateInput, DatePicker, DateRangePicker, Table, Alert, Disclosure, Tabs, Badge, Card, Skeleton, Icon, Spinner, List/ListItem, Pagination, Overlay, Dialog, Form(+`rules`), App, ColorModeToggle(+`useColorMode`).

Alert의 role 기본값은 danger→`alert`, 나머지→`status`다. 스크린리더는 role이 붙은 상자가 이미 화면에 있을 때 내용이 바뀌어야 안정적으로 읽으므로, 처음부터 있는 정적인 안내는 `role="none"`을 쓰고, 알림은 상자를 먼저 그려 두고 내용을 넣는다.

DatePicker는 입력란(YYYY-MM-DD)과 달력 버튼, 버튼으로 여는 달력 대화상자(W3C APG 날짜 선택 대화상자 방식)로 이루어진다. 달력 칸은 화살표(하루·한 주)·Home·End(그 주 처음·끝)·PageUp·PageDown(한 달, Shift면 한 해)으로 옮기고 Enter·Space로 고르며, Esc나 선택 뒤에는 달력 버튼으로 포커스가 돌아온다. 날짜는 Date 객체 없이 문자열과 정수로 계산해 시간대 때문에 하루가 밀리지 않는다. 손으로 쓴 값(20261229, 2026.12.29 등)은 입력란을 떠날 때 YYYY-MM-DD로 정리하고, 형식 오류·min·max 밖은 기본 규칙이 오류를 보여 준다. 브라우저 기본 달력으로 충분하면 DateInput을 쓴다.

DateRangePicker는 시작일·종료일 입력란 두 개와 달력 하나로 기간을 고른다(fieldset·legend로 묶음). 달력에서 처음 누른 날이 시작일, 다음 날이 종료일이고, 종료일 차례에 시작일보다 앞 날을 누르면 새 시작일이 된다. 종료일 차례에는 마우스를 올린 칸·포커스 칸까지 미리 칠한다. 값은 `{ start, end }`이고 무기한은 `end: null`이다(9999-12-31 같은 가짜 날짜를 쓰지 않는다). 시작일만 있는 값으로 열면 종료일 차례부터 이어서 고른다. Esc·바깥 클릭으로 닫으면 고르던 중인 기간은 버린다. 기간 선택 달력은 W3C APG에 정해진 패턴이 없어 날짜 선택 대화상자 패턴을 넓혀 썼다: 기간 칸은 `aria-selected`, 시작·종료 칸 이름에 "시작일"·"종료일"을 붙이고, 단계 안내를 `aria-live` 문구로 알린다(창을 열 때 처음 문구는 읽히지 않을 수 있어, 단계가 바뀔 때의 안내가 주 수단이다).

Tabs는 한 화면 안에서 패널을 바꾸는 ARIA 탭이다(좌우 화살표·Home·End로 이동하면 바로 선택, 선택된 탭만 Tab 키로 들어감). 주소가 따로 있는 화면 사이를 오가는 "링크형 탭"은 Tabs가 아니라 `nav` 안의 `Link`에 `aria-current="page"`를 쓴다. 제어 모드에서 부모가 화살표 이동 요청을 받아들이지 않으면 포커스만 옮겨 가고 선택은 그대로 남으므로, 값을 거부할 때는 그 탭을 막는다(`disabled`). 탭이 모두 막히면 보이는 패널이 없다.

**공통 규칙**
- 클래스 접두사 `eds-`, 변형은 `eds-button--primary` 식 BEM.
- 크기는 `sm | md | lg`, 변형 이름(`primary`, `secondary`, `ghost`, `danger` / 배지 `neutral`, `info`, `success`, `danger`)은 Vue와 React가 같다.
- 두 프레임워크는 **같은 props 이름과 같은 HTML 출력**을 낸다. Vue↔React 동일성 테스트가 SSR 결과를 정규화해 비교한다(포털을 쓰는 Overlay·Dialog는 제외).
- 사용자가 `class`/`className`을 붙이면 DS 클래스와 합쳐진다. 버튼 모양의 링크가 필요하면 `href`를 주거나 `buttonClassName`으로 클래스만 받아 자기 `<a>`·`<Link>`에 붙인다.
- Input·Textarea의 `trim`은 앞뒤 공백을 뺀 값을 내보낸다. Vue는 입력할 때마다 내보내고 화면 값은 입력란을 떠날 때 정리하며, React는 떠날 때만 `onChange`로 정리한다(타이밍 차이는 알려진 한계). `counter`는 도움말 줄 오른쪽에 `n/최대`를 보여준다. 최대는 Vue `maxLength` prop, React 기본 `maxLength` 속성이고, 글자 수는 화면 표시용이라 `aria-hidden`이다.
- 아이콘은 DS가 아이콘 세트를 싣지 않는다. `Icon`은 크기·접근성만 맡고, 그림(svg)은 슬롯으로 받는다. 앱이 쓰는 아이콘 세트(예: `@mdi/js`의 svg 경로)는 앱이 정한다.
- `iconOnly` 버튼은 글자가 없으므로 `aria-label` 또는 `aria-labelledby`가 필수다. React는 타입 에러(유니온 타입), Vue는 `vue-tsc`로 검사하는 템플릿에서 타입 에러가 난다. 타입을 우회하거나 타입 검사를 쓰지 않는 JS 앱에서는 개발 모드에서 버튼마다 `console.warn`을 한 번 낸다(React StrictMode 개발 모드에서는 두 번). 앱 번들러가 `process.env.NODE_ENV`를 "production"으로 치환하는 프로덕션 빌드에서는 경고가 나지 않는다(테스트로 확인). 빈 문자열·공백만 있는 이름은 없는 것으로 보며, `aria-labelledby`가 가리키는 id가 실제로 있는지는 검사하지 않는다. 타입 검사는 두 패키지의 `build`(`tsc`·`vue-tsc --noEmit`)가 한다. Vue는 이 두 속성이 props로 선언되어 `$attrs`로 내려가지 않으므로 컴포넌트가 직접 붙인다.
- `href`를 주면 `<a>`로 그린다. 빈 문자열(`href=""`)도 "준 것"으로 보아 링크로 그린다(현재 페이지로 가는 유효한 링크이고, `href={값 ?? ''}` 같은 코드가 조용히 버튼으로 바뀌지 않게 하려는 것). `loading`·`disabled`로 막히면 빈 문자열이어도 `href`를 뺀다. Vue·React 출력이 같은지 동일성 테스트로 확인한다.
- 상태 알림은 접근성 속성으로 한다: loading은 `aria-busy`, 오류는 `aria-invalid`와 `aria-describedby`, 토글은 `aria-pressed`, 장식(Skeleton)은 `aria-hidden`.

**프레임워크별로 의도적으로 다른 것**
- Vue: `v-model`, 슬롯, 불리언 prop은 안 주면 false로 취급되므로 기본값이 true인 prop(`animated`)은 `withDefaults`로 명시한다. 루트에 주석이 있으면 fragment가 되어 attrs가 내려가지 않으므로 주석을 스크립트로 옮긴다.
- React: `ref`를 prop으로 받는다(React 19), 이벤트 핸들러는 사용자 것과 합쳐 호출한다, 번들 맨 위에 `"use client"`를 넣어 Next 서버 컴포넌트에서 import해도 `createContext` 오류가 나지 않게 한다(빌드가 검사한다).

**겹침 요소(Overlay·Dialog)**: 포털로 `body`에 그린다. 열릴 때 포커스를 안으로 옮기고 Tab을 가두며, 닫힐 때 열기 전 요소로 돌려준다. Esc는 열린 순서(스택) 맨 위 층만 처리한다. 스크롤 잠금은 횟수를 세어 마지막 층이 닫힐 때만 푼다.

**Form과 검증**: 규칙은 `(값) => true | 오류문자열` 함수다(`rules.required`, `minLength`, `maxLength`, `pattern`). 입력란은 blur와 제출 때 검사하고, 제출하면 첫 오류 입력란으로 포커스를 옮긴다. 입력란은 Form에 context(React)·provide/inject(Vue)로 등록한다.

**Select**: 브라우저 `<select>`를 감싼다. 키보드·스크린리더·모바일 선택창이 이미 안정적이라 접근성 위험이 작다. 옵션 모양 꾸미기, 다중 선택, 검색은 지원하지 않는다.

**Table**: 시맨틱 `<table>`(`<caption>`, `<thead>`, `<th scope="col">`)로 그린다. `columns`(key·header·align `start|center|end`·width)와 `rows`를 받고, 셀은 Vue `cell-<key>` 슬롯(`{ row, value, index }`)·React `column.render(row, index)`로 바꾼다. `caption`은 필수(표의 접근성 이름)이고 `hideCaption`으로 화면에서만 숨긴다. 빈 상태는 `emptyText`(Vue는 `empty` 슬롯도), 밀도는 `density`(`default|compact`). `end` 열은 고정폭 숫자로 오른쪽 정렬한다. 가로로 넘치면 래퍼가 스크롤하며, 래퍼는 caption 이름의 `role="region"`·`tabindex="0"`이라 키보드로도 스크롤된다(넘침 여부는 DOM을 재야 알 수 있어 항상 포커스를 받는다). 정렬·선택·페이지네이션은 넣지 않았다.

**DateInput**: 브라우저 `<input type="date">`를 Input으로 감싼다(라벨·`helperText`·`errorMessage`·`hideLabel`·`size`·`rules`·`disabled`·`required`가 Input과 같다). 달력 팝업은 직접 만들지 않고 브라우저 것을 쓴다. 값은 `'YYYY-MM-DD'` 문자열(Vue `v-model`, React `value`·`onChange`의 `event.target.value`)이고 `min`·`max`로 범위를 정한다. 브라우저 달력 아이콘은 `color-scheme`을 따르므로, 조상에 `data-mode="dark"`가 있으면 `color-scheme: dark`로 바꿔 다크에서도 보이게 한다.

## 6. 측정 목표

| 항목 | 값 (2026-12-03 기준) |
|---|---|
| 계약 | semantic 토큰 55개, 4개 테마 파일 모두 정의 |
| 컴포넌트 CSS | 약 17KB (gzip 약 8KB) |
| Vue·React 번들 | 각 25KB·22KB 안팎 (gzip 6~7KB), 프레임워크 제외·core 포함 |
| 테스트 | core 61 · vue 114 · react 147 (axe 위반 0, Vue↔React 동일성 포함) |
| 색 대비 | 104쌍 통과 |
| 소비 앱 적용 | ELLAFI(Next + Tailwind) 전 화면 교체, `tsc`·`lint`·테스트 35개·`next build` 통과 / 다른 Vue 프로젝트 로그인 화면 1곳 |

수치는 빌드 결과에서 직접 측정한다. 아직 측정하지 못한 것: Next RSC 번들 영향, 실제 화면에서의 ColorModeToggle·Dialog·Pagination·List 시각 확인, 다크 그림자의 시각 비교.

## 7. 품질 관문 (CI)

GitHub Actions(`push`와 `pull_request` → `main`)가 `pnpm install --frozen-lockfile` → `pnpm build` → `pnpm test`를 실행한다. 빌드와 테스트가 아래를 막는다.

| 관문 | 어디서 | 막는 것 |
|---|---|---|
| 계약 검사 | tokens 빌드 | 테마가 계약의 이름을 빠뜨림 |
| 색 대비 검사 | tokens 빌드 | 글자 4.5:1·UI 3:1 미달 |
| primitive 참조 검사 | css 빌드 | 컴포넌트가 primitive를 직접 참조 |
| core 타입 검사 | core 빌드 | core에서 DOM 접근 |
| `use client` 검사 | react 빌드 | 번들 맨 위의 지시어 누락 |
| 타입 동일성 | 테스트 | core와 vue·react의 공개 타입 불일치 |
| axe | 테스트 | 접근성 위반(색 대비 제외) |
| Vue↔React 동일성 | 테스트 | 두 래퍼의 HTML 출력 불일치 |

의존성은 `--frozen-lockfile`로 lockfile 그대로만 설치한다. CI 토큰은 읽기 전용 권한만 가진다.

## 8. 저장소 구조

```
packages/
  tokens/   토큰 JSON, 테마 2개, 계약 목록, 테마 CSS 빌드
  css/      컴포넌트 CSS (@layer eds.components)
  core/     순수 TypeScript (클래스·aria·키·검증 규칙)
  vue/      Vue 3 래퍼 (Eds* 컴포넌트, useColorMode)
  react/    React 19 래퍼 (Button 등, useColorMode)
scripts/    계약·색 대비·primitive 참조·use client 검사, 하네스 스크립트
docs/       이 문서, 공존 가이드, ADR
```

**레이어 순서**(공존용): `@layer theme, base, eds.reset, eds.tokens, eds.components, components, utilities;` — 호스트 앱 맨 위에서 한 번 선언하면 import 순서와 무관하게 리셋 → DS → 유틸리티 순으로 고정된다. Tailwind 유틸리티 클래스는 DS 스타일을 덮어쓸 수 있다.

## 9. 실제 적용에서 배운 것

Vue 앱 세 개에서 다른 UI 라이브러리를 걷어내고 이 DS로 바꾸면서 드러난 것들이다. 설계를 처음 정할 때 알지 못했던 부분이라 따로 남긴다.

**적용 중에 DS에 새로 생긴 것**
- `Checkbox`: 화면마다 "다시 보지 않기" 같은 체크박스가 있어 추가했다.
- Input·Textarea의 `trim`·`counter`·`maxLength`: 등록 폼의 글자 수 표시와 공백 정리에 필요했다.
- 아이콘은 DS가 세트를 싣지 않고 슬롯 svg 틀만 준다는 방침(5장).
- 버튼 모양의 링크는 `buttonClassName`으로 클래스만 받아 앱의 라우터 링크에 붙인다(ADR 0009).

**리셋은 앱이 맡는다 (알려진 한계)**
- 다른 UI 라이브러리를 빼면 그 라이브러리의 리셋(제목·문단 margin, 목록 점·padding, 폼 요소 `font`)도 같이 사라져 화면이 달라진다. DS는 리셋을 싣지 않는다. 앱이 `@layer eds.reset` 안에 최소한의 리셋을 두면 DS 컴포넌트 스타일(`eds.components`)이 그 위에서 정상적으로 덮는다.
- 레이어 밖에 쓴 앱 CSS는 DS 레이어 스타일보다 항상 이긴다. 앱 클래스를 `.eds-button`에 겹쳐 쓰면 의도대로 덮어쓸 수 있지만, 실수로 덮는 일도 같은 이유로 생긴다.
- DS가 기본 리셋을 제공할지는 정하지 않았다.

**알려진 한계**
- trim 타이밍이 Vue와 React에서 다르다(5장).
- React의 비제어 입력에서 `counter`는 코드로 값을 바꾸면 글자 수가 낡을 수 있다(제어 입력은 문제없다).
- ListItem은 클릭 핸들러 주입을 아직 지원하지 않는다(ADR 0008에서 미룸).

**아직 DS에 없는 컴포넌트**
- 앱에서 직접 만들어 쓰는 것들: Tabs, Carousel, Accordion, Empty(빈 화면), Tooltip, Menu, Link. 다음 후보이며 순서는 정하지 않았다.
