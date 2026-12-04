import { useState } from 'react';

// Input·Textarea가 같이 쓰는 trim·글자 수 처리

// 앞뒤 공백을 지운다. React는 DOM 값을 직접 바꾸면 변경을 못 알아채므로, 원래 setter로 값을 넣고 input 이벤트를 보내 onChange가 불리게 한다
export function trimElementValue(el: HTMLInputElement | HTMLTextAreaElement) {
  const trimmed = el.value.trim();
  if (trimmed === el.value) return;
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(el, trimmed);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

// 글자 수. value를 주면(제어 컴포넌트) 그 길이를, 아니면 입력할 때마다 센다
export function useFieldLength(value: unknown, defaultValue: unknown) {
  const [typed, setTyped] = useState(String(defaultValue ?? '').length);
  return {
    length: value === undefined ? typed : String(value ?? '').length,
    onValue: (current: string) => setTyped(current.length),
  };
}
