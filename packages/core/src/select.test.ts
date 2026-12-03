import { describe, expect, it } from 'vitest';
import { getSelectClassName } from './select';

describe('getSelectClassName', () => {
  it('Input 클래스에 eds-select를 더한다', () => {
    expect(getSelectClassName()).toBe('eds-input eds-input--md eds-select');
    expect(getSelectClassName({ size: 'lg' })).toBe('eds-input eds-input--lg eds-select');
  });
});
