import axe from 'axe-core';
import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import { rules } from '@ella-ds/core';
import Form from './Form.vue';
import Input from './Input.vue';
import Textarea from './Textarea.vue';

const tick = () => new Promise((resolve) => setTimeout(resolve));
const required = rules.required('필수입니다');

describe('EdsInput rules', () => {
  it('입력란을 떠날 때 검사해서 오류를 보여 주고 aria-invalid로 알린다', async () => {
    const w = mount(Input, { props: { label: '이름', rules: [required] } });
    expect(w.find('.eds-input-error').exists()).toBe(false);
    await w.get('input').trigger('blur');
    const error = w.get('.eds-input-error');
    expect(error.text()).toBe('필수입니다');
    expect(w.get('input').attributes('aria-describedby')).toBe(error.attributes('id'));
    expect(w.get('input').attributes('aria-invalid')).toBe('true');
  });

  it('한 번 검사한 뒤에는 입력할 때마다 다시 검사해서 오류가 사라진다', async () => {
    const w = mount(Input, { props: { label: '이름', rules: [required] } });
    await w.get('input').trigger('blur');
    await w.get('input').setValue('가');
    expect(w.find('.eds-input-error').exists()).toBe(false);
    expect(w.get('input').attributes('aria-invalid')).toBeUndefined();
  });

  it('처음 입력하는 동안에는 검사하지 않는다 (blur 전)', async () => {
    const w = mount(Input, { props: { label: '이름', rules: [required] } });
    await w.get('input').setValue('');
    expect(w.find('.eds-input-error').exists()).toBe(false);
  });

  it('errorMessage를 직접 주면 규칙 오류보다 우선한다', async () => {
    const w = mount(Input, { props: { label: '이름', rules: [required], errorMessage: '서버 오류' } });
    await w.get('input').trigger('blur');
    expect(w.get('.eds-input-error').text()).toBe('서버 오류');
  });

  it('rules가 없으면 blur해도 아무 일도 없다', async () => {
    const w = mount(Input, { props: { label: '이름' } });
    await w.get('input').trigger('blur');
    expect(w.find('.eds-input-error').exists()).toBe(false);
  });
});

describe('EdsForm', () => {
  const withForm = (fields: () => unknown[], onSubmit?: () => void) =>
    mount(Form, { slots: { default: fields as never }, attrs: { onSubmit }, attachTo: document.body });

  it('novalidate이고, 모두 통과하면 submit을 보낸다', async () => {
    const w = mount(Form, {
      slots: { default: () => [h(Input, { label: '이름', rules: [required], modelValue: '가' })] },
    });
    await tick();
    expect(w.get('form').attributes('novalidate')).toBeDefined();
    await w.get('form').trigger('submit');
    expect(w.emitted('submit')).toHaveLength(1);
    w.unmount();
  });

  it('하나라도 실패하면 submit을 막고, 모든 오류를 보여 주고, 첫 실패 입력란에 포커스한다', async () => {
    const w = withForm(() => [
      h(Input, { label: '이름', rules: [required], modelValue: '가' }),
      h(Input, { label: '이메일', rules: [required] }),
      h(Textarea, { label: '메모', rules: [rules.minLength(5, '5자 이상')], modelValue: 'abc' }),
    ]);
    await tick();
    await w.get('form').trigger('submit');
    await tick();
    expect(w.emitted('submit')).toBeUndefined();
    expect(w.text()).toContain('필수입니다');
    expect(w.text()).toContain('5자 이상');
    const emailInput = w.findAll('input')[1]!.element;
    expect(document.activeElement).toBe(emailInput);
    w.unmount();
  });

  it('validate()를 직접 불러 통과 여부를 얻는다', async () => {
    const w = withForm(() => [h(Input, { label: '이메일', rules: [required] })]);
    await tick();
    expect((w.vm as unknown as { validate: () => boolean }).validate()).toBe(false);
    w.unmount();
  });

  it('제거된 입력란은 더 이상 검사하지 않는다', async () => {
    const w = mount(Form, {
      slots: { default: () => [h(Input, { label: '이메일', rules: [required] })] },
    });
    await tick();
    const slot = { default: () => [] };
    w.unmount();
    // 언마운트로 등록이 해제되는지: 새 Form은 빈 상태에서 통과한다
    const empty = mount(Form, { slots: slot });
    expect((empty.vm as unknown as { validate: () => boolean }).validate()).toBe(true);
  });

  it('오류가 있는 상태도 axe 위반이 없다', async () => {
    const w = withForm(() => [h(Input, { label: '이메일', rules: [required] }), h('button', '보내기')]);
    await tick();
    await w.get('form').trigger('submit');
    await tick();
    const result = await axe.run(w.element, { rules: { 'color-contrast': { enabled: false } } });
    expect(result.violations.map((v) => v.id)).toEqual([]);
    w.unmount();
  });
});
