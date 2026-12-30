import { mount } from '@vue/test-utils';
import { h, nextTick, ref } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getInputLabelClassName } from '@ella-ds/core';
import DateRangePicker from './DateRangePicker.vue';
import Form from './Form.vue';
import type { DateRangeValue } from './types';

const tick = () => new Promise((resolve) => setTimeout(resolve));
const mounted: { unmount: () => void }[] = [];
function setup(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) {
  const w = mount(DateRangePicker, { props: { label: '기간', id: 'dr', ...props }, attrs, attachTo: document.body });
  mounted.push(w);
  return w;
}
async function openCalendar(w: ReturnType<typeof setup>) {
  await w.get('.eds-date-range__toggle').trigger('click');
  await nextTick();
}
const focused = () => document.activeElement as HTMLElement;
async function key(w: ReturnType<typeof setup>, k: string, shiftKey = false) {
  focused().dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey, bubbles: true, cancelable: true }));
  await nextTick();
  await nextTick();
  return w;
}
const startInput = (w: ReturnType<typeof setup>) => w.get('#dr-start');
const endInput = (w: ReturnType<typeof setup>) => w.get('#dr-end');
const last = (w: ReturnType<typeof setup>) => w.emitted('update:modelValue')?.at(-1);

// 오늘을 2026-12-29로 고정한다 (DatePicker.test.ts와 같은 방식: new Date()만 바꾸고 Date.now는 그대로)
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

describe('EdsDateRangePicker 닫힌 상태', () => {
  it('fieldset·legend·두 입력란·버튼을 그린다', () => {
    const w = setup({ startName: 'from', endName: 'to' }, { class: 'extra', 'data-x': '1' });
    expect(w.element.tagName).toBe('FIELDSET');
    expect(w.classes()).toEqual(['eds-date-range', 'extra']);
    expect(w.attributes('data-x')).toBe('1');
    expect(w.attributes('disabled')).toBeUndefined();
    expect(w.get('legend').attributes('class')).toBe('eds-input-label eds-date-range__legend');
    expect(w.get('legend').text()).toBe('기간');
    const labels = w.findAll('label.eds-date-range__label');
    expect(labels.map((l) => [l.text(), l.attributes('for')])).toEqual([['시작일', 'dr-start'], ['종료일', 'dr-end']]);
    expect(startInput(w).classes()).toEqual(['eds-input', 'eds-input--md', 'eds-date-range__input']);
    expect(startInput(w).attributes()).toMatchObject({ type: 'text', inputmode: 'numeric', autocomplete: 'off', placeholder: 'YYYY-MM-DD', name: 'from' });
    expect(endInput(w).attributes('name')).toBe('to');
    expect(startInput(w).attributes('aria-describedby')).toBeUndefined();
    expect(w.get('.eds-date-range__separator').attributes('aria-hidden')).toBe('true');
    const toggle = w.get('.eds-date-range__toggle');
    expect(toggle.classes()).toEqual(['eds-date-picker__toggle', 'eds-date-range__toggle']);
    expect(toggle.attributes()).toMatchObject({ type: 'button', 'aria-label': '기간 달력 열기', 'aria-haspopup': 'dialog', 'aria-expanded': 'false' });
    expect(toggle.attributes('aria-controls')).toBeUndefined();
    expect(w.find('[role="dialog"]').exists()).toBe(false);
    expect(w.find('input[type="checkbox"]').exists()).toBe(false);
  });

  it('allowIndefinite면 무기한 체크박스, hideLabel·size', () => {
    const w = setup({ allowIndefinite: true, hideLabel: true, size: 'sm' });
    const box = w.get('.eds-date-range__indefinite');
    expect(box.classes()).toEqual(['eds-checkbox-field', 'eds-date-range__indefinite']);
    expect(box.get('label').attributes('for')).toBe('dr-indefinite');
    expect(box.get('input').attributes('id')).toBe('dr-indefinite');
    expect(box.get('.eds-checkbox-text').text()).toBe('무기한');
    expect(w.get('legend').attributes('class')).toBe(`${getInputLabelClassName({ hidden: true })} eds-date-range__legend`);
    expect(startInput(w).classes()).toContain('eds-input--sm');
  });

  it('helperText는 두 입력란의 aria-describedby', () => {
    const w = setup({ helperText: '도움말' });
    expect(w.get('.eds-input-help').attributes('id')).toBe('dr-help');
    expect(startInput(w).attributes('aria-describedby')).toBe('dr-help');
    expect(endInput(w).attributes('aria-describedby')).toBe('dr-help');
  });
});

