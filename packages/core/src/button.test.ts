import { describe, expect, it } from 'vitest';
import { getButtonAttrs, getButtonClassName, getButtonLinkAttrs, hasAccessibleName, isButtonBlocked } from './button';

describe('getButtonClassName', () => {
  it('기본값은 primary·md', () => {
    expect(getButtonClassName()).toBe('eds-button eds-button--primary eds-button--md');
  });
  it('variant·size·fullWidth를 클래스로 바꾼다', () => {
    expect(getButtonClassName({ variant: 'danger', size: 'lg', fullWidth: true })).toBe(
      'eds-button eds-button--danger eds-button--lg eds-button--full',
    );
  });
});

describe('getButtonClassName iconOnly', () => {
  it('iconOnly는 size 뒤에 eds-button--icon을 붙인다', () => {
    expect(getButtonClassName({ iconOnly: true, size: 'sm' })).toBe(
      'eds-button eds-button--primary eds-button--sm eds-button--icon',
    );
  });
});

describe('getButtonLinkAttrs', () => {
  it('평소에는 href만 남긴다', () => {
    expect(getButtonLinkAttrs({ href: '/a' })).toEqual({
      href: '/a',
      role: undefined,
      tabindex: undefined,
      'aria-disabled': undefined,
      'aria-busy': undefined,
    });
  });
  it('disabled면 href를 빼고 role=link·aria-disabled를 단다', () => {
    expect(getButtonLinkAttrs({ href: '/a', disabled: true })).toEqual({
      href: undefined,
      role: 'link',
      tabindex: undefined,
      'aria-disabled': 'true',
      'aria-busy': undefined,
    });
  });
  it('loading이면 href를 빼고 aria-busy·tabindex=0을 단다 (포커스 유지, aria-disabled는 아님)', () => {
    expect(getButtonLinkAttrs({ href: '/a', loading: true })).toEqual({
      href: undefined,
      role: 'link',
      tabindex: 0,
      'aria-disabled': undefined,
      'aria-busy': 'true',
    });
  });
});

describe('getButtonAttrs', () => {
  it('아무 상태도 없으면 속성을 만들지 않는다', () => {
    expect(getButtonAttrs()).toEqual({ disabled: undefined, 'aria-busy': undefined });
  });
  it('loading은 disabled가 아니라 aria-busy', () => {
    expect(getButtonAttrs({ loading: true })).toEqual({ disabled: undefined, 'aria-busy': 'true' });
  });
  it('loading과 disabled가 함께면 둘 다 표시한다', () => {
    expect(getButtonAttrs({ loading: true, disabled: true })).toEqual({ disabled: true, 'aria-busy': 'true' });
  });
  it('disabled는 disabled 속성', () => {
    expect(getButtonAttrs({ disabled: true }).disabled).toBe(true);
  });
});

describe('isButtonBlocked', () => {
  it('loading이나 disabled면 막는다', () => {
    expect(isButtonBlocked({ loading: true })).toBe(true);
    expect(isButtonBlocked({ disabled: true })).toBe(true);
    expect(isButtonBlocked()).toBe(false);
  });
});

describe('hasAccessibleName', () => {
  it('aria-label 또는 aria-labelledby가 있으면 true', () => {
    expect(hasAccessibleName({ 'aria-label': '닫기' })).toBe(true);
    expect(hasAccessibleName({ 'aria-labelledby': 'title' })).toBe(true);
  });
  it('없거나 빈 문자열·공백·문자열이 아니면 false', () => {
    expect(hasAccessibleName()).toBe(false);
    expect(hasAccessibleName({})).toBe(false);
    expect(hasAccessibleName({ 'aria-label': '' })).toBe(false);
    expect(hasAccessibleName({ 'aria-label': '   ' })).toBe(false);
    expect(hasAccessibleName({ 'aria-label': undefined })).toBe(false);
    expect(hasAccessibleName({ 'aria-label': 1 })).toBe(false);
  });
});
