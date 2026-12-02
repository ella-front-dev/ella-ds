import type { ComponentPropsWithRef } from 'react';
import { getSkeletonClassName, getSkeletonStyle } from '@ella-ds/core';
import type { SkeletonVariant } from './types';

export interface SkeletonProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  variant?: SkeletonVariant;
  animated?: boolean;
  width?: number | string;
  height?: number | string;
}

// 장식 요소라 스크린리더에서 숨긴다. "로딩 중"은 감싸는 영역에 앱이 aria-busy로 알린다
export function Skeleton({ variant, animated, width, height, className, style, ...rest }: SkeletonProps) {
  const classes = [getSkeletonClassName({ variant, animated }), className].filter(Boolean).join(' ');
  const size = getSkeletonStyle({ width, height });
  return <span aria-hidden="true" {...rest} className={classes} style={size || style ? { ...size, ...style } : undefined} />;
}