describe('EdsDateRangePicker 달력', () => {
  it('시작일 → 종료일을 눌러 기간을 고른다', async () => {
    const w = setup();
    await openCalendar(w);
    expect(w.get('.eds-date-range__toggle').attributes('aria-controls')).toBe('dr-dialog');
    expect(focused().dataset.date).toBe('2026-12-29');
    const status = w.get('#dr-status');
    expect(status.attributes('aria-live')).toBe('polite');
    expect(status.text()).toBe('시작일을 고르세요.');
    await w.get('[data-date="2026-12-10"]').trigger('click');
    await nextTick();
    expect(w.get('#dr-status').text()).toContain('종료일을 고르세요.');
    const start = w.get('[data-date="2026-12-10"]');
    expect(start.attributes('aria-selected')).toBe('true');
    // 포커스가 시작일 칸에 있어도 그 칸을 임시 종료일로 읽지 않는다
    expect(start.attributes('aria-label')).toBe('2026년 12월 10일 목요일, 시작일');
    expect(start.classes()).not.toContain('eds-date-range__day--end');
    expect(start.classes()).toContain('eds-date-range__day--start');
    expect(focused().dataset.date).toBe('2026-12-10');
    expect(w.find('[role="dialog"]').exists()).toBe(true);
    expect(w.emitted('update:modelValue')).toBeUndefined();
    await w.get('[data-date="2026-12-15"]').trigger('click');
    expect(last(w)).toEqual([{ start: '2026-12-10', end: '2026-12-15' }]);
    expect(w.find('[role="dialog"]').exists()).toBe(false);
    expect(focused()).toBe(w.get('.eds-date-range__toggle').element);
    expect((startInput(w).element as HTMLInputElement).value).toBe('2026-12-10');
    expect((endInput(w).element as HTMLInputElement).value).toBe('2026-12-15');
  });

  it('preview: 시작일 뒤 다른 칸에 마우스를 올리면 사이 칸을 칠한다', async () => {
    const w = setup();
    await openCalendar(w);
    await w.get('[data-date="2026-12-10"]').trigger('click');
    await w.get('[data-date="2026-12-14"]').trigger('mouseenter');
    expect(w.get('[data-date="2026-12-12"]').classes()).toContain('eds-date-range__day--in-range');
    expect(w.get('[data-date="2026-12-14"]').classes()).toContain('eds-date-range__day--end');
    await w.get('table').trigger('mouseleave');
    // 마우스가 나가면 포커스 칸(시작일)이 preview라 사이 칸이 없다
    expect(w.get('[data-date="2026-12-12"]').classes()).not.toContain('eds-date-range__day--in-range');
  });

  it('종료일 차례에 앞 날짜를 누르면 새 시작일이 된다', async () => {
    const w = setup();
    await openCalendar(w);
    await w.get('[data-date="2026-12-10"]').trigger('click');
    await w.get('[data-date="2026-12-05"]').trigger('click');
    expect(w.find('[role="dialog"]').exists()).toBe(true);
    expect(w.get('[data-date="2026-12-05"]').classes()).toContain('eds-date-range__day--start');
    expect(w.get('[data-date="2026-12-10"]').attributes('aria-selected')).toBeUndefined();
    await w.get('[data-date="2026-12-08"]').trigger('click');
    expect(last(w)).toEqual([{ start: '2026-12-05', end: '2026-12-08' }]);
  });

  it('키보드: 화살표로 옮기고 Enter 두 번으로 고른다', async () => {
    const w = setup();
    await openCalendar(w);
    await key(w, 'ArrowLeft');
    await key(w, 'Enter');
    expect(focused().dataset.date).toBe('2026-12-28');
    await key(w, 'ArrowRight');
    await key(w, 'ArrowRight');
    expect(w.get('[data-date="2026-12-29"]').classes()).toContain('eds-date-range__day--in-range');
    await key(w, 'Enter');
    expect(last(w)).toEqual([{ start: '2026-12-28', end: '2026-12-30' }]);
    expect(focused()).toBe(w.get('.eds-date-range__toggle').element);
  });

  it('Esc는 고르던 것을 버리고 값을 그대로 둔다', async () => {
    const w = setup({ defaultValue: { start: '2026-12-01', end: '2026-12-03' } });
    await openCalendar(w);
    expect(w.get('[data-date="2026-12-02"]').attributes('aria-selected')).toBe('true');
    await key(w, 'ArrowRight');
    await key(w, 'Enter');
    await key(w, 'Escape');
    expect(w.find('[role="dialog"]').exists()).toBe(false);
    expect(w.emitted('update:modelValue')).toBeUndefined();
    expect(focused()).toBe(w.get('.eds-date-range__toggle').element);
    await openCalendar(w);
    expect(w.get('#dr-status').text()).toBe('시작일을 고르세요.');
    expect(w.get('[data-date="2026-12-03"]').classes()).toContain('eds-date-range__day--end');
  });

  it('바깥을 누르면 닫힌다', async () => {
    const w = setup();
    await openCalendar(w);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await nextTick();
    expect(w.find('[role="dialog"]').exists()).toBe(false);
  });

  it('min·max: 막힌 칸은 고를 수 없고 이전 달 버튼이 aria-disabled', async () => {
    const w = setup({ min: '2026-12-10', max: '2026-12-31' });
    await openCalendar(w);
    const blocked = w.get('[data-date="2026-12-05"]');
    expect(blocked.attributes('aria-disabled')).toBe('true');
    expect(blocked.classes()).toContain('eds-date-picker__day--disabled');
    await blocked.trigger('click');
    expect(w.get('#dr-status').text()).toBe('시작일을 고르세요.');
    expect(w.get('.eds-date-picker__nav--prev').attributes('aria-disabled')).toBe('true');
  });
});

