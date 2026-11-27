# ADR-0005 호스트 CSS와의 공존은 레이어 순서로 푼다

상태: 채택 (`docs/coexistence.md`에 방법과 검증 결과)

## 상황
DS는 `@layer eds.reset, eds.tokens, eds.components;`로 스타일을 레이어 안에 둔다. 하지만 사용하는 앱은 Tailwind나 Vuetify 같은 CSS를 이미 쓴다. CSS에서는 레이어 밖 스타일이 레이어 안 스타일을 항상 이기고, 나중에 선언된 레이어가 먼저 선언된 레이어를 이긴다. 그래서 import 순서에 따라 결과가 달라졌다. Tailwind 4로 같은 페이지를 순서 3가지로 컴파일해 Chrome의 계산된 스타일로 비교했다.
- DS를 먼저 import: Tailwind의 base(preflight)가 DS를 덮어 버튼 배경이 투명해지고 입력창 스타일이 사라졌다.
- Tailwind를 먼저 import: 유틸리티(`p-8` 등)가 DS보다 약해 무시됐다.
- Vuetify: `vuetify/styles`의 레이어 밖 리셋(`* { padding: 0 }`, `button { background: transparent }`)이 DS를 덮었다.

## 결정
- 레이어 순서는 이름이 처음 나오는 위치로 정해지므로, 앱의 맨 위에서 전체 순서를 선언한다.
  `@layer theme, base, eds.reset, eds.tokens, eds.components, components, utilities;`
  이렇게 하면 DS 컴포넌트는 Tailwind base 뒤에, 유틸리티 앞에 놓인다.
- Vuetify 3은 `@import 'vuetify/styles' layer(eds.reset);`으로 가져와 리셋을 DS 레이어 아래로 옮긴다.
- Tailwind 토큰 어댑터(`@theme`으로 DS 변수를 연결)는 만들지 않는다. 나중에 Tailwind를 걷어낼 때 DS가 함께 흔들리지 않게 호스트에 대해 모르는 상태를 유지한다([ADR-0008](0008-deferred-items.md)).

## 결과
- 얻은 것: DS는 호스트를 모른 채, 사용하는 쪽의 한 줄 선언으로 공존한다. 순서 3가지를 직접 비교해 확인했다.
- 치른 것: 사용하는 쪽이 순서 선언을 빠뜨리면 조용히 깨진다. 앱 CSS는 여전히 레이어 밖에 있어 넓은 선택자가 DS를 덮을 수 있다.
- 알려진 한계: Next.js 앱에서의 실제 적용과 Tailwind 3은 확인하지 않았다. Vuetify는 확인한 화면 3곳에서 레이어 이동 전후의 계산된 스타일이 같았지만, 로그인이 필요한 화면과 hover·다이얼로그 같은 상태는 확인하지 않았다.
