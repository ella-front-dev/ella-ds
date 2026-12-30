<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  DATE_PICKER_CLASS_NAMES,
  DATE_RANGE_CLASS_NAMES,
  DATE_RANGE_LABELS,
  FOCUSABLE_SELECTOR,
  addMonths,
  applyRangePick,
  clampDate,
  getDateRangeA11y,
  getDateRangeError,
  getInitialFocusDate,
  getInitialRangeDraft,
  getInputClassName,
  getInputLabelClassName,
  getMonthGrid,
  getMonthLabel,
  getMonthNavA11y,
  getMonthNavState,
  getNextFocusDate,
  getNextFocusIndex,
  getRangeDayA11y,
  getRangeDayClassName,
  getRangeDayState,
  getRangeStatusText,
  isDateDisabled,
  normalizeDateText,
  parseDate,
  toDateString,
  toggleIndefinite,
} from '@ella-ds/core';
import type { RangeDraft } from '@ella-ds/core';
import type { ControlSize, DateRangeLabels, DateRangeValue } from './types';
import { formKey } from './formContext';
import { nextUid } from './uid';

// 나머지 속성(class 등)은 Vue 기본 상속대로 루트 fieldset에 붙는다
const props = withDefaults(
  defineProps<{
    label: string;
    hideLabel?: boolean;
    // v-model. 주어지면 제어, 없으면 defaultValue로 시작하는 내부 상태
    modelValue?: DateRangeValue;
    defaultValue?: DateRangeValue;
    helperText?: string;
    errorMessage?: string;
    size?: ControlSize;
    allowIndefinite?: boolean;
    min?: string;
    max?: string;
    required?: boolean;
    disabled?: boolean;
    labels?: Partial<DateRangeLabels>;
    id?: string;
    startName?: string;
    endName?: string;
  }>(),
  { modelValue: undefined, size: 'md' },
);

const emit = defineEmits<{ 'update:modelValue': [value: DateRangeValue] }>();

const fallbackId = nextUid('eds-date-range');
const baseId = computed(() => props.id ?? fallbackId);
const text = computed(() => ({ ...DATE_RANGE_LABELS, ...props.labels }));
const innerValue = ref<DateRangeValue>(props.defaultValue ?? { start: '', end: '' });
const value = computed<DateRangeValue>(() => (props.modelValue !== undefined ? props.modelValue : innerValue.value));
const indefinite = computed(() => value.value.end === null);

const open = ref(false);
const focusDate = ref('');
const hoverDate = ref('');
const today = ref('');
const draft = ref<RangeDraft>({ phase: 'start', start: '', end: '' });
const rootEl = ref<HTMLElement | null>(null);
const startEl = ref<HTMLInputElement | null>(null);
const endEl = ref<HTMLInputElement | null>(null);
const toggleEl = ref<HTMLButtonElement | null>(null);
const popoverEl = ref<HTMLElement | null>(null);

const a11y = computed(() => getDateRangeA11y({ baseId: baseId.value, open: open.value }));
const limits = computed(() => ({ min: props.min, max: props.max }));

// 검사
// 한 번 검사한 뒤에는 값·min·max·required·labels가 바뀔 때마다 다시 계산된다 (React는 렌더마다 계산)
const touched = ref(false);
const check = () => getDateRangeError(value.value, { ...limits.value, required: props.required, labels: text.value });
const checked = computed(() => (touched.value ? check() : undefined));
// 밖에서 준 errorMessage가 있으면 Form 제출을 막는다 (React와 같게)
function validate() {
  touched.value = true;
  return props.errorMessage === undefined && check() === undefined;
}
const error = computed(() => props.errorMessage ?? (touched.value ? checked.value?.message : undefined));
const invalidField = computed(() => (props.errorMessage !== undefined ? 'both' : touched.value ? checked.value?.field : undefined));
const describedBy = computed(() => (error.value !== undefined ? a11y.value.errorId : props.helperText ? a11y.value.helpId : undefined));
const isInvalid = (field: 'start' | 'end') => (invalidField.value === 'both' || invalidField.value === field ? 'true' : undefined);
// 열린 채로 막히면 닫는다
watch(
  () => props.disabled,
  (disabled) => {
    if (disabled && open.value) close(false);
  },
);

const form = inject(formKey, null);
let unregister: (() => void) | undefined;
onMounted(() => {
  unregister = form?.register({
    validate,
    focus: () => (check()?.field === 'end' ? endEl.value : startEl.value)?.focus(),
  });
});

const legendClass = computed(() => `${getInputLabelClassName({ hidden: props.hideLabel })} ${DATE_RANGE_CLASS_NAMES.legend}`);
const inputClass = computed(() => `${getInputClassName({ size: props.size })} ${DATE_RANGE_CLASS_NAMES.input}`);

const visible = computed(() => parseDate(focusDate.value));
const nav = computed(() => (visible.value ? getMonthNavState(visible.value.year, visible.value.month, limits.value) : { prev: false, next: false }));
const heading = computed(() => (visible.value ? getMonthLabel(visible.value.year, visible.value.month) : ''));
const preview = computed(() => (draft.value.phase === 'end' ? hoverDate.value || focusDate.value : undefined));
const weeks = computed(() => {
  if (!visible.value) return [];
  const range = { start: draft.value.start, end: draft.value.phase === 'end' ? '' : draft.value.end, preview: preview.value };
  return getMonthGrid(visible.value.year, visible.value.month).map((week) =>
    week.map((date) => {
      if (date === null) return null;
      const state = { ...getRangeDayState(date, range), today: date === today.value, disabled: isDateDisabled(date, limits.value) };
      return {
        date,
        day: Number(date.slice(8)),
        className: getRangeDayClassName(state),
        a11y: getRangeDayA11y({ date, ...state, focused: date === focusDate.value, labels: text.value }),
      };
    }),
  );
});
const status = computed(() => getRangeStatusText(draft.value, text.value));

