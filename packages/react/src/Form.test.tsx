import axe from 'axe-core';
import type { AxeResults } from 'axe-core';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Form } from './Form';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { rules } from '@ella-ds/core';

const required = rules.required('필수입니다');

describe('Input rules', () => {
  it('입력란을 떠날 때 검사해서 오류를 보여 주고 aria-invalid로 알린다', () => {
    render(<Input label="이름" rules={[required]} />);
    const input = screen.getByLabelText('이름');
    expect(screen.queryByText('필수입니다')).toBeNull();
    fireEvent.blur(input);
    expect(screen.getByText('필수입니다').id).toBe(input.getAttribute('aria-describedby'));
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('한 번 검사한 뒤에는 입력할 때마다 다시 검사해서 오류가 사라진다', () => {
    render(<Input label="이름" rules={[required]} />);
    const input = screen.getByLabelText('이름') as HTMLInputElement;
    fireEvent.blur(input);
    fireEvent.change(input, { target: { value: '가' } });
    expect(screen.queryByText('필수입니다')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('처음 입력하는 동안에는 검사하지 않는다 (blur 전)', () => {
    render(<Input label="이름" rules={[required]} />);
    fireEvent.change(screen.getByLabelText('이름'), { target: { value: '' } });
    expect(screen.queryByText('필수입니다')).toBeNull();
  });

  it('errorMessage를 직접 주면 규칙 오류보다 우선한다', () => {
    render(<Input label="이름" rules={[required]} errorMessage="서버 오류" />);
    fireEvent.blur(screen.getByLabelText('이름'));
    expect(screen.getByText('서버 오류')).toBeTruthy();
    expect(screen.queryByText('필수입니다')).toBeNull();
  });

  it('사용자의 ref·onBlur·onChange도 그대로 동작한다', () => {
    const ref = createRef<HTMLInputElement>();
    const onBlur = vi.fn();
    const onChange = vi.fn();
    render(<Input label="이름" ref={ref} onBlur={onBlur} onChange={onChange} rules={[required]} />);
    const input = screen.getByLabelText('이름');
    expect(ref.current).toBe(input);
    fireEvent.blur(input);
    fireEvent.change(input, { target: { value: 'a' } });
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('rules가 없으면 blur해도 아무 일도 없다', () => {
    render(<Input label="이름" />);
    fireEvent.blur(screen.getByLabelText('이름'));
    expect(document.querySelector('.eds-input-error')).toBeNull();
  });
});

describe('Form', () => {
  it('noValidate이고, 모두 통과하면 onSubmit을 부른다', () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <Form onSubmit={onSubmit} aria-label="가입">
        <Input label="이름" rules={[required]} defaultValue="가" />
        <button>보내기</button>
      </Form>,
    );
    expect(screen.getByRole('form', { name: '가입' }).hasAttribute('novalidate')).toBe(true);
    fireEvent.click(screen.getByText('보내기'));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('하나라도 실패하면 제출을 막고, 모든 오류를 보여 주고, 첫 실패 입력란에 포커스한다', () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <Input label="이름" rules={[required]} defaultValue="가" />
        <Input label="이메일" rules={[required]} />
        <Textarea label="메모" rules={[rules.minLength(5, '5자 이상')]} defaultValue="abc" />
        <button>보내기</button>
      </Form>,
    );
    fireEvent.click(screen.getByText('보내기'));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('필수입니다')).toBeTruthy();
    expect(screen.getByText('5자 이상')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText('이메일'));
  });

  it('제거된 입력란은 더 이상 검사하지 않는다', () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    const { rerender } = render(
      <Form onSubmit={onSubmit}>
        <Input label="이메일" rules={[required]} />
        <button>보내기</button>
      </Form>,
    );
    rerender(
      <Form onSubmit={onSubmit}>
        <button>보내기</button>
      </Form>,
    );
    fireEvent.click(screen.getByText('보내기'));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('오류가 있는 상태도 axe 위반이 없다', async () => {
    const { container } = render(
      <Form>
        <Input label="이메일" rules={[required]} />
        <button>보내기</button>
      </Form>,
    );
    fireEvent.click(screen.getByText('보내기'));
    let result!: AxeResults;
    await act(async () => {
      result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });
});
