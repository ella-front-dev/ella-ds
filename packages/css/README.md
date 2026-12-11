# @ella-ds/css

ella-ds 컴포넌트 CSS다. 모든 스타일은 `@layer eds.components` 안에 있어서, 서비스 스타일이 `!important` 없이 덮어쓸 수 있다. 테마 변수는 `@ella-ds/tokens`에서 가져온다.

```js
import '@ella-ds/tokens/themes/ella.css';
import '@ella-ds/css/index.css';
```

Tailwind·Vuetify와 같이 쓰면 레이어 순서를 먼저 정해야 한다([공존 가이드](https://github.com/ella-front-dev/ella-ds/blob/main/docs/coexistence.md)).

전체 설명·설계·한계는 [저장소 README](https://github.com/ella-front-dev/ella-ds#readme)에 있다.
