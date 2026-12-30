import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { rules } from '@ella-ds/core';
import { DatePicker } from './DatePicker';
import { Form } from './Form';

const toggle = () => screen.getByRole('button', { name: '달력 열기' }) as HTMLButtonElement;
const input = () => screen.getByLabelText('시작일') as HTMLInputElement;
const cell = (date: string) => document.querySelector<HTMLElement>(`[data-date="${date}"]`)!;
const heading = () => document.querySelector('.eds-date-picker__heading')!.textContent;
const key = (k: string, shiftKey = false) => fireEvent.keyDown(document.activeElement!, { key: k, shiftKey });

describe('DatePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 29));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('닫힌 HTML 구조', () => {
    const { container } = render(<DatePicker label="시작일" id="dp" name="start" className="mine" />);
    const root = container.firstElementChild!;
    expect(root.className).toBe('eds-input-field eds-date-picker');
    expect(root.querySelector('label')!.getAttribute('for')).toBe('dp-input');
    const el = input();
    expect(el.className).toBe('eds-input eds-input--md eds-date-picker__input mine');
    expect([el.id, el.type, el.getAttribute('inputmode'), el.getAttribute('autocomplete'), el.placeholder, el.name]).toEqual(['dp-input', 'text', 'numeric', 'off', 'YYYY-MM-DD', 'start']);
    expect(el.hasAttribute('aria-invalid')).toBe(false);
    const btn = toggle();
    expect(btn.className).toBe('eds-date-picker__toggle');
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.getAttribute('aria-haspopup')).toBe('dialog');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(btn.hasAttribute('aria-controls')).toBe(false);
    expect(btn.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('버튼 클릭으로 열림: 선택 값 칸에 포커스, aria-selected, 오늘 aria-current', () => {
    render(<DatePicker label="시작일" id="dp" defaultValue="2026-12-10" />);
    fireEvent.click(toggle());
    const dialog = screen.getByRole('dialog');
    expect(dialog.id).toBe('dp-dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe('dp-heading');
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(toggle().getAttribute('aria-controls')).toBe('dp-dialog');
    expect(heading()).toBe('2026년 12월');
    expect(document.activeElement).toBe(cell('2026-12-10'));
    expect(cell('2026-12-10').getAttribute('aria-selected')).toBe('true');
    expect(cell('2026-12-10').tabIndex).toBe(0);
    expect(cell('2026-12-11').hasAttribute('aria-selected')).toBe(false);
    expect(cell('2026-12-29').getAttribute('aria-current')).toBe('date');
    expect(cell('2026-12-29').className).toBe('eds-date-picker__day eds-date-picker__day--today');
    expect(cell('2026-12-10').textContent).toBe('10');
    expect(document.querySelectorAll('th')[0]!.getAttribute('abbr')).toBe('일요일');
  });

  it('값이 없으면 오늘에 포커스, 다시 누르면 닫힘', () => {
    render(<DatePicker label="시작일" />);
    fireEvent.click(toggle());
    expect(document.activeElement).toBe(cell('2026-12-29'));
    fireEvent.click(toggle());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('키보드 이동과 Enter 선택', () => {
    const onValueChange = vi.fn();
    render(<DatePicker label="시작일" defaultValue="2026-12-10" onValueChange={onValueChange} />);
    fireEvent.click(toggle());
    key('ArrowRight');
    expect(document.activeElement).toBe(cell('2026-12-11'));
    key('ArrowDown');
    expect(document.activeElement).toBe(cell('2026-12-18'));
    key('ArrowLeft');
    key('ArrowUp');
    expect(document.activeElement).toBe(cell('2026-12-10'));
    key('Home');
    expect(document.activeElement).toBe(cell('2026-12-06'));
    key('End');
    expect(document.activeElement).toBe(cell('2026-12-12'));
    key('PageDown');
    expect(heading()).toBe('2027년 1월');
    expect(document.activeElement).toBe(cell('2027-01-12'));
    key('PageUp', true);
    expect(heading()).toBe('2026년 1월');
    key('Enter');
    expect(onValueChange).toHaveBeenLastCalledWith('2026-01-12');
    expect(input().value).toBe('2026-01-12');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(toggle());
  });

  it('칸 클릭 선택, Esc 닫힘, 바깥 클릭 닫힘', () => {
    render(
      <>
        <DatePicker label="시작일" />
        <p>바깥</p>
      </>,
    );
    fireEvent.click(toggle());
    fireEvent.click(cell('2026-12-03'));
    expect(input().value).toBe('2026-12-03');
    fireEvent.click(toggle());
    key('Escape');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(toggle());
    fireEvent.click(toggle());
    fireEvent.pointerDown(cell('2026-12-04'));
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.pointerDown(screen.getByText('바깥'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Tab은 대화상자 안에서 돈다', () => {
    render(<DatePicker label="시작일" />);
    fireEvent.click(toggle());
    const next = screen.getByRole('button', { name: '다음 달' });
    next.focus();
    key('Tab');
    expect(document.activeElement).toBe(cell('2026-12-29'));
    key('Tab');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '이전 달' }));
  });

  it('min·max: 막힌 칸, 클릭·Enter 무시, 키 이동 멈춤', () => {
    const onValueChange = vi.fn();
    render(<DatePicker label="시작일" defaultValue="2026-12-10" min="2026-12-08" max="2026-12-12" onValueChange={onValueChange} />);
    fireEvent.click(toggle());
    expect(cell('2026-12-07').getAttribute('aria-disabled')).toBe('true');
    expect(cell('2026-12-07').className).toContain('eds-date-picker__day--disabled');
    fireEvent.click(cell('2026-12-07'));
    expect(onValueChange).not.toHaveBeenCalled();
    key('ArrowDown');
    expect(document.activeElement).toBe(cell('2026-12-12'));
    key('Home');
    expect(document.activeElement).toBe(cell('2026-12-08'));
    fireEvent.click(screen.getByRole('button', { name: '이전 달' }));
    expect(heading()).toBe('2026년 12월');
  });

  it('범위 끝에서는 이전·다음 달 버튼이 aria-disabled이고 눌러도 달이 그대로다', () => {
    render(<DatePicker label="시작일" defaultValue="2026-12-15" min="2026-12-10" max="2027-01-20" />);
    fireEvent.click(toggle());
    const prev = () => screen.getByRole('button', { name: '이전 달' });
    const next = () => screen.getByRole('button', { name: '다음 달' });
    expect(prev().getAttribute('aria-disabled')).toBe('true');
    expect(next().hasAttribute('aria-disabled')).toBe(false);
    fireEvent.click(prev());
    expect(heading()).toBe('2026년 12월');
    fireEvent.click(next());
    expect(heading()).toBe('2027년 1월');
    expect(next().getAttribute('aria-disabled')).toBe('true');
    expect(prev().hasAttribute('aria-disabled')).toBe(false);
  });

  it('min 밖 값이면 열 때 min에 포커스, Enter로 선택', () => {
    const onValueChange = vi.fn();
    render(<DatePicker label="시작일" value="2026-12-01" min="2026-12-08" onValueChange={onValueChange} />);
    fireEvent.click(toggle());
    expect(document.activeElement).toBe(cell('2026-12-08'));
    key('Enter');
    expect(onValueChange).toHaveBeenCalledWith('2026-12-08');
  });

  it('이전·다음 달 버튼 (포커스는 버튼에)', () => {
    render(<DatePicker label="시작일" defaultValue="2026-01-31" />);
    fireEvent.click(toggle());
    const prev = screen.getByRole('button', { name: '이전 달' });
    prev.focus();
    fireEvent.click(prev);
    expect(heading()).toBe('2025년 12월');
    expect(document.activeElement).toBe(prev);
    fireEvent.click(screen.getByRole('button', { name: '다음 달' }));
    fireEvent.click(screen.getByRole('button', { name: '다음 달' }));
    expect(heading()).toBe('2026년 2월');
    expect(cell('2026-02-28').tabIndex).toBe(0);
  });

  it('입력: blur 때 정리, 잘못된 날짜 오류, required, errorMessage 우선', () => {
    const onValueChange = vi.fn();
    const onBlur = vi.fn();
    const { rerender } = render(<DatePicker label="시작일" onValueChange={onValueChange} onBlur={onBlur} rules={[rules.required('필수')]} />);
    fireEvent.change(input(), { target: { value: '20261229' } });
    expect(onValueChange).toHaveBeenLastCalledWith('20261229');
    fireEvent.blur(input());
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-29');
    expect(input().value).toBe('2026-12-29');
    expect(onBlur).toHaveBeenCalled();
    fireEvent.change(input(), { target: { value: '2026-02-30' } });
    fireEvent.blur(input());
    expect(screen.getByText('날짜를 YYYY-MM-DD 형식으로 입력하세요.')).toBeTruthy();
    expect(input().getAttribute('aria-invalid')).toBe('true');
    fireEvent.change(input(), { target: { value: '' } });
    expect(screen.getByText('필수')).toBeTruthy();
    rerender(<DatePicker label="시작일" onValueChange={onValueChange} rules={[rules.required('필수')]} errorMessage="직접 오류" />);
    expect(screen.getByText('직접 오류')).toBeTruthy();
    expect(screen.queryByText('필수')).toBeNull();
  });

  it('범위 밖 입력은 outOfRange 메시지', () => {
    render(<DatePicker label="시작일" max="2026-12-01" />);
    fireEvent.change(input(), { target: { value: '2026-12-05' } });
    fireEvent.blur(input());
    expect(screen.getByText('고를 수 없는 날짜입니다.')).toBeTruthy();
  });

  it('선택하면 이미 검사한 필드를 다시 검사한다', () => {
    render(<DatePicker label="시작일" rules={[rules.required('필수')]} />);
    fireEvent.blur(input());
    expect(screen.getByText('필수')).toBeTruthy();
    fireEvent.click(toggle());
    fireEvent.click(cell('2026-12-01'));
    expect(screen.queryByText('필수')).toBeNull();
  });

  it('제어 모드: value를 따르고 onValueChange로 알린다', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<DatePicker label="시작일" value="2026-12-01" onValueChange={onValueChange} />);
    fireEvent.click(toggle());
    fireEvent.click(cell('2026-12-05'));
    expect(onValueChange).toHaveBeenCalledWith('2026-12-05');
    rerender(<DatePicker label="시작일" value="2026-12-05" onValueChange={onValueChange} />);
    expect(input().value).toBe('2026-12-05');
  });

  it('제어 모드: 상태와 함께 입력·정리', () => {
    function Controlled() {
      const [v, setV] = useState('');
      return (
        <>
          <DatePicker label="시작일" value={v} onValueChange={setV} />
          <output>{v}</output>
        </>
      );
    }
    render(<Controlled />);
    fireEvent.change(input(), { target: { value: '2026.1.5' } });
    expect(document.querySelector('output')!.textContent).toBe('2026.1.5');
    fireEvent.blur(input());
    expect(document.querySelector('output')!.textContent).toBe('2026-01-05');
    expect(input().value).toBe('2026-01-05');
  });

  it('제어 모드: 부모가 값을 받아들이지 않으면 입력란도 그대로다', () => {
    const onValueChange = vi.fn();
    render(<DatePicker label="시작일" value="2026-12-10" onValueChange={onValueChange} />);
    fireEvent.click(toggle());
    fireEvent.click(cell('2026-12-20'));
    expect(onValueChange).toHaveBeenCalledWith('2026-12-20');
    expect(input().value).toBe('2026-12-10');
  });

  it('비제어 모드: defaultValue', () => {
    render(<DatePicker label="시작일" defaultValue="2026-12-01" />);
    expect(input().value).toBe('2026-12-01');
    fireEvent.change(input(), { target: { value: '2026-12-02' } });
    expect(input().value).toBe('2026-12-02');
  });

  it('labels 일부 바꾸기', () => {
    render(<DatePicker label="시작일" labels={{ openCalendar: 'Open', prevMonth: 'Prev', placeholder: 'yyyy-mm-dd' }} />);
    expect(input().placeholder).toBe('yyyy-mm-dd');
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('button', { name: 'Prev' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '다음 달' })).toBeTruthy();
  });

  it('disabled: 입력란과 버튼이 막히고 열리지 않는다', () => {
    render(<DatePicker label="시작일" disabled />);
    expect(input().disabled).toBe(true);
    expect(toggle().disabled).toBe(true);
    fireEvent.click(toggle());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('size·hideLabel·helperText', () => {
    render(<DatePicker label="시작일" size="sm" hideLabel helperText="도움말" />);
    expect(input().className).toBe('eds-input eds-input--sm eds-date-picker__input');
    expect(input().getAttribute('aria-describedby')).toBe(screen.getByText('도움말').id);
  });

  it('Form 제출 때 검사한다', () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <DatePicker label="시작일" rules={[rules.required('날짜를 고르세요')]} />
        <button>보내기</button>
      </Form>,
    );
    fireEvent.click(screen.getByText('보내기'));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('날짜를 고르세요')).toBeTruthy();
    fireEvent.click(toggle());
    fireEvent.click(cell('2026-12-01'));
    fireEvent.click(screen.getByText('보내기'));
    expect(onSubmit).toHaveBeenCalled();
  });
});
