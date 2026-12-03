import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('기본: status 역할, "로딩 중" 이름, md', () => {
    render(<Spinner />);
    const el = screen.getByRole('status', { name: '로딩 중' });
    expect(el.className).toBe('eds-spinner eds-spinner--md');
  });

  it('label·size·className', () => {
    render(<Spinner label="저장 중" size="sm" className="mine" />);
    const el = screen.getByRole('status', { name: '저장 중' });
    expect(el.className).toContain('eds-spinner--sm');
    expect(el.className).toContain('mine');
  });
});
