import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { DateRangePicker } from './DateRangePicker';
import type { DateRangeValue } from './types';
import { Form } from './Form';

const toggle = () => screen.getByRole('button', { name: '기간 달력 열기' }) as HTMLButtonElement;
const startInput = () => screen.getByLabelText('시작일') as HTMLInputElement;
const endInput = () => screen.getByLabelText('종료일') as HTMLInputElement;
const cell = (date: string) => document.querySelector<HTMLElement>(`[data-date="${date}"]`)!;
const status = () => document.querySelector('.eds-date-range__status')!.textContent;
const key = (k: string) => fireEvent.keyDown(document.activeElement!, { key: k });

describe('DateRangePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 29));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('닫힌 HTML 구조 (무기한 없음)', () => {
    const { container } = render(<DateRangePicker label="기간" id="dr" startName="from" endName="to" className="mine" data-x="1" />);
    const root = container.firstElementChild!;
    expect(root.tagName).toBe('FIELDSET');
    expect(root.className).toBe('eds-date-range mine');
    expect(root.getAttribute('data-x')).toBe('1');
    expect(root.hasAttribute('disabled')).toBe(false);
    expect(root.querySelector('legend')!.className).toBe('eds-input-label eds-date-range__legend');
    expect(root.querySelector('legend')!.textContent).toBe('기간');
    const labels = root.querySelectorAll('label');
    expect([labels[0]!.getAttribute('for'), labels[1]!.getAttribute('for')]).toEqual(['dr-start', 'dr-end']);
    const s = startInput();
    expect(s.className).toBe('eds-input eds-input--md eds-date-range__input');
    expect([s.type, s.getAttribute('inputmode'), s.getAttribute('autocomplete'), s.placeholder, s.name, s.value]).toEqual(['text', 'numeric', 'off', 'YYYY-MM-DD', 'from', '']);
    expect(endInput().name).toBe('to');
    expect(s.hasAttribute('aria-invalid')).toBe(false);
    expect(s.hasAttribute('aria-describedby')).toBe(false);
    expect(root.querySelector('.eds-date-range__separator')!.getAttribute('aria-hidden')).toBe('true');
    const btn = toggle();
    expect(btn.className).toBe('eds-date-picker__toggle eds-date-range__toggle');
    expect(btn.getAttribute('aria-haspopup')).toBe('dialog');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(btn.hasAttribute('aria-controls')).toBe(false);
    expect(root.querySelector('.eds-date-range__indefinite')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('무기한 체크박스와 숨긴 legend, 도움말', () => {
    const { container } = render(<DateRangePicker label="기간" id="dr" allowIndefinite hideLabel helperText="도움" />);
    expect(container.querySelector('legend')!.className).toBe('eds-input-label eds-input-label--hidden eds-date-range__legend');
    const box = screen.getByLabelText('무기한') as HTMLInputElement;
    expect(box.id).toBe('dr-indefinite');
    expect(box.closest('.eds-checkbox-field')!.className).toBe('eds-checkbox-field eds-date-range__indefinite');
    expect(box.checked).toBe(false);
    expect(startInput().getAttribute('aria-describedby')).toBe('dr-help');
    expect(document.getElementById('dr-help')!.textContent).toBe('도움');
  });

  it('시작일 → 종료일 클릭으로 기간 선택', () => {
    const onValueChange = vi.fn();
    render(<DateRangePicker label="기간" id="dr" onValueChange={onValueChange} />);
    fireEvent.click(toggle());
    expect(screen.getByRole('dialog').id).toBe('dr-dialog');
    expect(toggle().getAttribute('aria-controls')).toBe('dr-dialog');
    expect(status()).toBe('시작일을 고르세요.');
    fireEvent.click(cell('2026-12-10'));
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(status()).toBe('시작일 2026년 12월 10일 목요일. 종료일을 고르세요.');
    expect(cell('2026-12-10').getAttribute('aria-selected')).toBe('true');
    expect(cell('2026-12-10').getAttribute('aria-label')).toContain('시작일');
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(cell('2026-12-15'));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-12-10', end: '2026-12-15' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(toggle());
    expect([startInput().value, endInput().value]).toEqual(['2026-12-10', '2026-12-15']);
  });

  it('열면 값의 기간을 칠하고 시작일에 포커스', () => {
    render(<DateRangePicker label="기간" defaultValue={{ start: '2026-12-10', end: '2026-12-12' }} />);
    fireEvent.click(toggle());
    expect(document.activeElement).toBe(cell('2026-12-10'));
    expect(cell('2026-12-11').className).toContain('eds-date-range__day--in-range');
    expect(cell('2026-12-12').getAttribute('aria-label')).toContain('종료일');
  });

  it('preview: 마우스를 올린 칸까지 사이 칸을 칠한다', () => {
    render(<DateRangePicker label="기간" />);
    fireEvent.click(toggle());
    fireEvent.click(cell('2026-12-10'));
    fireEvent.mouseEnter(cell('2026-12-14'));
    expect(cell('2026-12-12').className).toContain('eds-date-range__day--in-range');
    expect(cell('2026-12-14').className).toContain('eds-date-range__day--end');
    expect(cell('2026-12-15').className).not.toContain('in-range');
  });

  it('종료일 차례에 앞 날짜를 누르면 새 시작일', () => {
    const onValueChange = vi.fn();
    render(<DateRangePicker label="기간" onValueChange={onValueChange} />);
    fireEvent.click(toggle());
    fireEvent.click(cell('2026-12-10'));
    fireEvent.click(cell('2026-12-05'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(status()).toContain('2026년 12월 5일');
    fireEvent.click(cell('2026-12-07'));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-12-05', end: '2026-12-07' });
  });

  it('키보드: 화살표와 Enter 두 번, Esc는 draft를 버린다', () => {
    const onValueChange = vi.fn();
    render(<DateRangePicker label="기간" defaultValue={{ start: '2026-12-10', end: '2026-12-12' }} onValueChange={onValueChange} />);
    fireEvent.click(toggle());
    key('Enter');
    expect(document.activeElement).toBe(cell('2026-12-10'));
    key('Escape');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(toggle());
    fireEvent.click(toggle());
    expect(status()).toBe('시작일을 고르세요.');
    key('ArrowRight');
    key('Enter');
    key('ArrowDown');
    expect(document.activeElement).toBe(cell('2026-12-18'));
    expect(cell('2026-12-15').className).toContain('in-range');
    key('Enter');
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-12-11', end: '2026-12-18' });
  });

  it('바깥 클릭으로 닫으면 값 그대로', () => {
    const onValueChange = vi.fn();
    render(<DateRangePicker label="기간" onValueChange={onValueChange} />);
    fireEvent.click(toggle());
    fireEvent.click(cell('2026-12-10'));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('무기한: 켜면 end null·종료일 막힘, 시작일만 고르면 끝, 끄면 종료일 복원', () => {
    const onValueChange = vi.fn();
    render(<DateRangePicker label="기간" allowIndefinite required defaultValue={{ start: '2026-12-01', end: '2026-12-20' }} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByLabelText('무기한'));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-12-01', end: null });
    expect(endInput().disabled).toBe(true);
    expect(endInput().required).toBe(false);
    expect(endInput().value).toBe('');
    fireEvent.click(toggle());
    fireEvent.click(cell('2026-12-03'));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-12-03', end: null });
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByLabelText('무기한'));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-12-03', end: '2026-12-20' });
    expect(endInput().disabled).toBe(false);
  });

  it('손 입력: blur 때 정리하고 검사, 순서 오류는 종료일에', () => {
    render(<DateRangePicker label="기간" id="dr" />);
    fireEvent.change(startInput(), { target: { value: '20261210' } });
    expect(startInput().value).toBe('20261210');
    fireEvent.blur(startInput());
    expect(startInput().value).toBe('2026-12-10');
    expect(document.querySelector('.eds-input-error')).toBeNull();
    fireEvent.change(endInput(), { target: { value: '2026-12-01' } });
    expect(document.getElementById('dr-error')!.textContent).toBe('종료일은 시작일 이후여야 합니다.');
    expect(endInput().getAttribute('aria-invalid')).toBe('true');
    expect(startInput().hasAttribute('aria-invalid')).toBe(false);
    expect(startInput().getAttribute('aria-describedby')).toBe('dr-error');
    fireEvent.change(endInput(), { target: { value: '2026-12-11' } });
    expect(document.querySelector('.eds-input-error')).toBeNull();
  });

  it('제어 모드에서 부모가 정리값을 받아들이지 않으면 화면·검사는 prop 기준', () => {
    render(<DateRangePicker label="기간" value={{ start: '2026-13-01', end: '' }} />);
    fireEvent.blur(startInput());
    expect(startInput().value).toBe('2026-13-01');
    expect(startInput().getAttribute('aria-invalid')).toBe('true');
  });

  it('required와 errorMessage 우선', () => {
    const { rerender } = render(<DateRangePicker label="기간" id="dr" required />);
    fireEvent.blur(startInput());
    expect(document.getElementById('dr-error')!.textContent).toBe('기간을 입력하세요.');
    expect(startInput().getAttribute('aria-invalid')).toBe('true');
    rerender(<DateRangePicker label="기간" id="dr" required errorMessage="서버 오류" />);
    expect(document.getElementById('dr-error')!.textContent).toBe('서버 오류');
    expect(startInput().getAttribute('aria-invalid')).toBe('true');
    expect(endInput().getAttribute('aria-invalid')).toBe('true');
  });

  it('min·max: 칸 막힘과 이전 달 버튼 aria-disabled', () => {
    const onValueChange = vi.fn();
    render(<DateRangePicker label="기간" min="2026-12-05" max="2026-12-25" onValueChange={onValueChange} />);
    fireEvent.click(toggle());
    expect(cell('2026-12-04').getAttribute('aria-disabled')).toBe('true');
    expect(cell('2026-12-04').className).toContain('eds-date-picker__day--disabled');
    expect(screen.getByRole('button', { name: '이전 달' }).getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(cell('2026-12-04'));
    expect(status()).toBe('시작일을 고르세요.');
  });

  it('제어 모드는 onValueChange로만 알린다', () => {
    function Wrapper() {
      const [v, setV] = useState<DateRangeValue>({ start: '', end: '' });
      return (
        <>
          <DateRangePicker label="기간" value={v} onValueChange={setV} />
          <output>{JSON.stringify(v)}</output>
        </>
      );
    }
    render(<Wrapper />);
    fireEvent.click(toggle());
    fireEvent.click(cell('2026-12-01'));
    fireEvent.click(cell('2026-12-02'));
    expect(document.querySelector('output')!.textContent).toBe('{"start":"2026-12-01","end":"2026-12-02"}');
    render(<DateRangePicker label="고정" value={{ start: '', end: '' }} />);
    const fixed = screen.getAllByLabelText('시작일')[1] as HTMLInputElement;
    fireEvent.change(fixed, { target: { value: '2026' } });
    expect(fixed.value).toBe('');
  });

  it('labels 일부 바꾸기', () => {
    render(<DateRangePicker label="기간" labels={{ start: '체크인', openCalendar: '열기' }} />);
    expect(screen.getByLabelText('체크인')).toBeTruthy();
    expect(screen.getByLabelText('종료일')).toBeTruthy();
    expect(screen.getByRole('button', { name: '열기' })).toBeTruthy();
  });

  it('disabled: 모두 막고 열리지 않는다', () => {
    const { container } = render(<DateRangePicker label="기간" allowIndefinite disabled />);
    expect(container.firstElementChild!.hasAttribute('disabled')).toBe(false);
    expect(startInput().disabled).toBe(true);
    expect(endInput().disabled).toBe(true);
    expect((screen.getByLabelText('무기한') as HTMLInputElement).disabled).toBe(true);
    expect(toggle().disabled).toBe(true);
    fireEvent.click(toggle());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Form 제출 때 검사하고 오류 칸에 포커스', () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <DateRangePicker label="기간" required defaultValue={{ start: '2026-12-01', end: '' }} />
        <button type="submit">보내기</button>
      </Form>,
    );
    fireEvent.click(screen.getByRole('button', { name: '보내기' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('기간을 입력하세요.')).toBeTruthy();
    expect(document.activeElement).toBe(endInput());
    fireEvent.change(endInput(), { target: { value: '2026-12-05' } });
    fireEvent.click(screen.getByRole('button', { name: '보내기' }));
    expect(onSubmit).toHaveBeenCalled();
  });

  it('시작일만 있으면 열었을 때 종료일 차례부터 이어서 고른다', () => {
    const onValueChange = vi.fn();
    render(<DateRangePicker label="기간" id="dr" defaultValue={{ start: '2026-12-10', end: '' }} onValueChange={onValueChange} />);
    fireEvent.click(toggle());
    expect(document.getElementById('dr-status')!.textContent).toContain('종료일을 고르세요.');
    fireEvent.click(document.querySelector('[data-date="2026-12-15"]')!);
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-12-10', end: '2026-12-15' });
  });

  it('열린 채로 disabled가 되면 닫힌다', () => {
    const { rerender } = render(<DateRangePicker label="기간" />);
    fireEvent.click(toggle());
    expect(screen.getByRole('dialog')).toBeTruthy();
    rerender(<DateRangePicker label="기간" disabled />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
