import type { ControlSize } from './types';

export interface IconOptions {
  size?: ControlSize;
}

export function getIconClassName({ size = 'md' }: IconOptions = {}): string {
  return `eds-icon eds-icon--${size}`;
}

// label이 있으면 의미 있는 이미지(role=img)로, 없으면 장식이라 스크린리더에서 숨긴다.
// 아이콘만 있는 버튼에서는 버튼에 aria-label을 주고 아이콘은 장식으로 둔다
export function getIconAttrs({ label }: { label?: string } = {}) {
  return label
    ? { role: 'img' as const, 'aria-label': label, 'aria-hidden': undefined }
    : { role: undefined, 'aria-label': undefined, 'aria-hidden': 'true' as const };
}
