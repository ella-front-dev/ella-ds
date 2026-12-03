import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { rules } from '@ella-ds/core';
import { Form } from './Form';
import { Select } from './Select';

const options = [
  { value: 'a', label: '가' },
  { value: 'b', label: '나', disabled: true },
  { value: 'c', label: '다' },
];

describe('Select', () => {
  it('label과 select를 연결하고 Input 클래스를 쓴다', () => {
    render(<Select label="정렬" options={options} />);
    const el = screen.getByLabelText('정렬') as HTMLSelectElement;
    expect(el.tagName).toBe('SELECT');
    expect(el.className).toBe('eds-input eds-input--md eds-select');
    expect([...el.options].map((o) => [o.value, o.text, o.disabled])).toEqual([
      ['a', '가', false],
      ['b', '나', true],
      ['c', '다', false],
    ]);
  });

  it('고른 값이 바뀌면 onChange를 부른다', () => {
    const onChange = vi.fn();
    render(<Select label="정렬" options={options} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('정렬'), { target: { value: 'c' } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect((screen.getByLabelText('정렬') as HTMLSelectElement).value).toBe('c');
  });

  it('value·defaultValue를 받는다', () => {
    const { rerender } = render(<Select label="정렬" options={options} defaultValue="c" />);
    expect((screen.getByLabelText('정렬') as HTMLSelectElement).value).toBe('c');
    rerender(<Select label="정렬" options={options} value="a" onChange={() => {}} />);
    expect((screen.getByLabelText('정렬') as HTMLSelectElement).value).toBe('a');
  });

  it('placeholder는 처음에 선택되는 비활성 빈 값 옵션이다', () => {
    render(<Select label="정렬" options={options} placeholder="선택하세요" />);
    const el = screen.getByLabelText('정렬') as HTMLSelectElement;
    expect(el.value).toBe('');
    expect(el.options[0]!.disabled).toBe(true);
    expect(el.options[0]!.text).toBe('선택하세요');
  });

  it('도움말·에러·hideLabel', () => {
    render(<Select label="정렬" options={options} hideLabel helperText="기준" errorMessage="오류" />);
    const el = screen.getByLabelText('정렬');
    expect(el.getAttribute('aria-invalid')).toBe('true');
    expect(screen.queryByText('기준')).toBeNull();
    expect(el.getAttribute('aria-describedby')).toBe(screen.getByText('오류').id);
    expect(screen.getByText('정렬').className).toContain('eds-input-label--hidden');
  });

  it('rules: 떠날 때 검사하고, Form 제출을 막는다', () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <Select label="분류" options={options} placeholder="선택" rules={[rules.required('분류를 고르세요')]} />
        <button>보내기</button>
      </Form>,
    );
    fireEvent.click(screen.getByText('보내기'));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('분류를 고르세요')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText('분류'));
    fireEvent.change(screen.getByLabelText('분류'), { target: { value: 'a' } });
    expect(screen.queryByText('분류를 고르세요')).toBeNull();
  });
});
