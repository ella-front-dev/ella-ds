import { describe, expect, it } from 'vitest';
import { getBadgeClassName } from './badge';

describe('getBadgeClassName', () => {
  it('기본값은 neutral', () => {
    expect(getBadgeClassName()).toBe('eds-badge eds-badge--neutral');
  });
  it('variant를 클래스로 바꾼다', () => {
    expect(getBadgeClassName({ variant: 'info' })).toBe('eds-badge eds-badge--info');
    expect(getBadgeClassName({ variant: 'success' })).toBe('eds-badge eds-badge--success');
    expect(getBadgeClassName({ variant: 'danger' })).toBe('eds-badge eds-badge--danger');
    expect(getBadgeClassName({ variant: 'accent' })).toBe('eds-badge eds-badge--accent');
  });
});
