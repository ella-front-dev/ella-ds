import type { SkeletonVariant } from './types';

export interface SkeletonOptions {
  variant?: SkeletonVariant;
  // false면 반짝임 없이 정지한 상태로 그린다
  animated?: boolean;
}

export function getSkeletonClassName({ variant = 'text', animated = true }: SkeletonOptions = {}): string {
  return ['eds-skeleton', `eds-skeleton--${variant}`, !animated && 'eds-skeleton--static'].filter(Boolean).join(' ');
}

export interface SkeletonSize {
  // 숫자는 px, 문자열은 CSS 길이 그대로 쓴다
  width?: number | string;
  height?: number | string;
}

const toLength = (value: number | string) => (typeof value === 'number' ? `${value}px` : value);

// 크기를 안 주면 undefined를 돌려줘서 style 속성을 아예 그리지 않는다 (기본 크기는 CSS가 variant별로 정한다)
export function getSkeletonStyle({ width, height }: SkeletonSize = {}): { width?: string; height?: string } | undefined {
  const style: { width?: string; height?: string } = {};
  if (width !== undefined) style.width = toLength(width);
  if (height !== undefined) style.height = toLength(height);
  return Object.keys(style).length > 0 ? style : undefined;
}
