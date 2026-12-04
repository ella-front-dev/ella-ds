import type { ButtonVariant, ControlSize } from './types';

export interface ButtonOptions {
  variant?: ButtonVariant;
  size?: ControlSize;
  fullWidth?: boolean;
  // 아이콘만 있는 정사각형 버튼. 글자가 없으므로 사용하는 쪽이 aria-label을 줘야 한다
  iconOnly?: boolean;
}

export function getButtonClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  iconOnly = false,
}: ButtonOptions = {}): string {
  return [
    'eds-button',
    `eds-button--${variant}`,
    `eds-button--${size}`,
    iconOnly && 'eds-button--icon',
    fullWidth && 'eds-button--full',
  ]
    .filter(Boolean)
    .join(' ');
}

export interface ButtonState {
  loading?: boolean;
  disabled?: boolean;
}

// loading은 disabled가 아니라 aria-busy로 표현한다. disabled로 바꾸면 포커스를 잃고 버튼 너비도 달라질 수 있다.
// 클릭 차단은 프레임워크 쪽 핸들러가 isButtonBlocked로 판단한다 (Enter·Space도 click 이벤트를 만든다)
export function getButtonAttrs({ loading = false, disabled = false }: ButtonState = {}) {
  return {
    disabled: disabled || undefined,
    'aria-busy': loading ? ('true' as const) : undefined,
  };
}

export function isButtonBlocked({ loading = false, disabled = false }: ButtonState = {}): boolean {
  return loading || disabled;
}

export interface ButtonLinkState extends ButtonState {
  href?: string;
}

// href가 있으면 <a>로 그린다. <a>에는 disabled 속성이 없고, loading·disabled일 때 href를 남기면
// 가운데 클릭·새 탭 열기는 click 핸들러로 막을 수 없다. 그래서 막힌 동안은 href를 뺀다
// (href 없는 <a>는 링크 역할이 사라지므로 role="link"를 명시한다.)
// 버튼과 같게: loading은 포커스를 유지하고(tabindex=0), disabled는 포커스를 받지 않는다
export function getButtonLinkAttrs({ href, loading = false, disabled = false }: ButtonLinkState = {}) {
  const blocked = isButtonBlocked({ loading, disabled });
  return {
    href: blocked ? undefined : href,
    role: blocked ? ('link' as const) : undefined,
    tabindex: loading && !disabled ? (0 as const) : undefined,
    'aria-disabled': disabled ? ('true' as const) : undefined,
    'aria-busy': loading ? ('true' as const) : undefined,
  };
}

// iconOnly 버튼은 글자가 없어 접근 가능한 이름을 사용하는 쪽이 줘야 한다 (aria-label 또는 aria-labelledby)
export function hasAccessibleName(attrs: Record<string, unknown> = {}): boolean {
  const filled = (v: unknown) => typeof v === 'string' && v.trim() !== '';
  return filled(attrs['aria-label']) || filled(attrs['aria-labelledby']);
}

export const ICON_ONLY_NAME_WARNING =
  '[ella-ds] iconOnly 버튼에는 aria-label 또는 aria-labelledby가 필요합니다. 없으면 스크린리더가 버튼을 읽지 못합니다.';
