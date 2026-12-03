<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { getInputA11y, getInputClassName, getInputLabelClassName } from '@ella-ds/core';
import type { ControlSize } from './types';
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
  }>(),
  { modelValue: '', size: 'md' },
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const id = nextUid('eds-input');
const a11y = computed(() => getInputA11y({ id, helperText: props.helperText, errorMessage: props.errorMessage }));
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
}
</script>

<template>
  <div class="eds-input-field">
    <label :class="labelClass" :for="id">{{ label }}</label>
    <input :class="className" v-bind="inputAttrs" :value="modelValue" @input="onInput" />
    <p v-if="a11y.showError" :id="a11y.errorId" class="eds-input-error">{{ errorMessage }}</p>
    <p v-else-if="a11y.showHelp" :id="a11y.helpId" class="eds-input-help">{{ helperText }}</p>
  </div>
</template>
