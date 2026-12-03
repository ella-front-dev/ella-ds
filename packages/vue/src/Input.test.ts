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
});
