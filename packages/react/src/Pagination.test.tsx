import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

const labels = () => screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'));

describe('Pagination', () => {
  it('nav 이름, 현재 쪽 aria-current, 이전·다음 버튼', () => {
    render(<Pagination page={5} pageCount={10} />);
    expect(screen.getByRole('navigation', { name: '페이지 이동' })).toBeTruthy();
    expect(labels()).toEqual(['이전 페이지', '1 페이지', '4 페이지', '5 페이지', '6 페이지', '10 페이지', '다음 페이지']);
    expect(screen.getByRole('button', { name: '5 페이지' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('button', { name: '4 페이지' }).getAttribute('aria-current')).toBeNull();
  });

  it('쪽을 누르면 그 쪽으로, 이전·다음은 한 쪽씩', () => {
    const onChange = vi.fn();
    render(<Pagination page={5} pageCount={10} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: '10 페이지' }));
    fireEvent.click(screen.getByRole('button', { name: '이전 페이지' }));
    fireEvent.click(screen.getByRole('button', { name: '다음 페이지' }));
    expect(onChange.mock.calls.map((c) => c[0])).toEqual([10, 4, 6]);
  });

  it('처음·끝에서는 이전·다음이 막힌다', () => {
    const { rerender } = render(<Pagination page={1} pageCount={3} />);
    expect((screen.getByRole('button', { name: '이전 페이지' }) as HTMLButtonElement).disabled).toBe(true);
    rerender(<Pagination page={3} pageCount={3} />);
    expect((screen.getByRole('button', { name: '다음 페이지' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('줄임표는 스크린리더에서 숨긴다', () => {
    const { container } = render(<Pagination page={5} pageCount={10} />);
    const ellipses = container.querySelectorAll('.eds-pagination__ellipsis');
    expect(ellipses).toHaveLength(2);
    ellipses.forEach((el) => expect(el.getAttribute('aria-hidden')).toBe('true'));
  });

  it('쪽이 없으면 아무것도 그리지 않고, 범위 밖 page는 맞춘다', () => {
    const { container, rerender } = render(<Pagination page={1} pageCount={0} />);
    expect(container.firstChild).toBeNull();
    rerender(<Pagination page={99} pageCount={3} />);
    expect(screen.getByRole('button', { name: '3 페이지' }).getAttribute('aria-current')).toBe('page');
  });

  it('이름·라벨을 바꿀 수 있다', () => {
    render(<Pagination page={2} pageCount={3} aria-label="목록" prevLabel="Prev" nextLabel="Next" pageLabel={(p) => `Page ${p}`} />);
    expect(screen.getByRole('navigation', { name: '목록' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Page 2' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Prev' })).toBeTruthy();
  });
});
