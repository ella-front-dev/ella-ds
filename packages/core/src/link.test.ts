import { describe, expect, it } from 'vitest';
import { getLinkAttrs, getLinkClassName } from './link';

describe('getLinkClassName', () => {
  it('기본값은 default 색, hover 밑줄', () => {
    expect(getLinkClassName()).toBe('eds-link eds-link--default eds-link--underline-hover');
  });
  it('tone·underline·current를 클래스로 바꾼다', () => {
    expect(getLinkClassName({ tone: 'accent', underline: 'always' })).toBe('eds-link eds-link--accent eds-link--underline-always');
    expect(getLinkClassName({ tone: 'muted', underline: 'none', current: true })).toBe(
      'eds-link eds-link--muted eds-link--underline-none eds-link--current',
    );
  });
});

describe('getLinkAttrs', () => {
  it('기본은 속성을 추가하지 않는다', () => {
    expect(getLinkAttrs()).toEqual({ target: undefined, rel: undefined, 'aria-current': undefined });
  });
  it('외부 링크는 새 탭과 rel', () => {
    expect(getLinkAttrs({ external: true })).toMatchObject({ target: '_blank', rel: 'noopener noreferrer' });
  });
  it('현재 페이지는 aria-current=page', () => {
    expect(getLinkAttrs({ current: true })['aria-current']).toBe('page');
  });
});
