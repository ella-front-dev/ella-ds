import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Input from './Input.vue';

describe('Input', () => {
  it('hideLabel이면 라벨을 시각적으로만 숨기고 접근성 이름은 유지한다', () => {
    const w = mount(Input, { props: { label: '검색', hideLabel: true } });
    expect(w.get('label').classes()).toEqual(['eds-input-label', 'eds-input-label--hidden']);
    expect(w.get('label').attributes('for')).toBe(w.get('input').attributes('id'));
  });

  it('label과 input을 for·id로 연결한다', () => {
    const w = mount(Input, { props: { label: '이메일' } });
    const input = w.get('input');
    expect(w.get('label').attributes('for')).toBe(input.attributes('id'));
    expect(input.classes()).toEqual(['eds-input', 'eds-input--md']);
  });

  it('인스턴스마다 id가 다르다', () => {
    const a = mount(Input, { props: { label: 'a' } }).get('input').attributes('id');
    const b = mount(Input, { props: { label: 'b' } }).get('input').attributes('id');
    expect(a).not.toBe(b);
  });

  it('v-model: 입력하면 update:modelValue를 내보낸다', async () => {
    const w = mount(Input, { props: { label: 'x', modelValue: '' } });
    await w.get('input').setValue('hello');
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['hello']);
  });

  it('modelValue를 input value에 반영한다', () => {
    const w = mount(Input, { props: { label: 'x', modelValue: 'abc' } });
    expect((w.get('input').element as HTMLInputElement).value).toBe('abc');
  });

  it('helperText는 aria-describedby로 연결된다', () => {
    const w = mount(Input, { props: { label: 'x', helperText: '도움말' } });
    const input = w.get('input');
    const help = w.get('.eds-input-help');
    expect(input.attributes('aria-describedby')).toBe(help.attributes('id'));
    expect(input.attributes('aria-invalid')).toBeUndefined();
  });

  it('errorMessage가 있으면 helperText를 대체하고 aria-invalid를 단다', () => {
    const w = mount(Input, { props: { label: 'x', helperText: '도움말', errorMessage: '오류' } });
    const input = w.get('input');
    expect(w.find('.eds-input-help').exists()).toBe(false);
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe(w.get('.eds-input-error').attributes('id'));
  });

  it('나머지 속성은 wrapper가 아니라 input에 붙는다', () => {
    const w = mount(Input, { props: { label: 'x' }, attrs: { type: 'email', placeholder: 'a@b.c', disabled: true } });
    const input = w.get('input');
    expect(input.attributes('type')).toBe('email');
    expect(input.attributes('placeholder')).toBe('a@b.c');
    expect(input.attributes('disabled')).toBeDefined();
    expect(w.element.getAttribute('type')).toBeNull();
  });

  it('size를 클래스에 반영한다', () => {
    expect(mount(Input, { props: { label: 'x', size: 'lg' } }).get('input').classes()).toContain('eds-input--lg');
  });

  it('에러가 사라지면 helperText가 돌아오고 aria가 갱신된다', async () => {
    const w = mount(Input, { props: { label: 'x', helperText: '도움말', errorMessage: '오류' } });
    await w.setProps({ errorMessage: '' });
    const input = w.get('input');
    expect(input.attributes('aria-invalid')).toBeUndefined();
    expect(input.attributes('aria-describedby')).toBe(w.get('.eds-input-help').attributes('id'));
  });

  it('사용자가 준 class는 eds-input과 합쳐지고, aria-describedby는 지워지지 않는다', () => {
    const w = mount(Input, { props: { label: 'x' }, attrs: { class: 'mine', 'aria-describedby': 'outer' } });
    const input = w.get('input');
    expect(input.classes()).toEqual(expect.arrayContaining(['eds-input', 'mine']));
    expect(input.attributes('aria-describedby')).toBe('outer');
  });

  it('counter: 현재 글자 수/최대 글자 수를 aria-hidden으로 보여주고 maxlength를 건다', () => {
    const w = mount(Input, { props: { label: 'x', modelValue: 'abc', counter: true, maxLength: 10 } });
    const counter = w.get('.eds-input-counter');
    expect(counter.text()).toBe('3/10');
    expect(counter.attributes('aria-hidden')).toBe('true');
    expect(w.get('input').attributes('maxlength')).toBe('10');
  });

  it('counter는 도움말과 같은 줄(eds-input-meta)에 놓인다', () => {
    const w = mount(Input, { props: { label: 'x', helperText: '도움말', counter: true } });
    expect(w.get('.eds-input-meta').findAll('p').map((p) => p.classes()[0])).toEqual(['eds-input-help', 'eds-input-counter']);
  });

  it('counter를 안 쓰고 도움말도 없으면 meta 줄을 그리지 않는다', () => {
    expect(mount(Input, { props: { label: 'x' } }).find('.eds-input-meta').exists()).toBe(false);
  });

  it('trim: 내보내는 값에서 앞뒤 공백을 뺀다', async () => {
    const w = mount(Input, { props: { label: 'x', modelValue: '', trim: true } });
    await w.get('input').setValue('  안녕 하세요  ');
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['안녕 하세요']);
  });

  it('trim: 입력 중에는 가운데 공백을 지우지 않고, 떠날 때 화면 값도 정리한다', async () => {
    const w = mount(Input, { props: { label: 'x', modelValue: '', trim: true } });
    const el = w.get('input');
    await el.setValue('a ');
    expect((el.element as HTMLInputElement).value).toBe('a ');
    await el.trigger('blur');
    expect((el.element as HTMLInputElement).value).toBe('a');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['a']);
  });

  it('trim을 안 쓰면 값을 그대로 내보낸다', async () => {
    const w = mount(Input, { props: { label: 'x', modelValue: '' } });
    await w.get('input').setValue(' a ');
    expect(w.emitted('update:modelValue')?.[0]).toEqual([' a ']);
  });
});
