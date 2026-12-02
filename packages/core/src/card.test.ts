import { describe, expect, it } from 'vitest';
import { getCardClassName } from './card';

describe('getCardClassName', () => {
  it('기본값은 그림자 sm, 구분선 없음', () => {
    expect(getCardClassName()).toBe('eds-card eds-card--shadow-sm');
  });
  it('shadow로 그림자를 바꾸거나 없앤다', () => {
    expect(getCardClassName({ shadow: 'md' })).toBe('eds-card eds-card--shadow-md');
    expect(getCardClassName({ shadow: 'none' })).toBe('eds-card eds-card--shadow-none');
  });
  it('divided는 마지막에 클래스를 붙인다', () => {
    expect(getCardClassName({ shadow: 'none', divided: true })).toBe('eds-card eds-card--shadow-none eds-card--divided');
  });
});
