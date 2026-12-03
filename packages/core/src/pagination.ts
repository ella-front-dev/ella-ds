export type PaginationItem =
  | { type: 'page'; page: number; current: boolean }
  // key는 목록에서 두 줄임표를 구분하기 위한 값이다
  | { type: 'ellipsis'; key: 'start' | 'end' };

export interface PaginationOptions {
  page: number;
  pageCount: number;
  // 현재 쪽 양옆에 보여 줄 쪽 수
  siblingCount?: number;
}

// 범위 밖이거나 소수인 값은 가장 가까운 유효한 쪽으로 맞춘다
export function clampPage(page: number, pageCount: number): number {
  if (!Number.isFinite(page)) return 1;
  return Math.min(Math.max(Math.trunc(page), 1), Math.max(pageCount, 1));
}

// 첫·끝 쪽과 현재 쪽 주변을 보여 준다. 사이가 한 쪽뿐이면 줄임표 대신 그 쪽을 보여 준다
// 예) 10쪽 중 5쪽: 1 … 4 5 6 … 10, 3쪽: 1 2 3 4 … 10
export function getPaginationItems({ page, pageCount, siblingCount = 1 }: PaginationOptions): PaginationItem[] {
  const count = Math.max(Math.trunc(pageCount), 0);
  if (count === 0) return [];
  const current = clampPage(page, count);
  const sibling = Math.max(Math.trunc(siblingCount), 0);

  const shown = new Set<number>([1, count]);
  for (let p = current - sibling; p <= current + sibling; p += 1) {
    if (p >= 1 && p <= count) shown.add(p);
  }
  const pages = [...shown].sort((a, b) => a - b);

  const items: PaginationItem[] = [];
  pages.forEach((p, index) => {
    const prev = pages[index - 1];
    if (prev !== undefined) {
      if (p - prev === 2) items.push({ type: 'page', page: prev + 1, current: prev + 1 === current });
      else if (p - prev > 2) items.push({ type: 'ellipsis', key: index === 1 ? 'start' : 'end' });
    }
    items.push({ type: 'page', page: p, current: p === current });
  });
  return items;
}

export function getPageLabel(page: number): string {
  return `${page} 페이지`;
}
