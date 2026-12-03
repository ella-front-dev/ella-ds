<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue';
import { getInputA11y, getInputLabelClassName, getSelectClassName } from '@ella-ds/core';
import type { ControlSize, Rule } from './types';
import { nextUid } from './uid';
import { useFieldValidation } from './useFieldValidation';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

// 브라우저의 <select>를 그대로 쓴다. 키보드·모바일·스크린리더 동작을 브라우저가 맡아서 접근성이 안정적이다
// (옵션을 임의 마크업으로 꾸미기, 다중 선택 칩, 검색은 지원하지 않는다)
// 선택 상태는 select의 value가 아니라 각 옵션의 selected로 그린다 (서버 렌더링 결과에도 선택이 남는다)
// 나머지 속성(disabled, name…)은 wrapper가 아니라 <select>에 붙인다
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    hideLabel?: boolean;
    modelValue?: string;
    options: readonly SelectOption[];
    // 아직 고르지 않았을 때 보이는 안내 (값은 빈 문자열이라 required 규칙으로 막을 수 있다)
    placeholder?: string;
    helperText?: string;
    errorMessage?: string;
    size?: ControlSize;
    // 검증 규칙. 선택란을 떠날 때와 <EdsForm> 제출 때 검사한다. errorMessage를 직접 주면 그것이 우선한다
    rules?: readonly Rule[];
  }>(),
  { modelValue: '', size: 'md' },
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const id = nextUid('eds-select');
const selectEl = ref<HTMLSelectElement | null>(null);
const field = useFieldValidation({
  rules: () => props.rules,
  errorMessage: () => props.errorMessage,
  element: selectEl,
  getValue: () => selectEl.value?.value ?? props.modelValue,
});
const a11y = computed(() => getInputA11y({ id, helperText: props.helperText, errorMessage: field.error.value }));
const attrs = useAttrs();
const selectAttrs = computed(() => ({
  ...attrs,
  ...Object.fromEntries(Object.entries(a11y.value.input).filter(([, value]) => value !== undefined)),
}));
const className = computed(() => getSelectClassName({ size: props.size }));
const labelClass = computed(() => getInputLabelClassName({ hidden: props.hideLabel }));

function onChange(event: Event) {
  emit('update:modelValue', (event.target as HTMLSelectElement).value);
  field.onInput();
}
</script>

<template>
  <div class="eds-input-field">
    <label :class="labelClass" :for="id">{{ label }}</label>
    <select ref="selectEl" :class="className" v-bind="selectAttrs" @change="onChange" @blur="field.onBlur">
      <option v-if="placeholder !== undefined" value="" disabled :selected="modelValue === ''">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value" :disabled="option.disabled" :selected="option.value === modelValue">{{ option.label }}</option>
    </select>
    <p v-if="a11y.showError" :id="a11y.errorId" class="eds-input-error">{{ field.error.value }}</p>
    <p v-else-if="a11y.showHelp" :id="a11y.helpId" class="eds-input-help">{{ helperText }}</p>
  </div>
</template>
