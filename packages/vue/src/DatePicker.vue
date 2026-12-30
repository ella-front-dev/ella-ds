<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useAttrs, watch } from 'vue';
import {
  DATE_PICKER_CLASS_NAMES,
  DATE_PICKER_LABELS,
  FOCUSABLE_SELECTOR,
  addMonths,
  clampDate,
  getCalendarDayA11y,
  getCalendarDayClassName,
  getDatePickerA11y,
  getDateRule,
  getInitialFocusDate,
  getInputA11y,
  getInputClassName,
  getInputLabelClassName,
  getMonthGrid,
  getMonthLabel,
  getNextFocusDate,
  getNextFocusIndex,
  isDateDisabled,
  normalizeDateText,
  parseDate,
  getMonthNavA11y,
  getMonthNavState,
  toDateString,
} from '@ella-ds/core';
import type { ControlSize, DatePickerLabels, Rule } from './types';
import { useFieldValidation } from './useFieldValidation';
import { nextUid } from './uid';

// 나머지 속성(class, name, required…)은 <input>에 붙인다
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    hideLabel?: boolean;
    // v-model ('YYYY-MM-DD', 비었으면 ''). 주어지면 제어, 없으면 defaultValue로 시작하는 내부 상태
    modelValue?: string;
    defaultValue?: string;
    helperText?: string;
    errorMessage?: string;
    size?: ControlSize;
    min?: string;
    max?: string;
    // 날짜 형식·범위 검사 뒤에 이어서 검사한다
    rules?: readonly Rule[];
    // 입력란과 달력 버튼을 함께 막는다
    disabled?: boolean;
    labels?: Partial<DatePickerLabels>;
    id?: string;
  }>(),
  // 제어 여부를 알려면 기본값을 undefined로 둔다
  { modelValue: undefined, size: 'md' },
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const fallbackId = nextUid('eds-date-picker');
const baseId = computed(() => props.id ?? fallbackId);
const text = computed(() => ({ ...DATE_PICKER_LABELS, ...props.labels }));
const innerValue = ref(props.defaultValue ?? '');
const value = computed(() => (props.modelValue !== undefined ? props.modelValue : innerValue.value));

const open = ref(false);
const focusDate = ref('');
const rootEl = ref<HTMLElement | null>(null);
const inputEl = ref<HTMLInputElement | null>(null);
const toggleEl = ref<HTMLButtonElement | null>(null);
const popoverEl = ref<HTMLElement | null>(null);
const today = ref('');

const a11y = computed(() => getDatePickerA11y({ baseId: baseId.value, open: open.value }));
const limits = computed(() => ({ min: props.min, max: props.max }));
const allRules = computed(() => [getDateRule({ ...limits.value, labels: text.value }), ...(props.rules ?? [])]);
const field = useFieldValidation({
  rules: () => allRules.value,
  errorMessage: () => props.errorMessage,
  element: inputEl,
  getValue: () => inputEl.value?.value ?? value.value,
});
const inputA11y = computed(() => getInputA11y({ id: a11y.value.inputId, helperText: props.helperText, errorMessage: field.error.value }));
// undefined인 a11y 속성은 빼고 합친다 (사용자가 준 aria-*를 덮지 않게)
const attrs = useAttrs();
// class는 :class에서 기본 클래스 뒤에 붙인다. 나머지 속성은 고정 속성보다 먼저 두어 고정값을 덮지 않게 한다
const inputAttrs = computed(() => ({
  ...Object.fromEntries(Object.entries(attrs).filter(([name]) => name !== 'class')),
  ...Object.fromEntries(Object.entries(inputA11y.value.input).filter(([, v]) => v !== undefined)),
}));
const inputClass = computed(() => `${getInputClassName({ size: props.size })} ${DATE_PICKER_CLASS_NAMES.input}`);
const labelClass = computed(() => getInputLabelClassName({ hidden: props.hideLabel }));

