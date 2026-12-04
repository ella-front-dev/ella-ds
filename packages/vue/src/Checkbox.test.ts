import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Checkbox from './Checkbox.vue';

describe('Checkbox', () => {
  it('label과 checkbox를 연결한다', () => {
    const w = mount(Checkbox, { props: { label: '다시 보지 않기' } });
    expect(w.get('label').attributes('for')).toBe(w.get('input').attributes('id'));
    expect(w.get('input').attributes('type')).toBe('checkbox');
  });

  it('v-model: 토글하면 boolean을 내보낸다', async () => {
    const w = mount(Checkbox, { props: { label: 'x', modelValue: false } });
    await w.get('input').setValue(true);
    expect(w.emitted('update:modelValue')?.[0]).toEqual([true]);
  });

  it('modelValue를 checked에 반영한다', () => {
    const w = mount(Checkbox, { props: { label: 'x', modelValue: true } });
    expect((w.get('input').element as HTMLInputElement).checked).toBe(true);
  });

  it('에러는 도움말을 대체하고 aria-invalid·describedby로 연결된다', () => {
    const w = mount(Checkbox, { props: { label: 'x', helperText: '도움말', errorMessage: '동의해 주세요' } });
    expect(w.find('.eds-input-help').exists()).toBe(false);
    const input = w.get('input');
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe(w.get('.eds-input-error').attributes('id'));
  });

  it('disabled 같은 나머지 속성은 input에 붙는다', () => {
    const w = mount(Checkbox, { props: { label: 'x' }, attrs: { disabled: true } });
    expect(w.get('input').attributes('disabled')).toBeDefined();
  });
});
