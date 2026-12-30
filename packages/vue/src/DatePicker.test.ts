import { mount } from '@vue/test-utils';
import { h, nextTick, ref } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getInputLabelClassName, rules } from '@ella-ds/core';
import DatePicker from './DatePicker.vue';
import Form from './Form.vue';

const tick = () => new Promise((resolve) => setTimeout(resolve));
const mounted: { unmount: () => void }[] = [];
function setup(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) {
  const w = mount(DatePicker, { props: { label: '시작일', id: 'dp', ...props }, attrs, attachTo: document.body });
  mounted.push(w);
  return w;
}
async function openCalendar(w: ReturnType<typeof setup>) {
  await w.get('.eds-date-picker__toggle').trigger('click');
  await nextTick();
}
const focused = () => document.activeElement as HTMLElement;
async function key(w: ReturnType<typeof setup>, k: string, shiftKey = false) {
  focused().dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey, bubbles: true, cancelable: true }));
  await nextTick();
  await nextTick();
  return w;
}

// 오늘을 2026-12-29로 고정한다. 시계를 멈추는 가짜 타이머는 Vue의 이벤트 시각 비교(버블링된 핸들러 무시)를 깨서
// new Date()만 바꾸고 Date.now는 그대로 흐르게 둔다
const RealDate = Date;
class FixedDate extends RealDate {
  constructor(...args: unknown[]) {
    if (args.length === 0) super(2026, 11, 29, 12);
    else super(...(args as [number]));
  }
}
beforeEach(() => {
  vi.stubGlobal('Date', FixedDate);
});
afterEach(() => {
  vi.unstubAllGlobals();
  mounted.splice(0).forEach((w) => w.unmount());
});

describe('EdsDatePicker 닫힌 상태', () => {
  it('구조·클래스·aria를 그린다', () => {
    const w = setup({}, { class: 'extra', name: 'start' });
    expect(w.classes()).toEqual(['eds-input-field', 'eds-date-picker']);
    expect(w.get('label').attributes('for')).toBe('dp-input');
    const input = w.get('input');
    expect(input.classes()).toEqual(['eds-input', 'eds-input--md', 'eds-date-picker__input', 'extra']);
    expect(input.attributes()).toMatchObject({ id: 'dp-input', type: 'text', inputmode: 'numeric', autocomplete: 'off', placeholder: 'YYYY-MM-DD', name: 'start' });
    const toggle = w.get('.eds-date-picker__toggle');
    expect(toggle.attributes()).toMatchObject({ type: 'button', 'aria-label': '달력 열기', 'aria-haspopup': 'dialog', 'aria-expanded': 'false' });
    expect(toggle.attributes('aria-controls')).toBeUndefined();
    expect(w.find('[role="dialog"]').exists()).toBe(false);
  });

  it('hideLabel과 size', () => {
    const w = setup({ hideLabel: true, size: 'sm' });
    expect(w.get('label').attributes('class')).toBe(getInputLabelClassName({ hidden: true }));
    expect(w.get('input').classes()).toContain('eds-input--sm');
  });
});

