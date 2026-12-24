# ella-ds

## 프로젝트
- 한 줄 설명: 토큰·테마 계약을 기반으로 Vue 3(이후 React/Next)에서 같은 스타일과 API로 동작하는 디자인 시스템
- 스택: TypeScript, pnpm workspace, Style Dictionary(DTCG 토큰), 순수 CSS(`@layer`), Vue 3, React 19
- 패키지 매니저: pnpm — 다른 매니저(npm, yarn)로 설치하지 말 것

## 명령어
- 빌드: `pnpm build` (`pnpm -r --workspace-concurrency=1 build`, Windows에서 패키지 동시 실행 시 spawn 오류가 나서 순차 실행)
- 테스트: `pnpm test`
- 개발 서버, 린트, 타입체크: 아직 없음 (스크립트가 생기면 여기에 추가)

## 구조
- `packages/tokens`: 토큰 JSON, 테마, 계약 목록, 빌드 스크립트 (테마 CSS 생성)
- `packages/css`: 컴포넌트 CSS (`@layer eds.components`, 컴포넌트 19종)
- `packages/core`: 순수 TypeScript. 클래스·aria 규칙 (DOM·프레임워크 금지, tsconfig `lib`에서 DOM 제외). 번들에는 vue·react 래퍼가 포함한다
- `packages/vue`: Vue 3 래퍼 (`EdsButton` 등), Vite 라이브러리 빌드, axe 테스트
- `packages/react`: React 19 래퍼 (`Button` 등, 서버 컴포넌트용 순수 함수는 `/server` 진입점), Vite 라이브러리 빌드, axe 테스트, Vue와의 출력 동일성 테스트 (`parity.test.tsx`)
- `scripts/`: 하네스 스크립트 (`check-setup.mjs`, `init-project.mjs`), 계약 검사 (`check-contract.mjs`, tokens 빌드 때 실행), primitive 참조 검사 (`check-primitive-refs.mjs`, css 빌드 때 실행)
- `docs/design.md`: 저장소 공개용 설계 문서 (개인 메모는 `.notes/`에만 둔다)
- 설계 정본과 작업 런북은 `.notes/`(git 제외)에 있다. 패키지는 만들 때마다 이 목록에 추가한다

## 하지 말 것
- 요청받지 않은 파일·의존성 추가 금지
- 테스트를 지우거나 skip 처리해서 통과시키지 말 것
- `.env`, 키, 토큰을 읽거나 출력하지 말 것
- `.notes/` 내용(개인 메모)을 커밋하거나 `docs/`·README로 옮기지 말 것
- 컴포넌트 CSS·Vue 코드에서 primitive 토큰을 직접 참조하지 말 것

## 디자인 시스템 규칙
- 토큰 계층: primitive → semantic → (component, 꼭 필요할 때만)
- 컴포넌트(`packages/css`, `vue`, `react`)는 **semantic** CSS 변수만 참조한다. primitive는 참조 금지
- 모든 테마는 `packages/tokens/contract.json`의 이름을 전부 정의해야 한다. 누락 시 빌드 실패
- CSS-in-JS 금지. 스타일은 `packages/css`의 `@layer eds.components` 안에 둔다
- `packages/core`는 순수 TypeScript: `window`, `document`, `localStorage`, 프레임워크 import 금지
- 클래스 접두사 `eds-`, CSS 변수 접두사 `--eds-`
- 변경 하나는 작업 하나. 커밋 메시지에 작업 번호를 붙인다 (예: `T2: ...`)
- 컴포넌트를 바꾸면 테스트가 있어야 하고, 접근성(axe) 위반은 0이어야 한다

## 작업 방식
- 큰 작업은 먼저 계획을 보여주고 승인받은 뒤 구현한다
- 여러 세션에 걸친 작업은 `progress.md`를 먼저 읽고, 끝날 때 갱신한다
- 구현 후에는 `reviewer` 서브에이전트로 검토받는다

## 이 규칙들이 지켜지는 방식
위 규칙 중 **강제**는 훅·설정이 막아 주고, **지침**은 에이전트가 따르기만 하는 것이라 어길 수 있다.
지침을 반드시 지켜야 한다면 훅으로 올리고, 강제할 수 없고 지켜지지도 않는 규칙은 지운다.

| 규칙 | 수단 | 구분 |
|---|---|---|
| `.env`·키 읽기와 출력 금지 | `settings.json` deny, `block-dangerous` 훅 | 강제 |
| 대량 삭제·강제 푸시·`reset --hard` | `block-dangerous` 훅 (승인 창) | 강제 (사람 승인) |
| 커밋 작성자 설정, 키·`.env`·금지어 커밋 방지 | `check-commit` 훅 | 강제 |
| 커밋·PR에 AI 표기 금지 | `settings.json`의 `attribution` | 강제 (동작 미확인) |
| 편집 후 린트 통과 | `check-after-edit` 훅 | 강제 |
| `progress.md` 갱신, `reviewer` 호출, 계획 승인 | 이 문서 | 지침 |

프로젝트가 정할 것: 커밋에 들어가면 안 되는 단어 목록은 `.claude/forbidden-terms.local.txt`에 직접 적는다
(형식은 `.claude/forbidden-terms.example.txt`, 이 파일은 git에서 제외된다).
