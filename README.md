# ella-ds

토큰과 테마 계약을 기반으로, 같은 스타일과 API를 Vue 3와 React 19(Next.js 포함)에서 쓰는 디자인 시스템입니다. 런타임 스타일 비용이 없는 순수 CSS와 얇은 프레임워크 어댑터로 구성합니다.

> 개발 단계입니다. 컴포넌트 19종(Button, Link, Input, Textarea, Checkbox, Select, DateInput, Table, Badge, Card, Skeleton, Icon, Spinner, List, Pagination, Overlay, Dialog, Form, App)과 다크 모드 토글을 Vue·React 양쪽에 구현했습니다. 패키지 버전은 0.x입니다. 1.0 전에는 마이너 버전(0.1 → 0.2)에서 테마 값과 API가 바뀔 수 있습니다. 설계 설명은 [docs/design.md](docs/design.md)에 있습니다.

## 문제 정의
- 서비스마다 버튼·입력창 스타일을 따로 만들면 테마(브랜드)를 바꿀 때 모든 곳을 고쳐야 한다.
- 같은 디자인을 Vue와 React에서 쓰려면 규칙(클래스, aria)을 두 번 구현하고 어긋나기 쉽다.
- 기존 서비스는 이미 다른 UI 라이브러리(예: Vuetify)를 쓰고 있다. 새 컴포넌트의 CSS가 기존 화면의 스타일을 바꾸거나, 기존 전역 스타일이 새 컴포넌트를 덮어쓰면 기존 화면을 깨뜨릴 위험 때문에 도입할 수 없다.

## 구조
```
packages/
  tokens/   토큰 JSON(primitive → semantic), 테마 2개(ella, teal), 계약 목록, 테마 CSS 빌드
  css/      컴포넌트 CSS (@layer eds.components). semantic 변수만 참조한다
  core/     순수 TypeScript. 클래스·aria 규칙 (DOM·프레임워크 금지)
  vue/      Vue 3 래퍼 (Eds* 컴포넌트, useColorMode). Vite 라이브러리 빌드
  react/    React 19 래퍼 (Button 등, useColorMode). Vite 라이브러리 빌드, 번들 맨 위 "use client"
scripts/    계약·색 대비·primitive 참조·use client 검사
docs/       설계 문서(design.md), 공존 가이드, 결정 기록(adr/)
```

흐름: `tokens`가 테마 CSS 변수(`--eds-*`)를 만들고, `css`가 그 변수만 써서 모양을 정하며, `core`가 어떤 상태에 어떤 클래스·aria를 붙일지 정하고, `vue`·`react`가 그 결과를 렌더링한다.

## 설치
> 아직 npm에 배포하지 않았다. 아래는 `@ella-ds`로 배포한 뒤의 설치 방법이다.

