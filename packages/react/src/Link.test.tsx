import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Link } from './Link';
import { linkClassName } from './linkClassName';

describe('Link', () => {
  it('기본은 a 태그와 default·hover 밑줄 클래스', () => {
    render(<Link href="/a">이동</Link>);
    const el = screen.getByRole('link', { name: '이동' });
    expect(el.getAttribute('href')).toBe('/a');
    expect(el.className).toBe('eds-link eds-link--default eds-link--underline-hover');
    expect(el.hasAttribute('target')).toBe(false);
  });

  it('외부 링크는 새 탭·rel과 숨긴 안내 문구', () => {
    render(<Link href="https://example.com" external tone="accent">GitHub</Link>);
    const el = screen.getByRole('link', { name: 'GitHub (새 탭에서 열림)' });
    expect(el.getAttribute('target')).toBe('_blank');
    expect(el.getAttribute('rel')).toBe('noopener noreferrer');
    expect(el.className).toContain('eds-link--accent');
  });

  it('externalHint로 안내 문구를 바꾼다', () => {
    render(<Link href="https://example.com" external externalHint="(opens in new tab)">GitHub</Link>);
    expect(screen.getByRole('link', { name: 'GitHub (opens in new tab)' })).toBeTruthy();
  });

  it('current는 aria-current=page와 current 클래스', () => {
    render(<Link href="/" current tone="muted">홈</Link>);
    const el = screen.getByRole('link', { name: '홈' });
    expect(el.getAttribute('aria-current')).toBe('page');
    expect(el.className).toContain('eds-link--current');
  });

  it('사용자 속성·className이 우선하거나 더해진다', () => {
    render(<Link href="/a" rel="me" className="x">나</Link>);
    const el = screen.getByRole('link', { name: '나' });
    expect(el.getAttribute('rel')).toBe('me');
    expect(el.className.endsWith(' x')).toBe(true);
  });
});

describe('linkClassName', () => {
  it('Link와 같은 클래스 규칙', () => {
    expect(linkClassName({ tone: 'muted', current: true })).toBe('eds-link eds-link--muted eds-link--underline-hover eds-link--current');
  });
});
