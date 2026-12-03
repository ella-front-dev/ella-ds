import type { ControlSize } from './types';

export interface SpinnerOptions {
  size?: ControlSize;
}

export function getSpinnerClassName({ size = 'md' }: SpinnerOptions = {}): string {
  return `eds-spinner eds-spinner--${size}`;
}

// 로딩 중임을 알리는 영역(status)이다. 이름은 필요하면 바꿀 수 있다
export function getSpinnerAttrs({ label = '로딩 중' }: { label?: string } = {}) {
  return { role: 'status' as const, 'aria-label': label };
}