토큰·CSS는 공통이고, 쓰는 프레임워크의 래퍼 하나만 더 설치한다. `core`는 배포하지 않으며 래퍼 번들에 들어 있다.
```bash
# Vue 3 (vue ^3.3.4 필요)
pnpm add @ella-ds/tokens @ella-ds/css @ella-ds/vue

# React 19 / Next.js (react ^19 필요)
pnpm add @ella-ds/tokens @ella-ds/css @ella-ds/react
```
npm이나 yarn으로도 설치할 수 있다. 이 저장소를 개발할 때만 pnpm을 쓴다. 설치한 뒤 [사용](#사용)처럼 테마 CSS와 컴포넌트 CSS를 한 번씩 import한다. Tailwind·Vuetify와 같이 쓰면 레이어 순서를 먼저 정해야 한다([공존 가이드](docs/coexistence.md)).

## 사용
```html
<html data-theme="teal"> <!-- 다크: data-mode="dark" -->
```
```js
import '@ella-ds/tokens/themes/teal.css';
import '@ella-ds/css/index.css';
import { EdsApp, EdsButton, EdsDialog, EdsForm, EdsInput, EdsSelect } from '@ella-ds/vue';
```
```tsx
import { App, Button, Dialog, Form, Input, Select } from '@ella-ds/react';
```
```vue
<eds-input v-model="email" label="이메일" helper-text="회사 메일" :error-message="error" />
<eds-button variant="primary" size="lg" full-width :loading="saving">저장</eds-button>
```
```tsx
<Input label="이메일" rules={[rules.required("필수 입력입니다"), rules.pattern(/@/, "이메일 형식이 아닙니다")]} />
<Dialog open={open} onClose={() => setOpen(false)} title="확인">내용</Dialog>
```
다크 모드는 `<html data-mode="dark">`가 정하며, `useColorMode`·`ColorModeToggle`이 저장·시스템 설정·탭 간 동기화를 처리한다. 첫 화면 깜빡임을 막으려면 `colorModeInitScript`를 `<head>`에 인라인으로 넣는다.

Table의 숫자 열(금액·수량)은 `align: 'end'`로 지정한다. 오른쪽 정렬과 고정폭 숫자로 자릿수가 맞춰진다.

Next.js 서버 컴포넌트에서는 `"use client"`가 없는 `@ella-ds/react/server`를 쓴다 (`buttonClassName`, `colorModeInitScript`, `rules`만 제공).
```tsx
import { buttonClassName, colorModeInitScript } from '@ella-ds/react/server';
```

## 주요 결정
- [ADR-0001](docs/adr/0001-multi-framework-strategy.md) 공통 CSS + core 로직 + 프레임워크별 얇은 래퍼
- [ADR-0002](docs/adr/0002-loading-uses-aria-busy.md) loading은 disabled가 아니라 aria-busy
- [ADR-0003](docs/adr/0003-blocked-link-drops-href.md) 막힌 링크는 href를 뺀다
- [ADR-0004](docs/adr/0004-core-not-published-types-duplicated.md) core는 배포하지 않고 공개 타입은 복제해서 검사한다
- [ADR-0005](docs/adr/0005-layer-order-for-coexistence.md) 호스트 CSS와의 공존은 레이어 순서로 푼다
- [ADR-0006](docs/adr/0006-next-rsc-boundary.md) Next 서버 컴포넌트 경계: 컴포넌트는 클라이언트 번들, 순수 함수는 `/server`
- [ADR-0007](docs/adr/0007-theme-as-primary-axis.md) 테마를 1순위 축으로, 계약 검사와 primitive 참조 검사
- [ADR-0008](docs/adr/0008-deferred-items.md) 도입을 보류한 것과 도입 시점, 만들지 않기로 한 것
- [공존 가이드](docs/coexistence.md) Tailwind·Vuetify와 같은 화면에서 쓸 때의 레이어 순서와 검증 결과

ADR 번호 0006은 비어 있다. 아직 구현하지 않은 결정(SSR 테마, 빌드·배포, RSC 경계 등)은 해당 기능을 구현할 때 이어서 작성한다.

핵심 규칙: 컴포넌트는 semantic 토큰만 참조하고, 모든 테마는 계약(53개 이름)을 전부 정의해야 하며(누락 시 빌드 실패), 토큰과 컴포넌트 CSS는 `@layer`에 넣어 서비스 스타일이 `!important` 없이 덮어쓸 수 있게 한다.

## 측정값 (2026-12-02 기준)
| 항목 | 값 |
|---|---|
| 테마 | 2개 (ella, teal), 각 라이트·다크 |
| 계약 | semantic 토큰 54개, 테마 4파일 모두 54/54 |
| 테마 CSS | 약 4.6KB, 라이트+다크 포함 |
| 컴포넌트 CSS | 약 17.2KB (gzip 약 7.8KB), 컴포넌트 15종 전체 |
| Vue 번들 | 약 25KB (gzip 약 7KB), `vue` 제외, core 포함 |
| React 번들 | 약 22KB (gzip 약 6KB), `react` 제외, core 포함 |
| 색 대비 | 글자 4.5:1·UI 3:1, 4개 테마·모드 조합 104쌍 통과 (tokens 빌드에서 계산) |
| 테스트 | core 61개 + vue 114개 + react 147개 (axe 위반 0, Vue·React 출력 동일성 포함) |
| 적용 시험 (Vue) | 실제 Vue 프로젝트의 로그인 화면 1곳: 추가 10줄·삭제 7줄(+ Vuetify 공존용 CSS 8줄), 기존 테스트 227개 통과. 컴포넌트가 늘기 전(Button·Input 시점)의 시험이다 |
| 적용 시험 (React) | ELLAFI(Next 16 + Tailwind 4) 전 화면을 DS로 교체: `tsc`·`lint`·테스트 35개·`next build` 통과. 로컬 tarball 연결 |

측정하지 않은 것: Next RSC 번들 크기 영향, Vuetify를 쓰는 다른 화면에 미치는 영향, 최신 컴포넌트(Dialog·Select·Form 등)의 Vue 앱 적용, ColorModeToggle·Dialog·Pagination·List의 실제 화면 확인, 다크 모드 그림자의 시각 비교.

## 알려진 한계
- 적용 시험은 로컬 tarball을 `--no-save`로 설치해서 했다. 그래서 적용한 서비스의 `package.json`에는 `@ella-ds` 의존성이 기록되지 않았고, `npm ci`로 다시 설치하면 사라진다. 패키지를 배포하기 전까지는 다른 환경에서 같은 결과를 재현할 수 없다.
- ELLAFI(`feat/ella-ds` 브랜치)도 로컬 tarball(`file:.ds-packs/...`)을 가리킨다. 병합 전에 배포 방식(git 의존성, private 레지스트리 등)으로 바꿔야 한다.
- Select는 브라우저 `<select>` 기반이라 옵션 모양 꾸미기·다중 선택·검색이 안 된다. Vuetify의 `v-form` `v-model`(실시간 valid 상태), 레이아웃 컴포넌트(`v-main`, `v-app-bar`), 토스트는 없다.
- 패키지를 아직 npm에 올리지 않았다. 타입 선언(`.d.ts`)은 빌드로 생성하며, Vue 쪽은 `vue-tsc`가 TypeScript 5를 요구해 `packages/vue`에만 TypeScript 5를 따로 둔다(루트는 7).
- 공개 타입(`ButtonVariant`, `BadgeVariant`, `CardShadow`, `SkeletonVariant`, `ControlSize`, `ColorMode`, `Rule` 등)은 core를 배포하지 않아 vue·react에 각각 선언하고, core와 같은지는 타입 테스트가 빌드 때 확인한다.
- `EdsInput`은 `v-model.trim` 같은 수식어를 지원하지 않는다.
- Vue 3.3 지원을 선언했지만(`^3.3.4`) 테스트는 3.5에서만 했다.
- 이미 전역 리셋 CSS를 레이어 밖에 두는 앱(예: Vuetify)에서는 그 CSS가 DS를 덮는다. 해당 CSS를 `eds.reset` 레이어로 옮겨 공존시켜야 한다([ADR-0007](docs/adr/0007-theme-as-primary-axis.md)).

## 개발
```bash
corepack enable
pnpm install
pnpm build   # 토큰 계약 검사 → 색 대비 검사 → 테마 CSS → primitive 참조 검사 → core 타입 검사 → Vue·React 번들(use client 검사 포함)
pnpm test
```
Windows에서는 패키지 빌드를 동시에 돌리면 spawn 오류가 나서 루트 스크립트가 순차 실행한다.

## AI 활용 (Claude Code)
이 저장소에는 Claude Code 하네스(규칙, 권한, 훅, 리뷰어 서브에이전트)가 들어 있다.
- 프로젝트 규칙: `CLAUDE.md`, 진행 상황: `progress.md`
- 작업 방식: 계획 승인 → 구현 → `reviewer` 서브에이전트 검토 → 사람이 설명 체크 → 커밋
- 설치 확인: `node scripts/check-setup.mjs`
- 한계: 리뷰어와 에이전트의 판단은 틀릴 수 있어, 결과는 테스트·빌드 검사로 다시 확인한다.

## 라이선스
MIT, Copyright (c) 2026 Ella Y. 전문은 [LICENSE](LICENSE)에 있다.
