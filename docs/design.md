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
- **계약**(`packages/tokens/contract.json`)은 모든 테마가 정의해야 하는 semantic 이름 목록이다(52개). 테마 4파일(ella·teal × 라이트·다크) 중 하나라도 빠지면 빌드가 실패한다(`check-contract`). 그래서 새 테마를 추가해도 컴포넌트가 깨지지 않는다.
- **테마 CSS**: 라이트는 `:where(:root), [data-theme="x"]`, 다크는 `[data-theme="x"][data-mode="dark"]`. `:where`로 특이도를 0으로 낮춰 서비스가 덮어쓰기 쉽게 한다.
- **색 대비**: `check-contrast`가 tokens 빌드에서 글자 4.5:1, 글자가 아닌 UI(포커스 링·오류 테두리) 3:1을 4개 테마·모드 조합으로 계산해 미달이면 빌드를 실패시킨다. jsdom의 axe는 색을 계산하지 못해 color-contrast를 꺼 두었으므로 이 검사가 그 자리를 맡는다. `text.disabled`는 WCAG 기준 제외라 검사하지 않는다. 검사할 글자·배경 쌍은 스크립트 안의 목록으로 관리하며 CSS에서 자동으로 뽑지는 않는다.
- **다크 모드**: 별도 컴포넌트 CSS 없이 `<html data-mode="dark">`가 다크 토큰 값으로 바꾼다. 카드 그림자처럼 다크에서 값이 달라져야 하는 것은 `shadow.smDark` 같은 primitive를 다크 테마가 골라 쓴다.

## 5. 컴포넌트 API

**목록** (core·css·Vue·React 모두): Button, Input, Textarea, Checkbox, Select, Badge, Card, Skeleton, Icon, Spinner, List/ListItem, Pagination, Overlay, Dialog, Form(+`rules`), App, ColorModeToggle(+`useColorMode`).

**공통 규칙**
- 클래스 접두사 `eds-`, 변형은 `eds-button--primary` 식 BEM.
- 크기는 `sm | md | lg`, 변형 이름(`primary`, `secondary`, `ghost`, `danger` / 배지 `neutral`, `info`, `success`, `danger`)은 Vue와 React가 같다.
- 두 프레임워크는 **같은 props 이름과 같은 HTML 출력**을 낸다. Vue↔React 동일성 테스트가 SSR 결과를 정규화해 비교한다(포털을 쓰는 Overlay·Dialog는 제외).
- 사용자가 `class`/`className`을 붙이면 DS 클래스와 합쳐진다. 버튼 모양의 링크가 필요하면 `href`를 주거나 `buttonClassName`으로 클래스만 받아 자기 `<a>`·`<Link>`에 붙인다.
- Input·Textarea의 `trim`은 앞뒤 공백을 뺀 값을 내보낸다. Vue는 입력할 때마다 내보내고 화면 값은 입력란을 떠날 때 정리하며, React는 떠날 때만 `onChange`로 정리한다(타이밍 차이는 알려진 한계). `counter`는 도움말 줄 오른쪽에 `n/최대`를 보여준다. 최대는 Vue `maxLength` prop, React 기본 `maxLength` 속성이고, 글자 수는 화면 표시용이라 `aria-hidden`이다.
- 아이콘은 DS가 아이콘 세트를 싣지 않는다. `Icon`은 크기·접근성만 맡고, 그림(svg)은 슬롯으로 받는다. 앱이 쓰는 아이콘 세트(예: `@mdi/js`의 svg 경로)는 앱이 정한다.
- 상태 알림은 접근성 속성으로 한다: loading은 `aria-busy`, 오류는 `aria-invalid`와 `aria-describedby`, 토글은 `aria-pressed`, 장식(Skeleton)은 `aria-hidden`.

**프레임워크별로 의도적으로 다른 것**
- Vue: `v-model`, 슬롯, 불리언 prop은 안 주면 false로 취급되므로 기본값이 true인 prop(`animated`)은 `withDefaults`로 명시한다. 루트에 주석이 있으면 fragment가 되어 attrs가 내려가지 않으므로 주석을 스크립트로 옮긴다.
- React: `ref`를 prop으로 받는다(React 19), 이벤트 핸들러는 사용자 것과 합쳐 호출한다, 번들 맨 위에 `"use client"`를 넣어 Next 서버 컴포넌트에서 import해도 `createContext` 오류가 나지 않게 한다(빌드가 검사한다).

**겹침 요소(Overlay·Dialog)**: 포털로 `body`에 그린다. 열릴 때 포커스를 안으로 옮기고 Tab을 가두며, 닫힐 때 열기 전 요소로 돌려준다. Esc는 열린 순서(스택) 맨 위 층만 처리한다. 스크롤 잠금은 횟수를 세어 마지막 층이 닫힐 때만 푼다.

**Form과 검증**: 규칙은 `(값) => true | 오류문자열` 함수다(`rules.required`, `minLength`, `maxLength`, `pattern`). 입력란은 blur와 제출 때 검사하고, 제출하면 첫 오류 입력란으로 포커스를 옮긴다. 입력란은 Form에 context(React)·provide/inject(Vue)로 등록한다.

**Select**: 브라우저 `<select>`를 감싼다. 키보드·스크린리더·모바일 선택창이 이미 안정적이라 접근성 위험이 작다. 옵션 모양 꾸미기, 다중 선택, 검색은 지원하지 않는다.

## 6. 측정 목표

| 항목 | 값 (2026-12-03 기준) |
|---|---|
| 계약 | semantic 토큰 52개, 4개 테마 파일 모두 정의 |
| 컴포넌트 CSS | 약 17KB (gzip 약 8KB) |
| Vue·React 번들 | 각 25KB·22KB 안팎 (gzip 6~7KB), 프레임워크 제외·core 포함 |
| 테스트 | core 61 · vue 114 · react 147 (axe 위반 0, Vue↔React 동일성 포함) |
| 색 대비 | 76쌍 통과 |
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
