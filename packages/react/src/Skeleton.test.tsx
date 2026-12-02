import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { Skeleton } from './Skeleton';

const root = (ui: ReactElement) => render(ui).container.firstElementChild as HTMLElement;

describe('Skeleton', () => {
  it('기본은 text이고 움직이며 스크린리더에서 숨긴다', () => {
    const el = root(<Skeleton />);
    expect(el.tagName).toBe('SPAN');
    expect(el.className).toBe('eds-skeleton eds-skeleton--text');
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.hasAttribute('style')).toBe(false);
  });

  it('variant를 클래스로 반영한다', () => {
    expect(root(<Skeleton variant="rect" />).className).toContain('eds-skeleton--rect');
    expect(root(<Skeleton variant="circle" />).className).toContain('eds-skeleton--circle');
  });

  it('animated를 false로 주면 static 클래스를 붙인다', () => {
    expect(root(<Skeleton animated={false} />).className).toContain('eds-skeleton--static');
    expect(root(<Skeleton animated />).className).not.toContain('eds-skeleton--static');
  });

  it('width·height를 style로 반영한다 (숫자는 px)', () => {
    const el = root(<Skeleton width={120} height="2rem" />);
    expect(el.style.width).toBe('120px');
    expect(el.style.height).toBe('2rem');
  });

  it('className과 style을 그대로 전달하고, 직접 준 style이 크기보다 우선한다', () => {
    const el = root(<Skeleton className="extra" width={10} style={{ width: 50, margin: 4 }} />);
    expect(el.className).toContain('extra');
    expect(el.style.margin).toBe('4px');
    expect(el.style.width).toBe('50px');
  });
});
