import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('기본은 neutral span이다', () => {
    render(<Badge>신규</Badge>);
    const el = screen.getByText('신규');
    expect(el.tagName).toBe('SPAN');
    expect(el.className).toBe('eds-badge eds-badge--neutral');
  });

  it('variant를 클래스로 반영한다', () => {
    render(
      <>
        <Badge variant="info">정보</Badge>
        <Badge variant="success">완료</Badge>
        <Badge variant="danger">오류</Badge>
      </>,
    );
    expect(screen.getByText('정보').className).toContain('eds-badge--info');
    expect(screen.getByText('완료').className).toContain('eds-badge--success');
    expect(screen.getByText('오류').className).toContain('eds-badge--danger');
  });

  it('className과 속성을 그대로 전달한다', () => {
    render(<Badge className="extra" title="설명">라벨</Badge>);
    const el = screen.getByText('라벨');
    expect(el.className).toContain('extra');
    expect(el.getAttribute('title')).toBe('설명');
  });
});
