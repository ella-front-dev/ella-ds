import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { List, ListItem } from './List';

describe('List·ListItem', () => {
  it('ul/li 구조와 divided', () => {
    render(
      <List divided aria-label="목록">
        <ListItem>하나</ListItem>
        <ListItem subtitle="설명" prefix="P" suffix="S">둘</ListItem>
      </List>,
    );
    const list = screen.getByRole('list', { name: '목록' });
    expect(list.className).toBe('eds-list eds-list--divided');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('설명').className).toBe('eds-list-item__subtitle');
    expect(screen.getByText('P').className).toBe('eds-list-item__prefix');
    expect(screen.getByText('S').className).toBe('eds-list-item__suffix');
  });

  it('빈 prefix·suffix·subtitle은 영역을 만들지 않는다', () => {
    const { container } = render(
      <ListItem prefix={false} suffix={null} subtitle="">본문</ListItem>,
    );
    expect(container.querySelector('.eds-list-item__prefix')).toBeNull();
    expect(container.querySelector('.eds-list-item__suffix')).toBeNull();
    expect(container.querySelector('.eds-list-item__subtitle')).toBeNull();
  });

  it('href가 있으면 링크 항목: 링크 안에 내용, active는 aria-current', () => {
    render(<ListItem href="/a" active>이동</ListItem>);
    const link = screen.getByRole('link', { name: '이동' });
    expect(link.getAttribute('href')).toBe('/a');
    expect(link.getAttribute('aria-current')).toBe('true');
    expect(screen.getByRole('listitem').className).toContain('eds-list-item--interactive');
  });

  it('막힌 링크는 href가 없고 aria-disabled이다', () => {
    render(<ListItem href="/a" disabled>이동</ListItem>);
    const link = screen.getByRole('link', { name: '이동' });
    expect(link.getAttribute('href')).toBeNull();
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByRole('listitem').className).not.toContain('interactive');
  });

  it('링크가 아닌 active 항목은 li에 aria-current', () => {
    render(<ListItem active>현재</ListItem>);
    expect(screen.getByRole('listitem').getAttribute('aria-current')).toBe('true');
  });
});
