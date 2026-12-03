import type { ControlSize } from './types';

// 화면 전체를 덮는 층. 뒤 화면을 어둡게 하는 scrim은 끌 수 있다
export function getOverlayClassName({ scrim = true }: { scrim?: boolean } = {}): string {
  return ['eds-overlay', !scrim && 'eds-overlay--clear'].filter(Boolean).join(' ');
}

// Esc로 닫는다 (persistent면 호출하는 쪽이 무시한다)
export function isDismissKey(key: string): boolean {
  return key === 'Escape';
}

export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

// Tab으로 포커스를 가두기 위한 다음 위치. 끝에서 처음으로, 처음에서 끝으로 돌고, 목록 밖에 있으면(-1) 처음·끝으로 들어온다
export function getNextFocusIndex({ count, current, shift }: { count: number; current: number; shift: boolean }): number {
  if (count === 0) return -1;
  if (current < 0) return shift ? count - 1 : 0;
  return shift ? (current - 1 + count) % count : (current + 1) % count;
}

export function getDialogClassName({ size = 'md' }: { size?: ControlSize } = {}): string {
  return `eds-dialog eds-dialog--${size}`;
}

export function getDialogA11y({ titleId, descriptionId }: { titleId: string; descriptionId?: string }) {
  return {
    role: 'dialog' as const,
    'aria-modal': 'true' as const,
    'aria-labelledby': titleId,
    'aria-describedby': descriptionId,
  };
}
