import { describe, expect, it } from 'vitest';
import { getSpinnerAttrs, getSpinnerClassName } from './spinner';

describe('Spinner 규칙', () => {
  it('크기를 클래스로 바꾼다 (기본 md)', () => {
    expect(getSpinnerClassName()).toBe('eds-spinner eds-spinner--md');
    expect(getSpinnerClassName({ size: 'sm' })).toBe('eds-spinner eds-spinner--sm');
  });
  it('status 역할과 이름을 준다', () => {
    expect(getSpinnerAttrs()).toEqual({ role: 'status', 'aria-label': '로딩 중' });
    expect(getSpinnerAttrs({ label: '저장 중' })['aria-label']).toBe('저장 중');
  });
});
