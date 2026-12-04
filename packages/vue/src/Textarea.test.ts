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

  it('counter: 현재 글자 수/최대 글자 수를 aria-hidden으로 보여주고 maxlength를 건다', () => {
    const w = mount(Textarea, { props: { label: 'x', modelValue: 'abc', counter: true, maxLength: 10 } });
    const counter = w.get('.eds-input-counter');
    expect(counter.text()).toBe('3/10');
    expect(counter.attributes('aria-hidden')).toBe('true');
    expect(w.get('textarea').attributes('maxlength')).toBe('10');
  });

  it('counter는 도움말과 같은 줄(eds-input-meta)에 놓인다', () => {
    const w = mount(Textarea, { props: { label: 'x', helperText: '도움말', counter: true } });
    expect(w.get('.eds-input-meta').findAll('p').map((p) => p.classes()[0])).toEqual(['eds-input-help', 'eds-input-counter']);
  });

  it('counter를 안 쓰고 도움말도 없으면 meta 줄을 그리지 않는다', () => {
    expect(mount(Textarea, { props: { label: 'x' } }).find('.eds-input-meta').exists()).toBe(false);
  });

  it('trim: 내보내는 값에서 앞뒤 공백을 뺀다', async () => {
    const w = mount(Textarea, { props: { label: 'x', modelValue: '', trim: true } });
    await w.get('textarea').setValue('  안녕 하세요  ');
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['안녕 하세요']);
  });

  it('trim: 입력 중에는 가운데 공백을 지우지 않고, 떠날 때 화면 값도 정리한다', async () => {
    const w = mount(Textarea, { props: { label: 'x', modelValue: '', trim: true } });
    const el = w.get('textarea');
    await el.setValue('a ');
    expect((el.element as HTMLTextAreaElement).value).toBe('a ');
    await el.trigger('blur');
    expect((el.element as HTMLTextAreaElement).value).toBe('a');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['a']);
  });

  it('trim을 안 쓰면 값을 그대로 내보낸다', async () => {
    const w = mount(Textarea, { props: { label: 'x', modelValue: '' } });
    await w.get('textarea').setValue(' a ');
    expect(w.emitted('update:modelValue')?.[0]).toEqual([' a ']);
  });
});
