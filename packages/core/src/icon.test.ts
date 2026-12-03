import { describe, expect, it } from 'vitest';
import { getIconAttrs, getIconClassName } from './icon';

describe('Icon 규칙', () => {
  it('크기를 클래스로 바꾼다 (기본 md)', () => {
    expect(getIconClassName()).toBe('eds-icon eds-icon--md');
    expect(getIconClassName({ size: 'lg' })).toBe('eds-icon eds-icon--lg');
  });
  it('label이 없으면 장식(aria-hidden), 있으면 이미지로 읽힌다', () => {
    expect(getIconAttrs()).toEqual({ role: undefined, 'aria-label': undefined, 'aria-hidden': 'true' });
    expect(getIconAttrs({ label: '닫기' })).toEqual({ role: 'img', 'aria-label': '닫기', 'aria-hidden': undefined });
  });
});
