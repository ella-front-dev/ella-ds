# 다른 스타일 라이브러리와 공존하기

ella-ds는 Tailwind나 Vuetify 같은 호스트 라이브러리를 모른다. 순수 CSS와 `--eds-*` 변수만 쓰고, 같은 화면에서 공존할 때 필요한 것은 **`@layer` 순서**뿐이다. 이 문서는 그 순서와 검증 결과, 그리고 나중에 호스트 라이브러리를 걷어낼 때 지울 것을 정리한다.

## 원칙
- **레이어 밖(unlayered) 스타일은 레이어 안 스타일을 항상 이긴다.** 같은 레이어끼리는 나중에 선언한 레이어가 이긴다.
- DS는 `@layer eds.reset, eds.tokens, eds.components;`를 쓴다.
- 호스트 라이브러리의 **reset은 DS보다 아래**에, 서비스의 **유틸리티·덮어쓰기는 DS보다 위**에 둔다.
- DS에는 호스트 라이브러리를 위한 어댑터를 두지 않는다. 호스트 쪽이 DS 토큰에 묶이면 호스트를 걷어낼 때 마크업을 전부 고쳐야 해서 교체 가능성이 줄기 때문이다.

## Tailwind CSS 4
레이어 순서를 가장 먼저 명시한다.

```css
@layer theme, base, eds.reset, eds.tokens, eds.components, components, utilities;
@import "tailwindcss";
@import "@ella-ds/tokens/themes/ella.css";
@import "@ella-ds/css/index.css";
```

같은 페이지(DS 버튼에 `p-8` 유틸리티를 덧붙이고, DS 입력창을 함께 둔 것)를 import 순서만 바꿔 컴파일해서 브라우저(Chrome)의 계산된 스타일로 비교했다.

| import 순서 | 버튼 배경 | 버튼 패딩 | 입력창 |
|---|---|---|---|
| DS를 먼저, Tailwind를 나중에 | 투명 (깨짐) | 32px | 테두리·배경·패딩 없음 (깨짐) |
| Tailwind를 먼저, DS를 나중에 | DS 색 | 8px 16px (유틸리티 `p-8`이 무시됨) | 정상 |
| **레이어 순서를 명시** | DS 색 | 32px (유틸리티가 이김) | 정상 |

- DS를 먼저 불러오면 Tailwind의 `base`(preflight reset)가 DS 위에 올라가 컴포넌트가 깨진다.
- Tailwind를 먼저 불러오면 DS가 `utilities` 위에 올라가 서비스의 유틸리티가 DS를 덮어쓰지 못한다.
- 검증 범위: Tailwind 4.3.5 CLI로 컴파일한 CSS를 브라우저에서 확인했다. Next.js 앱에 실제로 넣은 결과는 아직 확인하지 않았고, Tailwind 3은 네이티브 CSS 레이어를 쓰지 않아(`@layer`가 빌드 타임 지시어) 이 방법이 해당되지 않는다.

## Vuetify 3
Vuetify의 전체 스타일(`vuetify/styles`)에는 `* { padding: 0 }`, `button { background: transparent }` 같은 레이어 밖 reset이 들어 있어 DS를 덮는다. `vuetify/styles`를 `eds.reset` 레이어로 옮겨 해결한다.

```css
/* src/styles/vuetify-layer.css */
@layer eds.reset, eds.tokens, eds.components;
@import 'vuetify/styles' layer(eds.reset);
```

```js
// 기존의 import 'vuetify/styles'를 이 파일로 바꾼다
import '@/styles/vuetify-layer.css';
```

- 확인한 것(Vuetify 3.3.6, Vite 4, Chrome): 위 방법으로 DS 버튼·입력창이 정상 적용됐다. 레이어 이동 전후(변경 전 코드와 변경한 코드를 각각 다른 포트로 실행)에 Vuetify를 쓰는 화면 3곳(로그인, 메인, 공고 목록)을 캡처하고, 공고 목록에서는 `v-btn`·`v-field`·`v-select`·`v-label`·`v-list-item`·`h1`·`a`·`ul` 등 12개 선택자의 계산된 스타일 15개 속성을 비교해 모두 같았다. 로그인이 필요한 화면, hover·열린 select·다이얼로그 같은 상태는 확인하지 않았다.
- 남은 한계: `vite-plugin-vuetify`의 자동 import가 따로 넣는 컴포넌트 CSS(`v-btn.css` 등)와 서비스 자체 CSS는 여전히 레이어 밖이라, `button { … }` 같은 넓은 선택자가 있으면 DS를 덮을 수 있다.

## 호스트 라이브러리를 걷어낼 때 지울 것
| 호스트 | 지울 것 |
|---|---|
| Tailwind | CSS 진입점의 `@layer … ;` 선언 줄과 `@import "tailwindcss"` (DS 쪽 변경 없음) |
| Vuetify | `vuetify-layer.css`와 그 import (DS 쪽 변경 없음) |

교체는 점진적으로 한다. 호스트 라이브러리로 만든 버튼·입력을 DS 컴포넌트로 바꾸는 것이 첫 단계이고, 남은 호스트 클래스가 0이 되면 라이브러리를 뺀다. 그동안 DS 컴포넌트에 호스트의 클래스를 덧붙이는 대신 DS의 variant·size를 쓰거나 서비스 CSS를 `@layer`로 덮어쓰면 제거가 쉬워진다.
