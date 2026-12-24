import { describe, expect, it } from 'vitest';
import { DATE_INPUT_CLASS_NAME } from './date-input';

describe('DATE_INPUT_CLASS_NAME', () => {
  it('eds-date-input', () => {
    expect(DATE_INPUT_CLASS_NAME).toBe('eds-date-input');
  });
});
