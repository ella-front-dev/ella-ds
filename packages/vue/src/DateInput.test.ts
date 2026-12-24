import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import { rules } from '@ella-ds/core';
import DateInput from './DateInput.vue';
import Form from './Form.vue';

const tick = () => new Promise((resolve) => setTimeout(resolve));

describe('EdsDateInput', () => {
  it('type=date, Input 클래스 + eds-date-input, label 연결', () => {
    const w = mount(DateInput, { props: { label: '시작일' } });
    const input = w.get('input');
    expect(input.attributes('type')).toBe('date');
    expect(input.classes()).toEqual(['eds-input', 'eds-input--md', 'eds-date-input']);
    expect(w.get('label').attributes('for')).toBe(input.attributes('id'));
  });

  it('min·max·disabled·required·size·class를 input에 붙인다', () => {
    const w = mount(DateInput, {
      props: { label: '시작일', min: '2026-01-01', max: '2026-12-31', size: 'sm' },
      attrs: { disabled: true, required: true, class: 'mine' },
    });
    const input = w.get('input');
    expect(input.attributes()).toMatchObject({ min: '2026-01-01', max: '2026-12-31' });
    expect(input.attributes('disabled')).toBeDefined();
    expect(input.attributes('required')).toBeDefined();
    expect(input.classes()).toEqual(['eds-input', 'eds-input--sm', 'eds-date-input', 'mine']);
  });

  it('v-model: YYYY-MM-DD 문자열', async () => {
    const w = mount(DateInput, { props: { label: '시작일', modelValue: '2026-12-23' } });
    expect((w.get('input').element as HTMLInputElement).value).toBe('2026-12-23');
    await w.get('input').setValue('2026-12-25');
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['2026-12-25']);
  });

  it('도움말·에러', () => {
    const w = mount(DateInput, { props: { label: '시작일', helperText: '오늘 이후', errorMessage: '날짜를 고르세요' } });
    const input = w.get('input');
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe(w.get('.eds-input-error').attributes('id'));
    expect(w.find('.eds-input-help').exists()).toBe(false);
  });

  it('rules: Form 제출을 막는다', async () => {
    const w = mount(Form, {
      slots: { default: () => [h(DateInput, { label: '시작일', rules: [rules.required('날짜를 고르세요')] })] },
      attachTo: document.body,
    });
    await tick();
    await w.get('form').trigger('submit');
    await tick();
    expect(w.emitted('submit')).toBeUndefined();
    expect(w.text()).toContain('날짜를 고르세요');
    w.unmount();
  });

  it('Input 전용 속성(counter·maxLength·type)은 전달하지 않는다', () => {
    const w = mount(DateInput, { props: { label: '시작일' }, attrs: { counter: true, maxLength: 3, type: 'text' } });
    expect(w.get('input').attributes('type')).toBe('date');
    expect(w.get('input').attributes('maxlength')).toBeUndefined();
    expect(w.find('.eds-input-meta').exists()).toBe(false);
  });
});
