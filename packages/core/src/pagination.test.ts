import { describe, expect, it } from 'vitest';
import { clampPage, getPageLabel, getPaginationItems } from './pagination';

// 보기 쉽게 문자열로 바꾼다: 숫자는 쪽, … 는 줄임표, 현재 쪽은 [ ]
const show = (opts: Parameters<typeof getPaginationItems>[0]) =>
  getPaginationItems(opts)
    .map((i) => (i.type === 'ellipsis' ? '…' : i.current ? `[${i.page}]` : String(i.page)))
    .join(' ');

describe('getPaginationItems', () => {
  it('쪽이 적으면 전부 보여 준다', () => {
    expect(show({ page: 1, pageCount: 1 })).toBe('[1]');
    expect(show({ page: 2, pageCount: 5 })).toBe('1 [2] 3 4 5');
  });
  it('양 끝은 줄임표 하나, 가운데는 둘', () => {
    expect(show({ page: 1, pageCount: 10 })).toBe('[1] 2 … 10');
    expect(show({ page: 5, pageCount: 10 })).toBe('1 … 4 [5] 6 … 10');
    expect(show({ page: 10, pageCount: 10 })).toBe('1 … 9 [10]');
  });
  it('사이가 한 쪽뿐이면 줄임표 대신 그 쪽을 보여 준다', () => {
    expect(show({ page: 4, pageCount: 10 })).toBe('1 2 3 [4] 5 … 10');
    expect(show({ page: 3, pageCount: 10 })).toBe('1 2 [3] 4 … 10');
    expect(show({ page: 7, pageCount: 10 })).toBe('1 … 6 [7] 8 9 10');
  });
  it('siblingCount를 바꿀 수 있다', () => {
    expect(show({ page: 10, pageCount: 20, siblingCount: 2 })).toBe('1 … 8 9 [10] 11 12 … 20');
    expect(show({ page: 10, pageCount: 20, siblingCount: 0 })).toBe('1 … [10] … 20');
  });
  it('범위 밖 쪽은 가장 가까운 쪽으로 맞추고, 쪽이 없으면 비어 있다', () => {
    expect(show({ page: 99, pageCount: 3 })).toBe('1 2 [3]');
    expect(show({ page: -5, pageCount: 3 })).toBe('[1] 2 3');
    expect(getPaginationItems({ page: 1, pageCount: 0 })).toEqual([]);
  });
  it('줄임표 key는 앞뒤를 구분한다', () => {
    const keys = getPaginationItems({ page: 10, pageCount: 20 }).flatMap((i) => (i.type === 'ellipsis' ? [i.key] : []));
    expect(keys).toEqual(['start', 'end']);
  });
});

describe('clampPage·getPageLabel', () => {
  it('값을 범위 안으로 맞춘다', () => {
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(9, 5)).toBe(5);
    expect(clampPage(2.7, 5)).toBe(2);
    expect(clampPage(Number.NaN, 5)).toBe(1);
  });
  it('쪽 이름', () => {
    expect(getPageLabel(3)).toBe('3 페이지');
  });
});
