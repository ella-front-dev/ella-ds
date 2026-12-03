<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue';
import { getInputA11y, getInputClassName, getInputLabelClassName } from '@ella-ds/core';
import type { ControlSize, Rule } from './types';
import { useFieldValidation } from './useFieldValidation';
import { nextUid } from './uid';

// 나머지 속성(type, placeholder, disabled…)은 wrapper가 아니라 <input>에 붙인다
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    // 라벨을 화면에서만 숨긴다 (접근성 이름은 유지)
    hideLabel?: boolean;
    modelValue?: string;
    helperText?: string;
    errorMessage?: string;
    size?: ControlSize;
    // 검증 규칙. 입력란을 떠날 때와 <EdsForm> 제출 때 검사한다. errorMessage를 직접 주면 그것이 우선한다
    rules?: readonly Rule[];
  }>(),
  { modelValue: '', size: 'md' },
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const id = nextUid('eds-input');
const inputEl = ref<HTMLInputElement | null>(null);
const field = useFieldValidation({
  rules: () => props.rules,
  errorMessage: () => props.errorMessage,
  element: inputEl,
  getValue: () => inputEl.value?.value ?? props.modelValue,
});
const a11y = computed(() => getInputA11y({ id, helperText: props.helperText, errorMessage: field.error.value }));
// 값이 undefined인 a11y 속성은 빼고 합친다. 스프레드는 undefined도 덮어써서 사용자가 직접 준 aria-*가 사라진다
const attrs = useAttrs();
const inputAttrs = computed(() => ({
  ...attrs,
  ...Object.fromEntries(Object.entries(a11y.value.input).filter(([, value]) => value !== undefined)),
}));
const className = computed(() => getInputClassName({ size: props.size }));
const labelClass = computed(() => getInputLabelClassName({ hidden: props.hideLabel }));

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value);
  field.onInput();
}
</script>

<template>
  <div class="eds-input-field">
    <label :class="labelClass" :for="id">{{ label }}</label>
    <input ref="inputEl" :class="className" v-bind="inputAttrs" :value="modelValue" @input="onInput" @blur="field.onBlur" />
    <p v-if="a11y.showError" :id="a11y.errorId" class="eds-input-error">{{ field.error.value }}</p>
    <p v-else-if="a11y.showHelp" :id="a11y.helpId" class="eds-input-help">{{ helperText }}</p>
  </div>
</template>