const visible = computed(() => parseDate(focusDate.value));
// 범위 밖으로 넘어가는 이전·다음 달 버튼은 막는다
const nav = computed(() => (visible.value ? getMonthNavState(visible.value.year, visible.value.month, limits.value) : { prev: false, next: false }));
const heading = computed(() => (visible.value ? getMonthLabel(visible.value.year, visible.value.month) : ''));
const weeks = computed(() => {
  if (!visible.value) return [];
  return getMonthGrid(visible.value.year, visible.value.month).map((week) =>
    week.map((date) => {
      if (date === null) return null;
      const state = { selected: date === value.value, today: date === today.value, disabled: isDateDisabled(date, limits.value) };
      return {
        date,
        day: Number(date.slice(8)),
        className: getCalendarDayClassName(state),
        a11y: getCalendarDayA11y({ date, ...state, focused: date === focusDate.value, labels: text.value }),
      };
    }),
  );
});

function setValue(next: string) {
  if (props.modelValue === undefined) innerValue.value = next;
  emit('update:modelValue', next);
}

function onInput(event: Event) {
  setValue((event.target as HTMLInputElement).value);
  field.onInput();
}

// 정리한 값은 DOM에 직접 쓰지 않고 내보낸 뒤, 다시 그려진 다음에 검사한다 (React와 같게)
async function onBlur() {
  const el = inputEl.value;
  const normalized = el ? normalizeDateText(el.value) : '';
  if (el && normalized !== el.value) {
    setValue(normalized);
    await nextTick();
  }
  field.onBlur();
}

async function focusCell() {
  await nextTick();
  popoverEl.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
}

function close(returnFocus: boolean) {
  open.value = false;
  if (returnFocus) toggleEl.value?.focus();
}

function onToggle() {
  if (props.disabled) return;
  if (open.value) {
    close(false);
    return;
  }
  const d = new Date();
  today.value = toDateString(d.getFullYear(), d.getMonth() + 1, d.getDate());
  focusDate.value = getInitialFocusDate(value.value, today.value, limits.value);
  open.value = true;
  focusCell();
}

async function select(date: string) {
  if (isDateDisabled(date, limits.value)) return;
  setValue(date);
  close(true);
  // 이미 검사한 필드면 다시 검사한다. 입력란 값이 바뀐 뒤에 검사하도록 기다린다
  await nextTick();
  field.onInput();
}

function onCellKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    select(focusDate.value);
    return;
  }
  const next = getNextFocusDate(focusDate.value, event.key, { shift: event.shiftKey, ...limits.value });
  if (next === null) return;
  event.preventDefault();
  focusDate.value = next;
  focusCell();
}

function moveMonth(amount: number) {
  if (!(amount < 0 ? nav.value.prev : nav.value.next)) return;
  focusDate.value = clampDate(addMonths(focusDate.value, amount), limits.value);
}

// Esc로 닫고, Tab은 대화상자 안에서만 돈다
function onPopoverKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    close(true);
    return;
  }
  if (event.key !== 'Tab' || !popoverEl.value) return;
  const items = [...popoverEl.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)];
  const next = getNextFocusIndex({ count: items.length, current: items.indexOf(document.activeElement as HTMLElement), shift: event.shiftKey });
  event.preventDefault();
  (items[next] ?? popoverEl.value).focus();
}

// 열린 동안 바깥을 누르면 닫기만 한다
function onOutside(event: PointerEvent) {
  if (rootEl.value && !rootEl.value.contains(event.target as Node)) close(false);
}
watch(open, (isOpen) => {
  if (isOpen) document.addEventListener('pointerdown', onOutside);
  else document.removeEventListener('pointerdown', onOutside);
});
onBeforeUnmount(() => {
  if (typeof document !== 'undefined') document.removeEventListener('pointerdown', onOutside);
});
</script>

