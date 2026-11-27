# ADR-0002 loading은 disabled가 아니라 aria-busy

상태: 채택 (Vue·React Button, core `getButtonAttrs`·`isButtonBlocked`)

## 상황
버튼에 `loading` 상태가 필요하다. 가장 쉬운 구현은 로딩 중에 `disabled`를 다는 것이다. 하지만 그렇게 하면 두 가지가 깨진다.
- `disabled` 버튼은 포커스를 잃는다. 키보드 사용자가 누른 직후 포커스가 사라지고, 스크린 리더는 상태 변화를 알리지 못한다.
- 버튼 내용이 스피너로 바뀌면서 너비가 달라질 수 있다.

## 결정
- loading은 `aria-busy="true"`로 표시하고 `disabled`는 달지 않는다. 포커스가 유지된다.
- 클릭 차단은 속성이 아니라 핸들러가 한다. core의 `isButtonBlocked`가 loading·disabled를 함께 판단하고, Vue·React 래퍼의 click 핸들러가 이를 쓴다.
- 클릭만 막으면 충분하다. Enter와 Space도 버튼에서는 click 이벤트를 만들기 때문이다. submit 버튼은 `preventDefault`로 제출도 막는다.
- loading과 disabled가 함께 오면 `disabled`와 `aria-busy`를 모두 표시한다.
- 규칙은 `packages/core`에 한 번만 두고 Vue·React가 같은 함수를 쓴다. Vue↔React 동일성 테스트가 출력이 같은지 확인한다.

## 결과
- 얻은 것: 로딩 중에도 포커스가 유지되고, 두 프레임워크가 같은 규칙을 공유한다.
- 치른 것: 속성만으로는 막히지 않아 핸들러가 반드시 `isButtonBlocked`를 거쳐야 한다. 새 래퍼를 만들면 이 연결을 잊기 쉽다.
- 알려진 한계: jsdom은 Enter→click 변환을 하지 않아 테스트는 click으로 대신 검증한다. 스크린 리더 실기기 확인은 하지 않았다.
