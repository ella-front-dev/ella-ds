import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { rules } from '@ella-ds/core';
import { DateInput } from './DateInput';
import { Form } from './Form';

describe('DateInput', () => {
  it('type=date, Input 클래스 + eds-date-input, label 연결', () => {
    render(<DateInput label="시작일" />);
    const input = screen.getByLabelText('시작일') as HTMLInputElement;
    expect(input.type).toBe('date');
    expect(input.className).toBe('eds-input eds-input--md eds-date-input');
  });

  it('min·max·disabled·required·size·className', () => {
    render(<DateInput label="시작일" min="2026-01-01" max="2026-12-31" disabled required size="sm" className="mine" />);
    const input = screen.getByLabelText('시작일') as HTMLInputElement;
    expect([input.min, input.max, input.disabled, input.required]).toEqual(['2026-01-01', '2026-12-31', true, true]);
    expect(input.className).toBe('eds-input eds-input--sm eds-date-input mine');
  });

  it('value·onChange: YYYY-MM-DD 문자열', () => {
    const onChange = vi.fn();
    render(<DateInput label="시작일" defaultValue="2026-12-23" onChange={(event) => onChange(event.target.value)} />);
    const input = screen.getByLabelText('시작일') as HTMLInputElement;
    expect(input.value).toBe('2026-12-23');
    fireEvent.change(input, { target: { value: '2026-12-25' } });
    expect(onChange).toHaveBeenCalledWith('2026-12-25');
  });

  it('도움말·에러', () => {
    render(<DateInput label="시작일" helperText="오늘 이후" errorMessage="날짜를 고르세요" />);
    const input = screen.getByLabelText('시작일');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByText('날짜를 고르세요').id);
    expect(screen.queryByText('오늘 이후')).toBeNull();
  });

  it('rules: Form 제출을 막는다', () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <DateInput label="시작일" rules={[rules.required('날짜를 고르세요')]} />
        <button>보내기</button>
      </Form>,
    );
    fireEvent.click(screen.getByText('보내기'));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('날짜를 고르세요')).toBeTruthy();
  });
});
