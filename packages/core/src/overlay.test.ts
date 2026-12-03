import { describe, expect, it } from 'vitest';
import { FOCUSABLE_SELECTOR, getDialogA11y, getDialogClassName, getNextFocusIndex, getOverlayClassName, isDismissKey } from './overlay';

describe('Overlay·Dialog 규칙', () => {
  it('overlay 클래스: scrim을 끌 수 있다', () => {
    expect(getOverlayClassName()).toBe('eds-overlay');
    expect(getOverlayClassName({ scrim: false })).toBe('eds-overlay eds-overlay--clear');
  });
  it('Esc만 닫는 키', () => {
    expect(isDismissKey('Escape')).toBe(true);
    expect(isDismissKey('Enter')).toBe(false);
  });
  it('포커스 가두기: 끝에서 처음으로, 처음에서 끝으로, 밖에서는 처음·끝으로', () => {
    expect(getNextFocusIndex({ count: 3, current: 2, shift: false })).toBe(0);
    expect(getNextFocusIndex({ count: 3, current: 0, shift: true })).toBe(2);
    expect(getNextFocusIndex({ count: 3, current: 1, shift: false })).toBe(2);
    expect(getNextFocusIndex({ count: 3, current: -1, shift: false })).toBe(0);
    expect(getNextFocusIndex({ count: 3, current: -1, shift: true })).toBe(2);
    expect(getNextFocusIndex({ count: 0, current: -1, shift: false })).toBe(-1);
  });
  it('포커스 대상 선택자는 막힌 요소와 tabindex=-1을 뺀다', () => {
    expect(FOCUSABLE_SELECTOR).toContain('button:not([disabled])');
    expect(FOCUSABLE_SELECTOR).toContain('[tabindex]:not([tabindex="-1"])');
  });
  it('dialog 클래스와 a11y 속성', () => {
    expect(getDialogClassName()).toBe('eds-dialog eds-dialog--md');
    expect(getDialogClassName({ size: 'lg' })).toBe('eds-dialog eds-dialog--lg');
    expect(getDialogA11y({ titleId: 't' })).toEqual({ role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 't', 'aria-describedby': undefined });
    expect(getDialogA11y({ titleId: 't', descriptionId: 'd' })['aria-describedby']).toBe('d');
  });
});
