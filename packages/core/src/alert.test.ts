import { describe, expect, it } from 'vitest';
import { getAlertAttrs, getAlertClassName } from './alert';

describe('getAlertClassName', () => {
  it('기본값은 info', () => {
    expect(getAlertClassName()).toBe('eds-alert eds-alert--info');
  });
  it('variant를 클래스로 바꾼다', () => {
    expect(getAlertClassName({ variant: 'success' })).toBe('eds-alert eds-alert--success');
    expect(getAlertClassName({ variant: 'danger' })).toBe('eds-alert eds-alert--danger');
  });
});

describe('getAlertAttrs', () => {
  it('danger는 alert, 나머지는 status가 기본이다', () => {
    expect(getAlertAttrs()).toEqual({ role: 'status' });
    expect(getAlertAttrs({ variant: 'success' })).toEqual({ role: 'status' });
    expect(getAlertAttrs({ variant: 'danger' })).toEqual({ role: 'alert' });
  });
  it('role을 직접 지정하면 그 값을 쓴다', () => {
    expect(getAlertAttrs({ variant: 'danger', role: 'status' })).toEqual({ role: 'status' });
    expect(getAlertAttrs({ variant: 'info', role: 'alert' })).toEqual({ role: 'alert' });
  });
  it('none이면 role을 달지 않는다', () => {
    expect(getAlertAttrs({ variant: 'danger', role: 'none' })).toEqual({});
  });
});
