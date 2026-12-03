import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import { rules } from '@ella-ds/core';
import Form from './Form.vue';
import Select from './Select.vue';

const options = [
  { value: 'a', label: '가' },
  { value: 'b', label: '나', disabled: true },
  { value: 'c', label: '다' },
];
const tick = () => new Promise((resolve) => setTimeout(resolve));

describe('EdsSelect', () => {
  it('label과 select를 연결하고 Input 클래스를 쓴다', () => {
    const w = mount(Select, { props: { label: '정렬', options } });
    const el = w.get('select');
    expect(w.get('label').attributes('for')).toBe(el.attributes('id'));
    expect(el.classes()).toEqual(['eds-input', 'eds-input--md', 'eds-select']);
    expect(w.findAll('option').map((o) => [o.attributes('value'), o.text(), o.attributes('disabled') !== undefined])).toEqual([
      ['a', '가', false],
      ['b', '나', true],
      ['c', '다', false],
    ]);
  });

  it('고르면 update:modelValue, modelValue가 선택을 정한다', async () => {
    const w = mount(Select, { props: { label: '정렬', options, modelValue: 'c' } });
    expect((w.get('select').element as HTMLSelectElement).value).toBe('c');
    await w.get('select').setValue('a');
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['a']);
  });

  it('placeholder는 처음에 선택되는 비활성 빈 값 옵션이다', () => {
    const w = mount(Select, { props: { label: '정렬', options, placeholder: '선택하세요' } });
    const first = w.findAll('option')[0]!;
    expect(first.attributes('value')).toBe('');
    expect(first.attributes('disabled')).toBeDefined();
    expect(first.text()).toBe('선택하세요');
    expect((w.get('select').element as HTMLSelectElement).value).toBe('');
  });

  it('도움말·에러·hideLabel', () => {
    const w = mount(Select, { props: { label: '정렬', options, hideLabel: true, helperText: '기준', errorMessage: '오류' } });
    expect(w.get('select').attributes('aria-invalid')).toBe('true');
    expect(w.find('.eds-input-help').exists()).toBe(false);
    expect(w.get('select').attributes('aria-describedby')).toBe(w.get('.eds-input-error').attributes('id'));
    expect(w.get('label').classes()).toContain('eds-input-label--hidden');
  });

  it('rules: Form 제출을 막고 첫 오류에 포커스한다', async () => {
    const w = mount(Form, {
      slots: { default: () => [h(Select, { label: '분류', options, placeholder: '선택', rules: [rules.required('분류를 고르세요')] })] },
      attachTo: document.body,
    });
    await tick();
    await w.get('form').trigger('submit');
    await tick();
    expect(w.emitted('submit')).toBeUndefined();
    expect(w.text()).toContain('분류를 고르세요');
    expect(document.activeElement).toBe(w.get('select').element);
    w.unmount();
  });
});
