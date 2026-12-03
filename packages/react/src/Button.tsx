import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react';
import { getButtonAttrs, getButtonClassName, getButtonLinkAttrs, isButtonBlocked } from '@ella-ds/core';
import type { ButtonVariant, ControlSize } from './types';

interface ButtonBaseProps {
  variant?: ButtonVariant;
  size?: ControlSize;
  fullWidth?: boolean;
  iconOnly?: boolean;
  loading?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

export interface ButtonProps extends ButtonBaseProps, Omit<ComponentPropsWithRef<'button'>, 'prefix'> {
  href?: undefined;
}

// href를 주면 <a>로 그린다. <a>에는 disabled 속성이 없어 직접 받는다. type은 버튼 전용이라 받지 않는다 (Vue와 같게)
export interface LinkButtonProps extends ButtonBaseProps, Omit<ComponentPropsWithRef<'a'>, 'prefix' | 'type'> {
  href: string;
  disabled?: boolean;
}

export interface ButtonClassNameOptions {
  variant?: ButtonVariant;
  size?: ControlSize;
  fullWidth?: boolean;
  iconOnly?: boolean;
}

// <Button>을 쓸 수 없는 태그(Next <Link> 등)에 버튼 모양만 입힐 때 쓴다. 클래스 규칙은 Button과 같다
// (core는 배포되지 않아 옵션 타입을 여기서 선언한다)
export function buttonClassName(options: ButtonClassNameOptions = {}): string {
  return getButtonClassName(options);
}

export function Button(props: ButtonProps | LinkButtonProps) {
  const { variant, size, fullWidth, iconOnly, loading, disabled, className, prefix, suffix, children, onClick, href, ...rest } =
    props;
  const isLink = href !== undefined;
  const state = { loading, disabled };
  const classes = [getButtonClassName({ variant, size, fullWidth, iconOnly }), className].filter(Boolean).join(' ');
  const Tag = (isLink ? 'a' : 'button') as 'button';
  const attrs = isLink
    ? getButtonLinkAttrs({ href, ...state })
    : { type: (props as ButtonProps).type ?? 'button', ...getButtonAttrs(state) };

  // Enter·Space도 click 이벤트를 만들므로 click만 막으면 키보드도 막힌다. submit 버튼은 preventDefault로 제출도 막는다
  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (isButtonBlocked(state)) {
      event.preventDefault();
      return;
    }
    (onClick as ((event: MouseEvent<HTMLElement>) => void) | undefined)?.(event);
  };

  // 막힌 링크는 href가 없어야 하므로 href는 rest가 아니라 attrs로만 준다
  return (
    <Tag
      {...(rest as ComponentPropsWithRef<'button'>)}
      className={classes}
      {...definedOnly(attrs)}
      onClick={handleClick}
    >
      {hasContent(prefix) && <span className="eds-button__icon">{prefix}</span>}
      {children}
      {hasContent(suffix) && <span className="eds-button__icon">{suffix}</span>}
    </Tag>
  );
}

// 값이 undefined인 속성은 빼고 펼친다. 그대로 펼치면 사용자가 준 aria-busy 같은 속성이 undefined로 덮인다
function definedOnly<T extends Record<string, unknown>>(obj: T) {
  return Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== undefined)) as Partial<T>;
}

// cond && <Icon /> 패턴의 false나 빈 문자열은 "슬롯 없음"으로 본다 (Vue는 슬롯이 있을 때만 래퍼를 그린다)
function hasContent(node: ReactNode) {
  return node != null && node !== false && node !== '';
}
