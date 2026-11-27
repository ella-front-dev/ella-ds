# ADR-0004 core는 배포하지 않고, 공개 타입은 복제해서 검사한다

상태: 채택 (`packages/core`, vue·react의 `src/types.ts`)

## 상황
클래스·aria 규칙은 프레임워크와 무관한 순수 TypeScript로 `packages/core`에 둔다. 이 패키지를 따로 배포하면 사용자가 설치할 것이 하나 늘고, 버전 조합 문제가 생긴다. 그래서 vue·react 번들에 core를 포함하고 core는 배포하지 않는다.

문제는 타입이다. `.d.ts`가 `@ella-ds/core`의 타입을 가리키면, core를 배포하지 않으므로 앱에서 그 타입을 찾지 못한다.

## 결정
- 공개 타입(`ButtonVariant`, `ControlSize`)은 vue·react 각각의 `src/types.ts`에 선언한다.
- core의 타입과 어긋나지 않도록 각 패키지의 `types.test.ts`가 `expectTypeOf`로 같은지 컴파일 단계에서 검사한다. 일부러 어긋나게 해서 실패하는 것을 확인했다.
- core의 tsconfig는 `lib`을 ES2022만 두어 DOM 타입을 막는다. 순수 TS 규칙을 코드 리뷰가 아니라 타입 검사가 지키게 한다.
- `.d.ts`는 vue는 `vue-tsc`, react는 `tsc`로 만든다. `vue-tsc`가 TypeScript 7과 호환되지 않아 packages/vue에만 TypeScript 5.9를 둔다(루트와 react는 7).

## 결과
- 얻은 것: 사용자는 `@ella-ds/vue` 또는 `@ella-ds/react` 하나만 설치하면 되고, 타입이 어긋나면 빌드가 실패한다.
- 치른 것: 같은 타입이 세 곳에 있다. 네 번째 패키지가 생기면 공유 방식을 다시 검토한다.
- 알려진 한계: 이 검사는 `ButtonVariant`와 `ControlSize`만 다룬다. 새 공개 타입이 생기면 같은 테스트를 추가해야 한다. 배포 시 vue `dist/types`에 내부 파일(`uid.d.ts`)이 포함되는 점은 정리가 필요하다.
