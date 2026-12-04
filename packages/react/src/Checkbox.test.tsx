import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('label과 checkbox를 연결한다', () => {
    render(<Checkbox label="다시 보지 않기" />);
    expect(screen.getByLabelText('다시 보지 않기').getAttribute('type')).toBe('checkbox');
  });

  it('토글하면 onChange가 불린다', () => {
    const onChange = vi.fn();
    render(<Checkbox label="x" onChange={onChange} />);
    fireEvent.click(screen.getByLabelText('x'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('에러는 도움말을 대체하고 aria-invalid·describedby로 연결된다', () => {
    render(<Checkbox label="x" helperText="도움말" errorMessage="동의해 주세요" />);
    expect(screen.queryByText('도움말')).toBeNull();
    const input = screen.getByLabelText('x');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByText('동의해 주세요').id);
  });
});