describe('EdsDateRangePicker 무기한', () => {
  it('체크하면 end null·종료일 막힘, 달력에서 시작일만 고르면 끝, 해제하면 종료일 복원', async () => {
    const w = setup({ allowIndefinite: true, required: true, defaultValue: { start: '2026-12-01', end: '2026-12-20' } });
    await w.get('input[type="checkbox"]').setValue(true);
    expect(last(w)).toEqual([{ start: '2026-12-01', end: null }]);
    expect(endInput(w).attributes('disabled')).toBeDefined();
    expect(endInput(w).attributes('required')).toBeUndefined();
    expect(startInput(w).attributes('required')).toBeDefined();
    expect((endInput(w).element as HTMLInputElement).value).toBe('');
    await openCalendar(w);
    await w.get('[data-date="2026-12-05"]').trigger('click');
    expect(last(w)).toEqual([{ start: '2026-12-05', end: null }]);
    expect(w.find('[role="dialog"]').exists()).toBe(false);
    await w.get('input[type="checkbox"]').setValue(false);
    expect(last(w)).toEqual([{ start: '2026-12-05', end: '2026-12-20' }]);
    expect(endInput(w).attributes('disabled')).toBeUndefined();
  });
});

describe('EdsDateRangePicker 입력', () => {
  it('입력은 그대로 내보내고 blur에서 정리한다', async () => {
    const w = setup();
    await startInput(w).setValue('20261210');
    expect(last(w)).toEqual([{ start: '20261210', end: '' }]);
    await startInput(w).trigger('blur');
    expect(last(w)).toEqual([{ start: '2026-12-10', end: '' }]);
    expect((startInput(w).element as HTMLInputElement).value).toBe('2026-12-10');
    expect(w.find('.eds-input-error').exists()).toBe(false);
  });

  it('종료일이 시작일보다 앞이면 outOfOrder, 종료일만 aria-invalid, 고치면 사라진다', async () => {
    const w = setup({ helperText: '도움말' });
    await startInput(w).setValue('2026-12-10');
    await endInput(w).setValue('2026-12-05');
    await endInput(w).trigger('blur');
    await nextTick();
    const error = w.get('.eds-input-error');
    expect(error.text()).toBe('종료일은 시작일 이후여야 합니다.');
    expect(error.attributes('id')).toBe('dr-error');
    expect(endInput(w).attributes('aria-invalid')).toBe('true');
    expect(startInput(w).attributes('aria-invalid')).toBeUndefined();
    expect(startInput(w).attributes('aria-describedby')).toBe('dr-error');
    expect(w.find('.eds-input-help').exists()).toBe(false);
    await endInput(w).setValue('2026-12-15');
    await nextTick();
    expect(w.find('.eds-input-error').exists()).toBe(false);
  });

  it('required면 비었을 때 required 문구', async () => {
    const w = setup({ required: true });
    await startInput(w).trigger('blur');
    await nextTick();
    expect(w.get('.eds-input-error').text()).toBe('기간을 입력하세요.');
    expect(startInput(w).attributes('aria-invalid')).toBe('true');
  });

  it('errorMessage가 우선하고 두 입력란 모두 aria-invalid', async () => {
    const w = setup({ errorMessage: '서버 오류', required: true });
    await startInput(w).trigger('blur');
    await nextTick();
    expect(w.get('.eds-input-error').text()).toBe('서버 오류');
    expect(startInput(w).attributes('aria-invalid')).toBe('true');
    expect(endInput(w).attributes('aria-invalid')).toBe('true');
  });
});

