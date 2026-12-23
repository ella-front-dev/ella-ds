import { describe, expect, it } from 'vitest';
import { DATE_INPUT_CLASS_NAME, getDateInputClassName } from './date-input';

describe('getDateInputClassName', () => {
  it('Input 클래스에 eds-date-input을 더한다', () => {
    expect(DATE_INPUT_CLASS_NAME).toBe('eds-date-input');
    expect(getDateInputClassName()).toBe('eds-input eds-input--md eds-date-input');
    expect(getDateInputClassName({ size: 'sm' })).toBe('eds-input eds-input--sm eds-date-input');
  });
});