describe('EdsDatePicker 달력', () => {
  it('버튼으로 열면 대화상자와 선택 칸에 포커스하고 오늘을 표시한다', async () => {
    const w = setup({ modelValue: '2026-12-10' });
    await openCalendar(w);
    const dialog = w.get('[role="dialog"]');
    expect(dialog.attributes()).toMatchObject({ id: 'dp-dialog', 'aria-modal': 'true', 'aria-labelledby': 'dp-heading' });
    const toggle = w.get('.eds-date-picker__toggle');
    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(toggle.attributes('aria-controls')).toBe('dp-dialog');
    expect(w.get('#dp-heading').text()).toBe('2026년 12월');
    expect(focused().dataset.date).toBe('2026-12-10');
    expect(focused().getAttribute('aria-selected')).toBe('true');
    expect(w.get('[data-date="2026-12-29"]').attributes('aria-current')).toBe('date');
    expect(w.get('[data-date="2026-12-11"]').attributes('aria-selected')).toBeUndefined();
    expect(w.findAll('th')).toHaveLength(7);
    expect(w.get('th').attributes('abbr')).toBe('일요일');
  });

  it('값이 없으면 오늘에 포커스하고, 다시 누르면 닫힌다', async () => {
    const w = setup();
    await openCalendar(w);
    expect(focused().dataset.date).toBe('2026-12-29');
    await openCalendar(w);
    expect(w.find('[role="dialog"]').exists()).toBe(false);
  });

  it('키보드로 옮기고 달을 넘기며, Enter로 고르면 값을 내보내고 닫는다', async () => {
    const w = setup({ modelValue: '2026-12-29' });
    await openCalendar(w);
    await key(w, 'ArrowRight');
    expect(focused().dataset.date).toBe('2026-12-30');
    await key(w, 'ArrowLeft');
    await key(w, 'ArrowUp');
    expect(focused().dataset.date).toBe('2026-12-22');
    await key(w, 'ArrowDown');
    await key(w, 'Home');
    expect(focused().dataset.date).toBe('2026-12-27');
    await key(w, 'End');
    expect(focused().dataset.date).toBe('2027-01-02');
    expect(w.get('#dp-heading').text()).toBe('2027년 1월');
    await key(w, 'PageUp');
    expect(focused().dataset.date).toBe('2026-12-02');
    await key(w, 'PageDown', true);
    expect(focused().dataset.date).toBe('2027-12-02');
    await key(w, 'PageUp', true);
    await key(w, 'Enter');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['2026-12-02']);
    expect(w.find('[role="dialog"]').exists()).toBe(false);
    expect(focused()).toBe(w.get('.eds-date-picker__toggle').element);
  });

  it('Space로도 고르고, 칸 클릭으로도 고른다', async () => {
    const w = setup({ defaultValue: '2026-12-01' });
    await openCalendar(w);
    await key(w, ' ');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['2026-12-01']);
    await openCalendar(w);
    await w.get('[data-date="2026-12-15"]').trigger('click');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['2026-12-15']);
    expect((w.get('input').element as HTMLInputElement).value).toBe('2026-12-15');
  });

  it('Esc로 닫고 버튼에 포커스한다', async () => {
    const w = setup();
    await openCalendar(w);
    await key(w, 'Escape');
    expect(w.find('[role="dialog"]').exists()).toBe(false);
    expect(focused()).toBe(w.get('.eds-date-picker__toggle').element);
  });

  it('바깥을 누르면 닫히고, 안쪽을 누르면 그대로다', async () => {
    const w = setup();
    await openCalendar(w);
    w.get('.eds-date-picker__heading').element.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await nextTick();
    expect(w.find('[role="dialog"]').exists()).toBe(true);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await nextTick();
    expect(w.find('[role="dialog"]').exists()).toBe(false);
  });

  it('Tab은 대화상자 안에서만 돈다', async () => {
    const w = setup();
    await openCalendar(w);
    await key(w, 'Tab');
    expect(focused()).toBe(w.get('.eds-date-picker__nav--prev').element);
    await key(w, 'Tab', true);
    expect(focused().dataset.date).toBe('2026-12-29');
    await key(w, 'Tab', true);
    expect(focused()).toBe(w.get('.eds-date-picker__nav--next').element);
  });

  it('이전·다음 달 버튼', async () => {
    const w = setup({ modelValue: '2026-12-29' });
    await openCalendar(w);
    await w.get('.eds-date-picker__nav--prev').trigger('click');
    expect(w.get('#dp-heading').text()).toBe('2026년 11월');
    expect(w.get('[tabindex="0"]').attributes('data-date')).toBe('2026-11-29');
    await w.get('.eds-date-picker__nav--next').trigger('click');
    await w.get('.eds-date-picker__nav--next').trigger('click');
    expect(w.get('#dp-heading').text()).toBe('2027년 1월');
  });

  it('범위 끝에서는 이전·다음 달 버튼이 aria-disabled이고 눌러도 달이 그대로다', async () => {
    const w = setup({ modelValue: '2026-12-15', min: '2026-12-10', max: '2027-01-20' });
    await openCalendar(w);
    const prev = w.get('.eds-date-picker__nav--prev');
    expect(prev.attributes('aria-disabled')).toBe('true');
    expect(w.get('.eds-date-picker__nav--next').attributes('aria-disabled')).toBeUndefined();
    await prev.trigger('click');
    expect(w.get('#dp-heading').text()).toBe('2026년 12월');
    await w.get('.eds-date-picker__nav--next').trigger('click');
    expect(w.get('#dp-heading').text()).toBe('2027년 1월');
    expect(w.get('.eds-date-picker__nav--next').attributes('aria-disabled')).toBe('true');
    expect(w.get('.eds-date-picker__nav--prev').attributes('aria-disabled')).toBeUndefined();
  });

  it('min·max: 막힌 칸은 aria-disabled이고 고를 수 없으며, 키 이동은 범위에서 멈춘다', async () => {
    const w = setup({ min: '2026-12-10', max: '2026-12-31' });
    await openCalendar(w);
    const blocked = w.get('[data-date="2026-12-05"]');
    expect(blocked.attributes('aria-disabled')).toBe('true');
    expect(blocked.classes()).toContain('eds-date-picker__day--disabled');
    await blocked.trigger('click');
    expect(w.emitted('update:modelValue')).toBeUndefined();
    await key(w, 'PageDown');
    expect(focused().dataset.date).toBe('2026-12-31');
    await key(w, 'PageUp');
    expect(focused().dataset.date).toBe('2026-12-10');
    await w.get('.eds-date-picker__nav--next').trigger('click');
    expect(w.get('#dp-heading').text()).toBe('2026년 12월');
  });

  it('min보다 이른 값은 Enter로 고를 수 없다 (초기 포커스가 범위 밖일 일은 없지만 값이 막힌 날일 때)', async () => {
    const w = setup({ min: '2026-12-10', modelValue: '2026-12-05' });
    await openCalendar(w);
    expect(focused().dataset.date).toBe('2026-12-10');
    expect(w.get('[data-date="2026-12-05"]').attributes('aria-selected')).toBe('true');
  });

  it('labels 일부를 바꾼다', async () => {
    const w = setup({ labels: { openCalendar: 'Open', prevMonth: 'Prev' } });
    expect(w.get('.eds-date-picker__toggle').attributes('aria-label')).toBe('Open');
    await openCalendar(w);
    expect(w.get('.eds-date-picker__nav--prev').attributes('aria-label')).toBe('Prev');
    expect(w.get('.eds-date-picker__nav--next').attributes('aria-label')).toBe('다음 달');
  });

  it('disabled면 입력란과 버튼이 막혀 열리지 않는다', async () => {
    const w = setup({ disabled: true });
    expect(w.get('input').attributes('disabled')).toBeDefined();
    expect(w.get('.eds-date-picker__toggle').attributes('disabled')).toBeDefined();
    await openCalendar(w);
    expect(w.find('[role="dialog"]').exists()).toBe(false);
  });
});

