import { describe, expect, it } from 'vitest';
import { getAppClassName } from './app';

describe('getAppClassName', () => {
  it('eds-app 하나', () => {
    expect(getAppClassName()).toBe('eds-app');
  });
});
