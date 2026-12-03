<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { getInputA11y, getInputLabelClassName, getTextareaClassName } from '@ella-ds/core';
import type { ControlSize } from './types';
import { nextUid } from './uid';

// 나머지 속성(rows, placeholder, disabled…)은 wrapper가 아니라 <textarea>에 붙인다
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    hideLabel?: boolean;
    modelValue?: string;
    helperText?: string;
    errorMessage?: string;
    size?: ControlSize;
  }>(),
  { modelValue: '', size: 'md' },
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const id = nextUid('eds-textarea');
const a11y = computed(() => getInputA11y({ id, helperText: props.helperText, errorMessage: props.errorMessage }));
const attrs = useAttrs();
const textareaAttrs = computed(() => ({
  ...attrs,
  ...Object.fromEntries(Object.entries(a11y.value.input).filter(([, value]) => value !== undefined)),
}));
const className = computed(() => getTextareaClassName({ size: props.size }));
const labelClass = computed(() => getInputLabelClassName({ hidden: props.hideLabel }));

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value);
}
</script>

<template>
  <div class="eds-input-field">
    <label :class="labelClass" :for="id">{{ label }}</label>
    <textarea :class="className" v-bind="textareaAttrs" :value="modelValue" @input="onInput" />
    <p v-if="a11y.showError" :id="a11y.errorId" class="eds-input-error">{{ errorMessage }}</p>
    <p v-else-if="a11y.showHelp" :id="a11y.helpId" class="eds-input-help">{{ helperText }}</p>
  </div>
</template>
