import { describe, expect, it } from 'vitest';
import { getTextareaClassName } from './textarea';

describe('getTextareaClassName', () => {
  it('Input 클래스에 eds-textarea를 더한다', () => {
    expect(getTextareaClassName()).toBe('eds-input eds-input--md eds-textarea');
    expect(getTextareaClassName({ size: 'sm' })).toBe('eds-input eds-input--sm eds-textarea');
  });
});
