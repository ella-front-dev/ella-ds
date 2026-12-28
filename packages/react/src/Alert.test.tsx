import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Alert } from './Alert';

describe('Alert', () => {
  it('기본은 info div이고 role=status다', () => {
    const { container } = render(<Alert>안내</Alert>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.tagName).toBe('DIV');
    expect(el.className).toBe('eds-alert eds-alert--info');
    expect(el.getAttribute('role')).toBe('status');
  });

  it('variant를 클래스로 반영한다', () => {
    const { container } = render(
      <>
        <Alert variant="info">정보</Alert>
        <Alert variant="success">완료</Alert>
        <Alert variant="danger">오류</Alert>
      </>,
    );
    const [info, success, danger] = Array.from(container.children) as [HTMLElement, HTMLElement, HTMLElement];
    expect(info.className).toBe('eds-alert eds-alert--info');
    expect(success.className).toBe('eds-alert eds-alert--success');
    expect(success.getAttribute('role')).toBe('status');
    expect(danger.className).toBe('eds-alert eds-alert--danger');
  });

  it('danger는 role=alert다', () => {
    render(<Alert variant="danger">실패</Alert>);
    expect(screen.getByRole('alert').textContent).toBe('실패');
  });

  it('role을 지정하면 따르고, none이면 role을 달지 않는다', () => {
    const { container } = render(
      <>
        <Alert role="alert">긴급</Alert>
        <Alert variant="danger" role="status">조용히</Alert>
        <Alert role="none">없음</Alert>
      </>,
    );
    const [a, b, c] = Array.from(container.children) as [HTMLElement, HTMLElement, HTMLElement];
    expect(a.getAttribute('role')).toBe('alert');
    expect(b.getAttribute('role')).toBe('status');
    expect(c.hasAttribute('role')).toBe(false);
  });

  it('title이 있을 때만 제목 p를 그린다', () => {
    const { container, rerender } = render(<Alert title="제목">본문</Alert>);
    const p = container.querySelector('p');
    expect(p?.className).toBe('eds-alert__title');
    expect(p?.textContent).toBe('제목');
    rerender(<Alert>본문</Alert>);
    expect(container.querySelector('.eds-alert__title')).toBeNull();
  });

  it('children을 본문 div에 넣는다', () => {
    const { container } = render(
      <Alert>
        <strong>굵게</strong> 텍스트
      </Alert>,
    );
    const body = container.querySelector('.eds-alert__body');
    expect(body?.tagName).toBe('DIV');
    expect(body?.querySelector('strong')?.textContent).toBe('굵게');
  });

  it('className과 속성을 그대로 전달한다', () => {
    const { container } = render(<Alert className="extra" id="a1" aria-live="polite">내용</Alert>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toBe('eds-alert eds-alert--info extra');
    expect(el.id).toBe('a1');
    expect(el.getAttribute('aria-live')).toBe('polite');
  });
});
