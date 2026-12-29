import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Disclosure } from './Disclosure';

const button = () => screen.getByRole('button');
const panel = (container: HTMLElement) => container.querySelector('.eds-disclosure__panel') as HTMLElement;

describe('Disclosure', () => {
  it('기본은 접혀 있고 패널은 hidden이지만 내용은 렌더된다', () => {
    const { container } = render(<Disclosure title="자세히">본문</Disclosure>);
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(panel(container).hidden).toBe(true);
    expect(panel(container).textContent).toBe('본문');
    expect(container.firstElementChild!.className).toBe('eds-disclosure');
    expect(button().getAttribute('type')).toBe('button');
  });

  it('클릭하면 열리고 다시 클릭하면 닫히며 onOpenChange를 부른다', () => {
    const onOpenChange = vi.fn();
    const { container } = render(<Disclosure title="자세히" onOpenChange={onOpenChange} className="extra">본문</Disclosure>);
    fireEvent.click(button());
    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect(panel(container).hidden).toBe(false);
    expect(container.firstElementChild!.className).toBe('eds-disclosure eds-disclosure--open extra');
    fireEvent.click(button());
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('defaultOpen이면 열린 채로 시작한다', () => {
    const { container } = render(<Disclosure title="자세히" defaultOpen>본문</Disclosure>);
    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect(panel(container).hidden).toBe(false);
  });

  it('제어 모드: prop이 고정이면 상태는 그대로이고 콜백만 호출된다', () => {
    const onOpenChange = vi.fn();
    render(<Disclosure title="자세히" open={false} onOpenChange={onOpenChange}>본문</Disclosure>);
    fireEvent.click(button());
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('제어 모드: 부모가 open을 바꾸면 화면이 따라간다', () => {
    const { rerender } = render(<Disclosure title="자세히" open={false}>본문</Disclosure>);
    expect(button().getAttribute('aria-expanded')).toBe('false');
    rerender(<Disclosure title="자세히" open>본문</Disclosure>);
    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('본문').closest('.eds-disclosure__panel')!.hasAttribute('hidden')).toBe(false);
  });

  it('headingLevel: 기본 h3, 2·6, 범위 밖은 h3', () => {
    const tag = (ui: ReactElement) => render(ui).container.querySelector('.eds-disclosure__heading')!.tagName;
    expect(tag(<Disclosure title="a">x</Disclosure>)).toBe('H3');
    expect(tag(<Disclosure title="a" headingLevel={2}>x</Disclosure>)).toBe('H2');
    expect(tag(<Disclosure title="a" headingLevel={6}>x</Disclosure>)).toBe('H6');
    expect(tag(<Disclosure title="a" headingLevel={9 as 2}>x</Disclosure>)).toBe('H3');
  });

  it('id prop으로 패널 id와 aria-controls를 정한다', () => {
    const { container } = render(<Disclosure title="자세히" id="faq">본문</Disclosure>);
    expect(panel(container).id).toBe('faq-panel');
    expect(button().getAttribute('aria-controls')).toBe('faq-panel');
  });
});
