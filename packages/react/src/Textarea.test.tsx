import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('label과 textarea를 연결하고 Input 클래스를 쓴다', () => {
    render(<Textarea label="메모" />);
    const el = screen.getByLabelText('메모');
    expect(el.tagName).toBe('TEXTAREA');
    expect(el.className).toBe('eds-input eds-input--md eds-textarea');
  });

  it('도움말·에러를 aria-describedby로 연결하고 에러가 도움말을 대체한다', () => {
    const { rerender } = render(<Textarea label="메모" helperText="200자 이내" />);
    const el = screen.getByLabelText('메모');
    expect(el.getAttribute('aria-describedby')).toBe(screen.getByText('200자 이내').id);
    rerender(<Textarea label="메모" helperText="200자 이내" errorMessage="너무 깁니다" />);
    expect(el.getAttribute('aria-invalid')).toBe('true');
    expect(screen.queryByText('200자 이내')).toBeNull();
    expect(el.getAttribute('aria-describedby')).toBe(screen.getByText('너무 깁니다').id);
  });

  it('hideLabel·rows·onChange를 전달한다', () => {
    const onChange = vi.fn();
    render(<Textarea label="메모" hideLabel rows={6} onChange={onChange} />);
    const el = screen.getByLabelText('메모');
    expect(el.getAttribute('rows')).toBe('6');
    expect(screen.getByText('메모').className).toContain('eds-input-label--hidden');
    fireEvent.change(el, { target: { value: 'a' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('사용자가 준 aria-describedby를 도움말이 없을 때 덮지 않는다', () => {
    render(<Textarea label="메모" aria-describedby="outer" />);
    expect(screen.getByLabelText('메모').getAttribute('aria-describedby')).toBe('outer');
  });

  it('counter: 글자 수/최대 글자 수를 aria-hidden으로 보여주고 입력하면 갱신된다', () => {
    render(<Textarea label="x" counter maxLength={10} />);
    expect(screen.getByText('0/10').getAttribute('aria-hidden')).toBe('true');
    fireEvent.change(screen.getByLabelText('x'), { target: { value: 'abcd' } });
    expect(screen.getByText('4/10')).toBeTruthy();
  });

  it('counter: 제어 컴포넌트는 value 길이를 센다', () => {
    render(<Textarea label="x" counter maxLength={5} value="abc" onChange={() => {}} />);
    expect(screen.getByText('3/5')).toBeTruthy();
  });

  it('trim: 떠날 때 앞뒤 공백을 지우고 onChange를 부른다', () => {
    const onChange = vi.fn();
    render(<Textarea label="x" trim defaultValue="  a b  " onChange={onChange} />);
    const el = screen.getByLabelText('x') as HTMLInputElement;
    fireEvent.blur(el);
    expect(el.value).toBe('a b');
    expect(onChange).toHaveBeenCalled();
  });

  it('trim을 안 쓰면 떠나도 값을 바꾸지 않는다', () => {
    render(<Textarea label="x" defaultValue=" a " />);
    const el = screen.getByLabelText('x') as HTMLInputElement;
    fireEvent.blur(el);
    expect(el.value).toBe(' a ');
  });
});
