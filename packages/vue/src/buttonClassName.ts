import { getButtonClassName } from '@ella-ds/core';
import type { ButtonVariant, ControlSize } from './types';

export interface ButtonClassNameOptions {
  variant?: ButtonVariant;
  size?: ControlSize;
  fullWidth?: boolean;
  iconOnly?: boolean;
}

// <EdsButton>을 쓸 수 없는 태그(RouterLink 등)에 버튼 모양만 입힐 때 쓴다. 클래스 규칙은 EdsButton과 같다
// (core는 배포되지 않아 옵션 타입을 여기서 선언한다)
export function buttonClassName(options: ButtonClassNameOptions = {}): string {
  return getButtonClassName(options);
}
