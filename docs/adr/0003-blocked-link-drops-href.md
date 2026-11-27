# ADR-0003 막힌 링크는 href를 뺀다

상태: 채택 (Button의 `href`, core `getButtonLinkAttrs`)

## 상황
링크처럼 쓰는 CTA 버튼이 필요해서 Button에 `href`를 주면 `<a>`로 그리기로 했다. 그런데 `<a>`에는 `disabled` 속성이 없다. 처음에는 click 핸들러에서 막으면 된다고 생각했지만, `href`가 남아 있으면 가운데 클릭이나 Ctrl+클릭으로 새 탭을 여는 동작은 click 핸들러를 거치지 않는다. 즉 loading·disabled인데도 이동이 일어난다.

## 결정
- 막힌 상태(loading 또는 disabled)에서는 `href`를 렌더링하지 않는다.
- `href`가 없는 `<a>`는 링크 역할이 사라지므로 `role="link"`를 명시한다.
- 버튼과 같은 규칙을 따른다([ADR-0002](0002-loading-uses-aria-busy.md)).
  - disabled: `aria-disabled="true"`, 포커스를 받지 않는다.
  - loading: `aria-busy="true"`와 `tabindex="0"`으로 포커스를 유지한다. `aria-disabled`는 달지 않는다.
- 링크에는 `type`을 달지 않는다. Vue와 React에서 같은 결과가 나오게 하려고 `type`은 버튼일 때만 받는다(React는 타입에서도 제외).
- 규칙은 core의 `getButtonLinkAttrs`에 두고 두 래퍼가 공유한다.

## 결과
- 얻은 것: 새 탭 열기를 포함한 모든 이동 경로가 막힌 동안 실제로 막힌다.
- 치른 것: 상태가 풀릴 때 `href`가 다시 생기므로 링크 요소의 속성이 상태에 따라 바뀐다.
- 알려진 한계: Next의 `<Link>` 같은 다른 컴포넌트로 그리는 방법(`as`·render prop)은 지원하지 않는다. 앱에 적용할 때 필요 여부를 결정한다. `href=""` 경계값 테스트는 없다.