describe('EdsDateRangePicker 제어·비제어·기타', () => {
  it('제어: v-model 값이 정본이다', async () => {
    const value = ref<DateRangeValue>({ start: '2026-12-01', end: '2026-12-02' });
    const w = mount(() => h(DateRangePicker, { label: '기간', id: 'dr', modelValue: value.value, 'onUpdate:modelValue': (v: DateRangeValue) => (value.value = v) }), { attachTo: document.body });
    mounted.push(w);
    await w.get('.eds-date-range__toggle').trigger('click');
    await nextTick();
    await w.get('[data-date="2026-12-03"]').trigger('click');
    await w.get('[data-date="2026-12-09"]').trigger('click');
    expect(value.value).toEqual({ start: '2026-12-03', end: '2026-12-09' });
    value.value = { start: '2026-11-01', end: '2026-11-02' };
    await nextTick();
    expect((w.get('#dr-start').element as HTMLInputElement).value).toBe('2026-11-01');
  });

  it('제어 값을 부모가 안 바꾸면 고정된다', async () => {
    const w = setup({ modelValue: { start: '2026-12-01', end: '2026-12-02' } });
    await openCalendar(w);
    await w.get('[data-date="2026-12-07"]').trigger('click');
    await w.get('[data-date="2026-12-09"]').trigger('click');
    expect(last(w)).toEqual([{ start: '2026-12-07', end: '2026-12-09' }]);
    expect((startInput(w).element as HTMLInputElement).value).toBe('2026-12-01');
  });

  it('labels 일부를 바꾼다', async () => {
    const w = setup({ labels: { start: 'From', openCalendar: 'Open' } });
    expect(w.get('label[for="dr-start"]').text()).toBe('From');
    expect(w.get('label[for="dr-end"]').text()).toBe('종료일');
    expect(w.get('.eds-date-range__toggle').attributes('aria-label')).toBe('Open');
  });

  it('disabled면 모두 막히고 열리지 않는다', async () => {
    const w = setup({ disabled: true, allowIndefinite: true });
    expect(w.attributes('disabled')).toBeUndefined();
    for (const sel of ['#dr-start', '#dr-end', '#dr-indefinite', '.eds-date-range__toggle']) expect(w.get(sel).attributes('disabled')).toBeDefined();
    await openCalendar(w);
    expect(w.find('[role="dialog"]').exists()).toBe(false);
  });

  it('id가 없으면 eds-date-range 접두사 id', () => {
    const w = mount(DateRangePicker, { props: { label: '기간' } });
    mounted.push(w);
    expect(w.get('input').attributes('id')).toMatch(/^eds-date-range.*-start$/);
  });
});

describe('EdsDateRangePicker Form', () => {
  it('제출할 때 검사하고, 실패하면 submit을 막고 오류 칸에 포커스한다', async () => {
    const onSubmit = vi.fn();
    const w = mount(Form, {
      slots: { default: () => [h(DateRangePicker, { label: '기간', id: 'dr', required: true, defaultValue: { start: '2026-12-01', end: '' } })] },
      attrs: { onSubmit },
      attachTo: document.body,
    });
    mounted.push(w);
    await w.get('form').trigger('submit');
    await tick();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(w.get('.eds-input-error').text()).toBe('기간을 입력하세요.');
    expect(document.activeElement).toBe(w.get('#dr-end').element);
  });

  it('errorMessage가 있으면 값이 올바라도 submit을 막는다', async () => {
    const onSubmit = vi.fn();
    const w = mount(Form, {
      slots: { default: () => [h(DateRangePicker, { label: '기간', id: 'dr', errorMessage: '서버 오류', defaultValue: { start: '2026-12-01', end: '2026-12-02' } })] },
      attrs: { onSubmit },
      attachTo: document.body,
    });
    mounted.push(w);
    await w.get('form').trigger('submit');
    await tick();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('EdsDateRangePicker 보완', () => {
  it('검사한 뒤 min이 바뀌면 오류가 다시 계산된다', async () => {
    const w = setup({ modelValue: { start: '2026-12-05', end: '2026-12-20' } });
    await startInput(w).trigger('blur');
    await tick();
    expect(w.find('.eds-input-error').exists()).toBe(false);
    await w.setProps({ min: '2026-12-10' });
    expect(w.get('.eds-input-error').text()).toBe('고를 수 없는 날짜입니다.');
    expect(startInput(w).attributes('aria-invalid')).toBe('true');
  });

  it('시작일만 있으면 열었을 때 종료일 차례부터 이어서 고른다', async () => {
    const w = setup({ defaultValue: { start: '2026-12-10', end: '' } });
    await openCalendar(w);
    expect(w.get('#dr-status').text()).toContain('종료일을 고르세요.');
    await w.get('[data-date="2026-12-15"]').trigger('click');
    expect(last(w)).toEqual([{ start: '2026-12-10', end: '2026-12-15' }]);
  });

  it('열린 채로 disabled가 되면 닫힌다', async () => {
    const w = setup();
    await openCalendar(w);
    expect(w.find('[role="dialog"]').exists()).toBe(true);
    await w.setProps({ disabled: true });
    expect(w.find('[role="dialog"]').exists()).toBe(false);
  });
});