describe('EdsDatePicker 입력', () => {
  it('입력은 그대로 내보내고, blur에서 YYYY-MM-DD로 정리한다', async () => {
    const w = setup();
    await w.get('input').setValue('20261229');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['20261229']);
    await w.get('input').trigger('blur');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['2026-12-29']);
    expect((w.get('input').element as HTMLInputElement).value).toBe('2026-12-29');
  });

  it('없는 날짜는 blur에서 오류와 aria-invalid', async () => {
    const w = setup();
    await w.get('input').setValue('2026-02-30');
    await w.get('input').trigger('blur');
    const error = w.get('.eds-input-error');
    expect(error.text()).toBe('날짜를 YYYY-MM-DD 형식으로 입력하세요.');
    expect(w.get('input').attributes('aria-invalid')).toBe('true');
    expect(w.get('input').attributes('aria-describedby')).toBe(error.attributes('id'));
  });

  it('범위 밖이면 outOfRange 문구', async () => {
    const w = setup({ max: '2026-12-01' });
    await w.get('input').setValue('2026-12-29');
    await w.get('input').trigger('blur');
    expect(w.get('.eds-input-error').text()).toBe('고를 수 없는 날짜입니다.');
  });

  it('rules required가 동작하고, 달력으로 고르면 다시 검사해서 오류가 사라진다', async () => {
    const w = setup({ rules: [rules.required('필수입니다')] });
    await w.get('input').trigger('blur');
    expect(w.get('.eds-input-error').text()).toBe('필수입니다');
    await openCalendar(w);
    await key(w, 'Enter');
    await nextTick();
    expect(w.find('.eds-input-error').exists()).toBe(false);
  });

  it('errorMessage가 우선하고, helperText를 보여 준다', async () => {
    const help = setup({ helperText: '오늘 이후' });
    expect(help.get('.eds-input-help').text()).toBe('오늘 이후');
    expect(help.get('input').attributes('aria-describedby')).toBe(help.get('.eds-input-help').attributes('id'));
    const w = setup({ errorMessage: '서버 오류', rules: [rules.required('필수입니다')] });
    await w.get('input').trigger('blur');
    expect(w.get('.eds-input-error').text()).toBe('서버 오류');
  });
});

