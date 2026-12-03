import axe from 'axe-core';
import type { AxeResults } from 'axe-core';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from './Dialog';

describe('Dialog', () => {
  it('닫혀 있으면 아무것도 그리지 않는다', () => {
    render(<Dialog open={false} title="제목">내용</Dialog>);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('열리면 dialog 역할·aria-modal·이름(제목)·설명을 가진다', () => {
    render(
      <Dialog open title="삭제할까요?" description="되돌릴 수 없습니다" footer={<button>확인</button>}>
        본문
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog', { name: '삭제할까요?' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-describedby')).toBe(screen.getByText('되돌릴 수 없습니다').id);
    expect(dialog.className).toBe('eds-dialog eds-dialog--md');
    // document.body 끝에 그려진다
    expect(dialog.closest('.eds-overlay')?.parentElement).toBe(document.body);
  });

  it('Esc와 scrim 클릭으로 닫기를 요청한다. persistent면 무시한다', () => {
    const onClose = vi.fn();
    const { rerender } = render(<Dialog open title="t" onClose={onClose}>x</Dialog>);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(document.querySelector('.eds-overlay__scrim')!);
    expect(onClose).toHaveBeenCalledTimes(2);

    rerender(<Dialog open title="t" persistent onClose={onClose}>x</Dialog>);
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(document.querySelector('.eds-overlay__scrim')!);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('열면 첫 포커스 요소로 이동하고, 닫으면 열기 전 요소로 돌아간다', () => {
    function Host() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>열기</button>
          <Dialog open={open} title="t" onClose={() => setOpen(false)} footer={<button onClick={() => setOpen(false)}>닫기</button>}>
            <input aria-label="이름" />
          </Dialog>
        </>
      );
    }
    render(<Host />);
    const trigger = screen.getByText('열기');
    trigger.focus();
    fireEvent.click(trigger);
    expect(document.activeElement).toBe(screen.getByLabelText('이름'));
    fireEvent.click(screen.getByText('닫기'));
    expect(document.activeElement).toBe(trigger);
  });

  it('Tab은 대화상자 안에서만 돈다', () => {
    render(
      <Dialog open title="t" footer={<button>끝</button>}>
        <button>처음</button>
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog');
    const first = screen.getByText('처음');
    const last = screen.getByText('끝');
    last.focus();
    fireEvent.keyDown(dialog, { key: 'Tab' });
    expect(document.activeElement).toBe(first);
    first.focus();
    fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it('포커스할 요소가 없으면 대화상자 자체가 포커스를 받는다', () => {
    render(<Dialog open title="t">텍스트만</Dialog>);
    expect(document.activeElement).toBe(screen.getByRole('dialog'));
  });

  it('열려 있는 동안 뒤 화면 스크롤을 막고, 닫으면 되돌린다', () => {
    document.body.style.overflow = 'auto';
    const { rerender } = render(<Dialog open title="t">x</Dialog>);
    expect(document.body.style.overflow).toBe('hidden');
    rerender(<Dialog open={false} title="t">x</Dialog>);
    expect(document.body.style.overflow).toBe('auto');
    document.body.style.overflow = '';
  });

  it('겹쳐 열린 대화상자에서 Esc는 맨 위 것만 닫는다', () => {
    const outer = vi.fn();
    const inner = vi.fn();
    render(
      <>
        <Dialog open title="바깥" onClose={outer}>바깥</Dialog>
        <Dialog open title="안쪽" onClose={inner}>안쪽</Dialog>
      </>,
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
  });

  it('부모가 다시 렌더링되어도 스크롤 잠금을 풀었다 다시 걸지 않는다', () => {
    document.body.style.overflow = 'auto';
    const { rerender } = render(<Dialog open title="t" onClose={() => {}}>x</Dialog>);
    const spy = vi.spyOn(document.body.style, 'overflow', 'set');
    rerender(<Dialog open title="t" onClose={() => {}}>x</Dialog>);
    rerender(<Dialog open title="t" onClose={() => {}}>x</Dialog>);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
    rerender(<Dialog open={false} title="t">x</Dialog>);
    document.body.style.overflow = '';
  });

  it('axe 위반이 없다', async () => {
    render(
      <Dialog open title="제목" description="설명" footer={<button>확인</button>}>
        <label>이름 <input /></label>
      </Dialog>,
    );
    let result!: AxeResults;
    await act(async () => {
      result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false } } });
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });
});
