import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from './Icon';

const svg = <svg data-testid="svg" viewBox="0 0 24 24" />;

describe('Icon', () => {
  it('기본은 장식: aria-hidden, md', () => {
    render(<Icon>{svg}</Icon>);
    const el = screen.getByTestId('svg').parentElement!;
    expect(el.className).toBe('eds-icon eds-icon--md');
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.getAttribute('role')).toBeNull();
  });

  it('label을 주면 이미지로 읽힌다', () => {
    render(<Icon label="닫기" size="lg">{svg}</Icon>);
    const el = screen.getByRole('img', { name: '닫기' });
    expect(el.className).toContain('eds-icon--lg');
    expect(el.getAttribute('aria-hidden')).toBeNull();
  });

  it('className을 합친다', () => {
    render(<Icon className="mine">{svg}</Icon>);
    expect(screen.getByTestId('svg').parentElement!.className).toContain('mine');
  });
});
