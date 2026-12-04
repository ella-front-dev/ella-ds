import { describe, expect, it } from 'vitest';
import { getCounterText, getInputA11y, getInputClassName, getInputLabelClassName } from './input';

describe('getCounterText', () => {
  it('최대 글자 수가 있으면 n/max, 없으면 n', () => {
    expect(getCounterText(3, 100)).toBe('3/100');
    expect(getCounterText(0, 100)).toBe('0/100');
    expect(getCounterText(7)).toBe('7');
  });
});

describe('getInputLabelClassName', () => {
  it('기본은 보이는 라벨, hidden이면 시각적으로만 숨긴다', () => {
    expect(getInputLabelClassName()).toBe('eds-input-label');
    expect(getInputLabelClassName({ hidden: true })).toBe('eds-input-label eds-input-label--hidden');
  });
});

describe('getInputClassName', () => {
  it('기본 md, size 지정', () => {
    expect(getInputClassName()).toBe('eds-input eds-input--md');
    expect(getInputClassName({ size: 'sm' })).toBe('eds-input eds-input--sm');
  });
});

describe('getInputA11y', () => {
  it('도움말도 에러도 없으면 aria 속성이 없다', () => {
    const { input, showHelp, showError } = getInputA11y({ id: 'a' });
    expect(input).toEqual({ id: 'a', 'aria-invalid': undefined, 'aria-describedby': undefined });
    expect(showHelp || showError).toBe(false);
  });
  it('도움말만 있으면 help id를 연결한다', () => {
    const r = getInputA11y({ id: 'a', helperText: '도움말' });
    expect(r.input['aria-describedby']).toBe('a-help');
    expect(r.input['aria-invalid']).toBeUndefined();
    expect(r.showHelp).toBe(true);
  });
  it('에러가 있으면 도움말을 대체한다', () => {
    const r = getInputA11y({ id: 'a', helperText: '도움말', errorMessage: '오류' });
    expect(r.input['aria-describedby']).toBe('a-error');
    expect(r.input['aria-invalid']).toBe('true');
    expect(r.showHelp).toBe(false);
    expect(r.showError).toBe(true);
  });
  it('빈 문자열은 없는 것으로 본다', () => {
    const r = getInputA11y({ id: 'a', helperText: '', errorMessage: '' });
    expect(r.input['aria-describedby']).toBeUndefined();
    expect(r.showError || r.showHelp).toBe(false);
  });
});
