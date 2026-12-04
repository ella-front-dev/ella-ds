import { describe, expect, it } from 'vitest';
import { checkboxClassNames } from './checkbox';

describe('checkboxClassNames', () => {
  it('eds- 접두사 클래스를 돌려준다', () => {
    expect(Object.values(checkboxClassNames).every((c) => c.startsWith('eds-checkbox'))).toBe(true);
  });
});
