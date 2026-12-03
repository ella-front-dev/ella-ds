import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Input } from './Input';

describe('Input', () => {
  it('hideLabel이면 라벨을 시각적으로만 숨기고 접근성 이름은 유지한다', () => {
    render(<Input label="검색" hideLabel />);
    expect(screen.getByLabelText('검색').tagName).toBe('INPUT');
    expect(screen.getByText('검색').className).toBe('eds-input-label eds-input-label--hidden');
  });

  it('label과 input을 for·id로 연결한다', () => {
    render(<Input label="이메일" />);
    const input = screen.getByLabelText('이메일');
    expect(input.tagName).toBe('INPUT');
    expect(input.className).toBe('eds-input eds-input--md');
  });

  it('인스턴스마다 id가 다르다', () => {
    render(
      <>
        <Input label="a" />
        <Input label="b" />
      </>,
    );
    expect(screen.getByLabelText('a').id).not.toBe(screen.getByLabelText('b').id);
  });

  it('제어 컴포넌트로 동작한다 (value·onChange)', () => {
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <Input
          label="x"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            onChange(e.target.value);
          }}
        />
      );
    }
    render(<Controlled />);
    const input = screen.getByLabelText('x') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'hello' } });
    expect(onChange).toHaveBeenCalledWith('hello');
    expect(input.value).toBe('hello');
  });

  it('helperText는 aria-describedby로 연결된다', () => {
    render(<Input label="x" helperText="도움말" />);
    const input = screen.getByLabelText('x');
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByText('도움말').id);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('errorMessage가 있으면 helperText를 대체하고 aria-invalid를 단다', () => {
    render(<Input label="x" helperText="도움말" errorMessage="오류" />);
    const input = screen.getByLabelText('x');
    expect(screen.queryByText('도움말')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByText('오류').id);
  });

  it('에러가 사라지면 helperText가 돌아온다', () => {
    const { rerender } = render(<Input label="x" helperText="도움말" errorMessage="오류" />);
    rerender(<Input label="x" helperText="도움말" errorMessage="" />);
    const input = screen.getByLabelText('x');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByText('도움말').id);
  });

  it('나머지 속성은 input에 붙고, 사용자 aria-describedby는 지워지지 않는다', () => {
    render(<Input label="x" type="email" placeholder="a@b.c" disabled aria-describedby="outer" className="mine" />);
    const input = screen.getByLabelText('x');
    expect(input.getAttribute('type')).toBe('email');
    expect(input.getAttribute('placeholder')).toBe('a@b.c');
    expect(input.hasAttribute('disabled')).toBe(true);
    expect(input.getAttribute('aria-describedby')).toBe('outer');
    expect([...input.classList]).toEqual(expect.arrayContaining(['eds-input', 'mine']));
  });

  it('size를 클래스에 반영한다', () => {
    render(<Input label="x" size="lg" />);
    expect(screen.getByLabelText('x').classList.contains('eds-input--lg')).toBe(true);
  });
});
