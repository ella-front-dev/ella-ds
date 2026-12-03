import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Textarea from './Textarea.vue';

describe('Textarea', () => {
  it('label과 textarea를 연결하고 Input 클래스를 쓴다', () => {
    const w = mount(Textarea, { props: { label: '메모' } });
    const el = w.get('textarea');
    expect(w.get('label').attributes('for')).toBe(el.attributes('id'));
    expect(el.classes()).toEqual(['eds-input', 'eds-input--md', 'eds-textarea']);
  });

  it('도움말·에러를 연결하고 에러가 도움말을 대체한다', async () => {
    const w = mount(Textarea, { props: { label: '메모', helperText: '200자 이내' } });
    const el = w.get('textarea');
    expect(el.attributes('aria-describedby')).toBe(w.get('.eds-input-help').attributes('id'));
    await w.setProps({ errorMessage: '너무 깁니다' });
    expect(el.attributes('aria-invalid')).toBe('true');
    expect(w.find('.eds-input-help').exists()).toBe(false);
    expect(el.attributes('aria-describedby')).toBe(w.get('.eds-input-error').attributes('id'));
  });

  it('v-model, hideLabel, rows 전달', async () => {
    const w = mount(Textarea, { props: { label: '메모', hideLabel: true }, attrs: { rows: 6 } });
    expect(w.get('label').classes()).toContain('eds-input-label--hidden');
    expect(w.get('textarea').attributes('rows')).toBe('6');
    await w.get('textarea').setValue('a');
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['a']);
  });

  it('사용자가 준 aria-describedby를 도움말이 없을 때 덮지 않는다', () => {
    const w = mount(Textarea, { props: { label: '메모' }, attrs: { 'aria-describedby': 'outer' } });
    expect(w.get('textarea').attributes('aria-describedby')).toBe('outer');
  });
});
