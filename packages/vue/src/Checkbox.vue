<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { checkboxClassNames, getInputA11y } from '@ella-ds/core';
import { nextUid } from './uid';

// 나머지 속성(disabled, name…)은 wrapper가 아니라 <input>에 붙인다
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    modelValue?: boolean;
    helperText?: string;
    errorMessage?: string;
  }>(),
  { modelValue: false },
);

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>();

const id = nextUid('eds-checkbox');
const a11y = computed(() => getInputA11y({ id, helperText: props.helperText, errorMessage: props.errorMessage }));
const attrs = useAttrs();
const inputAttrs = computed(() => ({
  ...attrs,
  ...Object.fromEntries(Object.entries(a11y.value.input).filter(([, value]) => value !== undefined)),
}));
</script>

<template>
  <div :class="checkboxClassNames.field">
    <label :class="checkboxClassNames.label" :for="id">
      <input
        type="checkbox"
        :class="checkboxClassNames.input"
        v-bind="inputAttrs"
        :checked="modelValue"
        @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
      />
      <span :class="checkboxClassNames.text">{{ label }}</span>
    </label>
    <p v-if="a11y.showError" :id="a11y.errorId" class="eds-input-error">{{ errorMessage }}</p>
    <p v-else-if="a11y.showHelp" :id="a11y.helpId" class="eds-input-help">{{ helperText }}</p>
  </div>
</template>
