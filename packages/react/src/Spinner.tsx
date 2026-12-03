import type { ComponentPropsWithRef } from 'react';
import { getSpinnerAttrs, getSpinnerClassName } from '@ella-ds/core';
import type { ControlSize } from './types';

export interface SpinnerProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  size?: ControlSize;
  // 스크린리더가 읽는 이름 (기본 "로딩 중")
  label?: string;
}

export function Spinner({ size, label, className, ...rest }: SpinnerProps) {
  const classes = [getSpinnerClassName({ size }), className].filter(Boolean).join(' ');
  return <span {...getSpinnerAttrs({ label })} {...rest} className={classes} />;
}
