# @ella-ds/tokens

ella-ds의 테마 CSS 변수(`--eds-*`)를 담은 패키지다. 테마는 `ella`(기본)와 `teal` 두 가지이고, 각각 라이트·다크를 포함한다.

```bash
pnpm add @ella-ds/tokens @ella-ds/css
```
```js
import '@ella-ds/tokens/themes/teal.css';
```
```html
<html data-theme="teal" data-mode="dark">
```

전체 설명·설계·한계는 [저장소 README](https://github.com/ella-front-dev/ella-ds#readme)에 있다.
