import { getButtonLinkAttrs } from './button';

export function getListClassName({ divided = false }: { divided?: boolean } = {}): string {
  return ['eds-list', divided && 'eds-list--divided'].filter(Boolean).join(' ');
}

export interface ListItemOptions {
  // 현재 위치·선택 표시
  active?: boolean;
  disabled?: boolean;
  // 링크라서 누를 수 있는 항목이면 hover 모양을 준다
  interactive?: boolean;
}

export function getListItemClassName({ active = false, disabled = false, interactive = false }: ListItemOptions = {}): string {
  return [
    'eds-list-item',
    interactive && 'eds-list-item--interactive',
    active && 'eds-list-item--active',
    disabled && 'eds-list-item--disabled',
  ]
    .filter(Boolean)
    .join(' ');
}

// 링크 항목의 속성. 막힌(disabled) 링크는 Button과 같은 규칙으로 href를 뺀다
export function getListItemLinkAttrs({ href, active = false, disabled = false }: { href?: string; active?: boolean; disabled?: boolean } = {}) {
  return {
    ...getButtonLinkAttrs({ href, disabled }),
    'aria-current': active ? ('true' as const) : undefined,
  };
}
