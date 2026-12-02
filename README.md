# ella-ds

토큰과 테마 계약을 기반으로, 같은 스타일과 API를 Vue 3(이후 React·Next.js)에서 쓰는 디자인 시스템입니다. 런타임 스타일 비용이 없는 순수 CSS와 얇은 프레임워크 어댑터로 구성합니다.

> 개발 초기 단계입니다. Button·Input·Badge·Card·Skeleton만 구현했고 패키지는 아직 배포하지 않았습니다(`private`).

## 문제 정의
- 서비스마다 버튼·입력창 스타일을 따로 만들면 테마(브랜드)를 바꿀 때 모든 곳을 고쳐야 한다.
- 같은 디자인을 Vue와 React에서 쓰려면 규칙(클래스, aria)을 두 번 구현하고 어긋나기 쉽다.
- 이미 쓰는 UI 라이브러리의 전역 스타일과 충돌하면 서비스 팀이 채택하지 못한다.

## 구조
```
packages/
  tokens/   토큰 JSON(primitive → semantic), 테마 2개(ella, teal), 계약 목록, 테마 CSS 빌드
  css/      컴포넌트 CSS (@layer eds.components). semantic 변수만 참조한다
  core/     순수 TypeScript. 클래스·aria 규칙 (DOM·프레임워크 금지)
  vue/      Vue 3 래퍼 (EdsButton, EdsInput, EdsBadge, EdsCard, EdsSkeleton). Vite 라이브러리 빌드
scripts/    계약 검사, primitive 참조 검사
docs/adr/   결정 기록
```

흐름: `tokens`가 테마 CSS 변수(`--eds-*`)를 만들고, `css`가 그 변수만 써서 모양을 정하며, `core`가 어떤 상태에 어떤 클래스·aria를 붙일지 정하고, `vue`가 그 결과를 렌더링한다.

## 사용
```html
<html data-theme="teal"> <!-- 다크: data-mode="dark" -->
```
```js
import '@ella-ds/tokens/themes/teal.css';
import '@ella-ds/css/index.css';
import { EdsBadge, EdsButton, EdsCard, EdsInput, EdsSkeleton } from '@ella-ds/vue';
```
```vue
<eds-input v-model="email" label="이메일" helper-text="회사 메일" :error-message="error" />
<eds-button variant="primary" size="lg" full-width :loading="saving">저장</eds-button>
```

## 주요 결정
- [ADR-0001](docs/adr/0001-multi-framework-strategy.md) 공통 CSS + core 로직 + 프레임워크별 얇은 래퍼
- [ADR-0002](docs/adr/0002-loading-uses-aria-busy.md) loading은 disabled가 아니라 aria-busy
- [ADR-0003](docs/adr/0003-blocked-link-drops-href.md) 막힌 링크는 href를 뺀다
- [ADR-0004](docs/adr/0004-core-not-published-types-duplicated.md) core는 배포하지 않고 공개 타입은 복제해서 검사한다
- [ADR-0005](docs/adr/0005-layer-order-for-coexistence.md) 호스트 CSS와의 공존은 레이어 순서로 푼다
- [ADR-0007](docs/adr/0007-theme-as-primary-axis.md) 테마를 1순위 축으로, 계약 검사와 primitive 참조 검사
- [ADR-0008](docs/adr/0008-deferred-items.md) 도입을 보류한 것과 도입 시점, 만들지 않기로 한 것
- [공존 가이드](docs/coexistence.md) Tailwind·Vuetify와 같은 화면에서 쓸 때의 레이어 순서와 검증 결과

ADR 번호 0006은 비어 있다. 아직 구현하지 않은 결정(SSR 테마, 빌드·배포, RSC 경계 등)은 해당 기능을 구현할 때 이어서 작성한다.

핵심 규칙: 컴포넌트는 semantic 토큰만 참조하고, 모든 테마는 계약(47개 이름)을 전부 정의해야 하며(누락 시 빌드 실패), 토큰과 컴포넌트 CSS는 `@layer`에 넣어 서비스 스타일이 `!important` 없이 덮어쓸 수 있게 한다.

## 측정값 (2026-12-02 기준)
| 항목 | 값 |
|---|---|
| 테마 | 2개 (ella, teal), 각 라이트·다크 |
| 계약 | semantic 토큰 47개, 테마 4파일 모두 47/47 |
| 테마 CSS | 약 4.2KB (gzip 약 0.85KB), 라이트+다크 포함 |
| 컴포넌트 CSS | 약 9.7KB (gzip 약 2.3KB), Button+Input+Badge+Card+Skeleton |
| Vue 번들 | 5.7KB (gzip 2.1KB), `vue` 제외, core 포함 |
| React 번들 | 5.1KB (gzip 1.7KB), `react` 제외, core 포함 |
| 테스트 | core 28개 + vue 52개 + react 73개 (axe 위반 0, Vue·React 출력 동일성 포함, 색 대비는 jsdom 한계로 미검증) |
| 적용 시험 | 실제 Vue 프로젝트의 로그인 화면 1곳: 추가 10줄·삭제 7줄(+ Vuetify 공존용 CSS 8줄), 기존 테스트 227개 통과 |

측정하지 않은 것: Next RSC 번들 영향, 색 대비(axe의 color-contrast), Vuetify를 쓰는 다른 화면에 미치는 영향, CI 실제 실행 결과.

## 알려진 한계
- 적용 시험은 로컬 tarball을 `--no-save`로 설치해서 했다. 소비하는 프로젝트의 `package.json`에는 `@ella-ds` 의존성이 선언되지 않아 `npm ci`로 다시 설치하면 사라진다. 패키지 배포 전에는 다른 환경에서 재현되지 않는다.
- 패키지를 아직 npm에 올리지 않았다. 타입 선언(`.d.ts`)은 빌드로 생성하며, Vue 쪽은 `vue-tsc`가 TypeScript 5를 요구해 `packages/vue`에만 TypeScript 5를 따로 둔다(루트는 7).
- 공개 타입(`ButtonVariant`, `BadgeVariant`, `CardShadow`, `SkeletonVariant`, `ControlSize`)은 core를 배포하지 않아 vue·react에 각각 선언하고, core와 같은지는 타입 테스트가 빌드 때 확인한다.
- `EdsInput`은 `v-model.trim` 같은 수식어를 지원하지 않는다.
- Vue 3.3 지원을 선언했지만(`^3.3.4`) 테스트는 3.5에서만 했다.
- 이미 전역 리셋 CSS를 레이어 밖에 두는 앱(예: Vuetify)에서는 그 CSS가 DS를 덮는다. 해당 CSS를 `eds.reset` 레이어로 옮겨 공존시켜야 한다([ADR-0007](docs/adr/0007-theme-as-primary-axis.md)).

## 개발
```bash
corepack enable
pnpm install
pnpm build   # 토큰 계약 검사 → 테마 CSS → primitive 참조 검사 → core 타입 검사 → Vue 번들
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