function setValue(next: DateRangeValue) {
  if (props.modelValue === undefined) innerValue.value = next;
  emit('update:modelValue', next);
}

function onInput(field: 'start' | 'end', event: Event) {
  setValue({ ...value.value, [field]: (event.target as HTMLInputElement).value });
}

// 정리한 값은 DOM에 직접 쓰지 않고 내보낸 뒤, 다시 그려진 다음에 검사한다
async function onBlur(field: 'start' | 'end') {
  const el = field === 'start' ? startEl.value : endEl.value;
  if (el) {
    const normalized = normalizeDateText(el.value);
    if (normalized !== el.value) {
      setValue({ ...value.value, [field]: normalized });
      await nextTick();
    }
  }
  validate();
}

let rememberedEnd = '';
function onIndefinite(event: Event) {
  const on = (event.target as HTMLInputElement).checked;
  if (on) rememberedEnd = value.value.end ?? '';
  setValue(toggleIndefinite(value.value, on, rememberedEnd));
}

async function focusCell() {
  await nextTick();
  popoverEl.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
}

function close(returnFocus: boolean) {
  open.value = false;
  hoverDate.value = '';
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
  const { start } = value.value;
  draft.value = getInitialRangeDraft(value.value);
  focusDate.value = getInitialFocusDate(start, today.value, limits.value);
  open.value = true;
  focusCell();
}

function pick(date: string) {
  if (isDateDisabled(date, limits.value)) return;
  const result = applyRangePick(draft.value, date, { indefinite: indefinite.value });
  draft.value = result.draft;
  if (!result.done || !result.value) {
    focusDate.value = date;
    focusCell();
    return;
  }
  setValue(result.value);
  close(true);
}

function onCellKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    pick(focusDate.value);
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

function onOutside(event: PointerEvent) {
  if (rootEl.value && !rootEl.value.contains(event.target as Node)) close(false);
}
watch(open, (isOpen) => {
  if (isOpen) document.addEventListener('pointerdown', onOutside);
  else document.removeEventListener('pointerdown', onOutside);
});
onBeforeUnmount(() => {
  unregister?.();
  if (typeof document !== 'undefined') document.removeEventListener('pointerdown', onOutside);
});
</script>

<template>
  <fieldset ref="rootEl" :class="DATE_RANGE_CLASS_NAMES.root">
    <legend :class="legendClass">{{ label }}</legend>
    <div :class="DATE_RANGE_CLASS_NAMES.control">
      <div :class="DATE_RANGE_CLASS_NAMES.field">
        <label :class="DATE_RANGE_CLASS_NAMES.label" :for="a11y.startId">{{ text.start }}</label>
        <input
          ref="startEl"
          :class="inputClass"
          :id="a11y.startId"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          :placeholder="text.placeholder"
          :value="value.start"
          :name="startName"
          :required="required || undefined"
          :aria-invalid="isInvalid('start')"
          :aria-describedby="describedBy"
          :disabled="disabled || undefined"
          @input="onInput('start', $event)"
          @blur="onBlur('start')"
        />
      </div>
      <span :class="DATE_RANGE_CLASS_NAMES.separator" aria-hidden="true">~</span>
      <div :class="DATE_RANGE_CLASS_NAMES.field">
        <label :class="DATE_RANGE_CLASS_NAMES.label" :for="a11y.endId">{{ text.end }}</label>
        <input
          ref="endEl"
          :class="inputClass"
          :id="a11y.endId"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          :placeholder="text.placeholder"
          :value="value.end ?? ''"
          :name="endName"
          :required="(required && !indefinite) || undefined"
          :aria-invalid="isInvalid('end')"
          :aria-describedby="describedBy"
          :disabled="disabled || indefinite || undefined"
          @input="onInput('end', $event)"
          @blur="onBlur('end')"
        />
      </div>
      <button
        ref="toggleEl"
        type="button"
        :class="`${DATE_PICKER_CLASS_NAMES.toggle} ${DATE_RANGE_CLASS_NAMES.toggle}`"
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
        <table :class="DATE_PICKER_CLASS_NAMES.grid" :role="a11y.grid.role" :aria-labelledby="a11y.grid['aria-labelledby']" @mouseleave="hoverDate = ''">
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
                  @click="pick(cell.date)"
                  @mouseenter="hoverDate = cell.date"
                  @keydown="onCellKeydown"
                >{{ cell.day }}</td>
              </template>
            </tr>
          </tbody>
        </table>
        <p :class="DATE_RANGE_CLASS_NAMES.status" :id="a11y.statusId" aria-live="polite">{{ status }}</p>
      </div>
    </div>
    <div v-if="allowIndefinite" :class="`eds-checkbox-field ${DATE_RANGE_CLASS_NAMES.indefinite}`">
      <label class="eds-checkbox" :for="a11y.indefiniteId">
        <input type="checkbox" class="eds-checkbox-input" :id="a11y.indefiniteId" :checked="indefinite" :disabled="disabled || undefined" @change="onIndefinite" />
        <span class="eds-checkbox-text">{{ text.indefinite }}</span>
      </label>
    </div>
    <p v-if="error !== undefined" :id="a11y.errorId" class="eds-input-error">{{ error }}</p>
    <p v-else-if="helperText" :id="a11y.helpId" class="eds-input-help">{{ helperText }}</p>
  </fieldset>
</template>
