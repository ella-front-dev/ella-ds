# ADR-0006 Next 서버 컴포넌트 경계: 컴포넌트는 클라이언트 번들, 순수 함수는 `/server` 진입점

상태: 채택 (`scripts/check-use-client.mjs`가 react 빌드 때 검사)

## 상황
처음 설계는 컴포넌트마다 경계를 나누는 것이었다. 훅이 없는 `Button`은 `'use client'` 없이 서버 컴포넌트에서 바로 렌더하고, `useId`가 필요한 `Input`만 클라이언트로 두는 방식이다.

구현하면서 이 방식이 맞지 않았다.
- `Form`은 `createContext`, `useColorMode`는 훅을 쓴다. 번들이 하나인데 맨 위에 `'use client'`가 없으면, 서버 컴포넌트가 `Badge` 하나만 import해도 Next 빌드가 깨진다.
- 컴포넌트별로 진입점을 나누면 사용하는 쪽이 어느 컴포넌트가 서버에서 되는지 외워야 하고, 진입점과 테스트가 컴포넌트 수만큼 늘어난다.
- 서버 컴포넌트에서 실제로 필요했던 것은 컴포넌트 자체가 아니라 모양(클래스 이름)과 초기 색 모드 스크립트였다. 예를 들어 career-hub 적용(T39)에서는 서버 컴포넌트가 `buttonClassName`을 불렀다.

## 결정
- `@ella-ds/react`(index): 컴포넌트와 훅. 번들 맨 위에 `'use client'`를 둔다. 서버 컴포넌트에서 import해도 클라이언트 경계로 처리된다.
- `@ella-ds/react/server`: react를 import하지 않는 순수 함수만 둔다(`buttonClassName`, `linkClassName`, `colorModeInitScript`, `rules`). `'use client'`가 없어 서버 컴포넌트에서 호출할 수 있다.
- 빌드 끝에 `check-use-client.mjs`가 두 가지를 검사한다. index 맨 위에 `'use client'`가 있는지, server와 공유 chunk에 `'use client'`나 react import가 없는지. 어기면 빌드가 실패한다.

## 결과
- 서버 컴포넌트는 `<Link className={buttonClassName(...)}>`처럼 모양만 가져다 쓴다(ADR-0009와 같은 방식).
- 대가: 버튼만 쓰는 페이지도 DS 컴포넌트를 쓰면 클라이언트 번들에 들어간다. 처음 설계의 "버튼만 쓰면 DS JS가 클라이언트에 없다"는 목표는 버리고, 그 경우는 `/server`의 클래스 함수로 대신한다.

## 다시 열 조건
- 서버에서 렌더해야 하는 컴포넌트(예: 정적 Table, Badge)가 실제 화면에서 번들 크기 문제를 만들 때. 그때는 컴포넌트별 진입점을 다시 검토한다.