describe('EdsDatePicker 제어·비제어', () => {
  it('비제어: defaultValue로 시작하고 내부 상태가 바뀐다', async () => {
    const w = setup({ defaultValue: '2026-12-01' });
    expect((w.get('input').element as HTMLInputElement).value).toBe('2026-12-01');
    await openCalendar(w);
    await key(w, 'ArrowRight');
    await key(w, 'Enter');
    expect((w.get('input').element as HTMLInputElement).value).toBe('2026-12-02');
  });

  it('제어: v-model 값이 정본이다', async () => {
    const value = ref('2026-12-01');
    const w = mount(() => h(DatePicker, { label: '시작일', modelValue: value.value, 'onUpdate:modelValue': (v: string) => (value.value = v) }), { attachTo: document.body });
    mounted.push(w);
    await w.get('.eds-date-picker__toggle').trigger('click');
    await nextTick();
    await w.get('[data-date="2026-12-20"]').trigger('click');
    expect(value.value).toBe('2026-12-20');
    expect((w.get('input').element as HTMLInputElement).value).toBe('2026-12-20');
    value.value = '2026-12-05';
    await nextTick();
    expect((w.get('input').element as HTMLInputElement).value).toBe('2026-12-05');
  });

  it('제어 값을 부모가 안 바꾸면 고정된다', async () => {
    const w = setup({ modelValue: '2026-12-01' });
    await openCalendar(w);
    await w.get('[data-date="2026-12-20"]').trigger('click');
    expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['2026-12-20']);
    expect((w.get('input').element as HTMLInputElement).value).toBe('2026-12-01');
  });
});

describe('EdsDatePicker Form', () => {
  it('제출할 때 검사하고, 실패하면 submit을 막고 입력란에 포커스한다', async () => {
    const onSubmit = vi.fn();
    const w = mount(Form, {
      slots: { default: () => [h(DatePicker, { label: '시작일', rules: [rules.required('필수입니다')] })] },
      attrs: { onSubmit },
      attachTo: document.body,
    });
    mounted.push(w);
    await w.get('form').trigger('submit');
    await tick();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(w.get('.eds-input-error').text()).toBe('필수입니다');
    expect(document.activeElement).toBe(w.get('input').element);
  });
});
