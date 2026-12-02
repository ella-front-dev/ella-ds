import { describe, expect, it } from 'vitest';
import { getSkeletonClassName, getSkeletonStyle } from './skeleton';

describe('getSkeletonClassName', () => {
  it('기본값은 text이고 움직인다', () => {
    expect(getSkeletonClassName()).toBe('eds-skeleton eds-skeleton--text');
  });
  it('variant를 클래스로 바꾼다', () => {
    expect(getSkeletonClassName({ variant: 'rect' })).toBe('eds-skeleton eds-skeleton--rect');
    expect(getSkeletonClassName({ variant: 'circle' })).toBe('eds-skeleton eds-skeleton--circle');
  });
  it('animated가 false면 static 클래스를 붙인다', () => {
    expect(getSkeletonClassName({ animated: false })).toBe('eds-skeleton eds-skeleton--text eds-skeleton--static');
  });
});

describe('getSkeletonStyle', () => {
  it('크기를 안 주면 undefined', () => {
    expect(getSkeletonStyle()).toBeUndefined();
    expect(getSkeletonStyle({})).toBeUndefined();
  });
  it('숫자는 px로, 문자열은 그대로 바꾼다', () => {
    expect(getSkeletonStyle({ width: 120, height: '2rem' })).toEqual({ width: '120px', height: '2rem' });
  });
  it('0도 값으로 취급한다', () => {
    expect(getSkeletonStyle({ width: 0 })).toEqual({ width: '0px' });
  });
  it('하나만 주면 그것만 돌려준다', () => {
    expect(getSkeletonStyle({ height: 40 })).toEqual({ height: '40px' });
  });
});
