import type { ComponentPropsWithRef } from 'react';
import { clampPage, getPageLabel, getPaginationItems } from '@ella-ds/core';
import { Button } from './Button';
import type { ControlSize } from './types';

export interface PaginationProps extends Omit<ComponentPropsWithRef<'nav'>, 'onChange'> {
  // 현재 쪽 (1부터)
  page: number;
  pageCount: number;
  onChange?: (page: number) => void;
  siblingCount?: number;
  size?: ControlSize;
  prevLabel?: string;
  nextLabel?: string;
  pageLabel?: (page: number) => string;
}

const chevron = (d: string) => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export function Pagination({
  page,
  pageCount,
  onChange,
  siblingCount,
  size = 'md',
  prevLabel = '이전 페이지',
  nextLabel = '다음 페이지',
  pageLabel = getPageLabel,
  'aria-label': ariaLabel = '페이지 이동',
  ...rest
}: PaginationProps) {
  if (pageCount < 1) return null;
  const current = clampPage(page, pageCount);
  const items = getPaginationItems({ page: current, pageCount, siblingCount });

  return (
    <nav {...rest} aria-label={ariaLabel}>
      <ul className="eds-pagination">
        <li>
          <Button variant="ghost" size={size} iconOnly aria-label={prevLabel} disabled={current <= 1} onClick={() => onChange?.(current - 1)}>
            {chevron('M15 18l-6-6 6-6')}
          </Button>
        </li>
        {items.map((item) =>
          item.type === 'ellipsis' ? (
            <li key={item.key} className="eds-pagination__ellipsis" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item.page}>
              <Button
                variant={item.current ? 'primary' : 'ghost'}
                size={size}
                aria-label={pageLabel(item.page)}
                aria-current={item.current ? 'page' : undefined}
                onClick={() => onChange?.(item.page)}
              >
                {item.page}
              </Button>
            </li>
          ),
        )}
        <li>
          <Button variant="ghost" size={size} iconOnly aria-label={nextLabel} disabled={current >= pageCount} onClick={() => onChange?.(current + 1)}>
            {chevron('M9 18l6-6-6-6')}
          </Button>
        </li>
      </ul>
    </nav>
  );
}