<template>
  <div ref="rootEl" :class="['eds-input-field', DATE_PICKER_CLASS_NAMES.root]">
    <label :class="labelClass" :for="a11y.inputId">{{ label }}</label>
    <div :class="DATE_PICKER_CLASS_NAMES.control">
      <input
        v-bind="inputAttrs"
        ref="inputEl"
        :class="[inputClass, attrs.class]"
        :id="a11y.inputId"
        type="text"
        inputmode="numeric"
        autocomplete="off"
        :placeholder="text.placeholder"
        :value="value"
        :disabled="disabled || undefined"
        @input="onInput"
        @blur="onBlur"
      />
      <button
        ref="toggleEl"
        type="button"
        :class="DATE_PICKER_CLASS_NAMES.toggle"
        :aria-label="text.openCalendar"
        :aria-haspopup="a11y.toggle['aria-haspopup']"
        :aria-expanded="a11y.toggle['aria-expanded']"
        :aria-controls="a11y.toggle['aria-controls']"
        :disabled="disabled || undefined"
        @click="onToggle"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M3 10h18M8 3v4M16 3v4"></path></svg>
      </button>
      <div
        v-if="open"
        ref="popoverEl"
        :class="DATE_PICKER_CLASS_NAMES.popover"
        :id="a11y.dialog.id"
        :role="a11y.dialog.role"
        :aria-modal="a11y.dialog['aria-modal']"
        :aria-labelledby="a11y.dialog['aria-labelledby']"
        tabindex="-1"
        @keydown="onPopoverKeydown"
      >
        <div :class="DATE_PICKER_CLASS_NAMES.header">
          <button type="button" :class="`${DATE_PICKER_CLASS_NAMES.nav} ${DATE_PICKER_CLASS_NAMES.nav}--prev`" :aria-label="text.prevMonth" :aria-disabled="getMonthNavA11y(nav.prev)['aria-disabled']" @click="moveMonth(-1)"></button>
          <p :class="DATE_PICKER_CLASS_NAMES.heading" :id="a11y.heading.id" :aria-live="a11y.heading['aria-live']">{{ heading }}</p>
          <button type="button" :class="`${DATE_PICKER_CLASS_NAMES.nav} ${DATE_PICKER_CLASS_NAMES.nav}--next`" :aria-label="text.nextMonth" :aria-disabled="getMonthNavA11y(nav.next)['aria-disabled']" @click="moveMonth(1)"></button>
        </div>
        <table :class="DATE_PICKER_CLASS_NAMES.grid" :role="a11y.grid.role" :aria-labelledby="a11y.grid['aria-labelledby']">
          <thead>
            <tr>
              <th v-for="(name, i) in text.weekdays" :key="i" scope="col" :class="DATE_PICKER_CLASS_NAMES.weekday" :abbr="text.weekdaysLong[i]">{{ name }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(week, w) in weeks" :key="w">
              <template v-for="(cell, c) in week" :key="c">
                <td v-if="cell === null"></td>
                <td
                  v-else
                  :class="cell.className"
                  :data-date="cell.date"
                  :role="cell.a11y.role"
                  :tabindex="cell.a11y.tabIndex"
                  :aria-selected="cell.a11y['aria-selected']"
                  :aria-disabled="cell.a11y['aria-disabled']"
                  :aria-current="cell.a11y['aria-current']"
                  :aria-label="cell.a11y['aria-label']"
                  @click="select(cell.date)"
                  @keydown="onCellKeydown"
                >{{ cell.day }}</td>
              </template>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div v-if="inputA11y.showError || inputA11y.showHelp" class="eds-input-meta">
      <p v-if="inputA11y.showError" :id="inputA11y.errorId" class="eds-input-error">{{ field.error.value }}</p>
      <p v-else-if="inputA11y.showHelp" :id="inputA11y.helpId" class="eds-input-help">{{ helperText }}</p>
    </div>
  </div>
</template>
