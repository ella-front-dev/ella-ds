import type { ComponentPropsWithRef } from 'react';
import { getIconAttrs, getIconClassName } from '@ella-ds/core';
import type { ControlSize } from './types';

export interface IconProps extends ComponentPropsWithRef<'span'> {
  size?: ControlSize;
  // 주면 의미 있는 이미지로 읽힌다. 없으면 장식이라 스크린리더에서 숨긴다
  label?: string;
}

// 안에 <svg>를 넣어 쓴다 (아이콘 세트는 DS가 정하지 않는다). 색은 글자색(currentColor)을 따른다
export function Icon({ size, label, className, children, ...rest }: IconProps) {
  const classes = [getIconClassName({ size }), className].filter(Boolean).join(' ');
  // 값이 undefined인 속성은 React가 그리지 않는다
  return (
    <span {...getIconAttrs({ label })} {...rest} className={classes}>
      {children}
    </span>
  );
}
