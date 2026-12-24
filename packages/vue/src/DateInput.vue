<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { DATE_INPUT_CLASS_NAME } from '@ella-ds/core';
import EdsInput from './Input.vue';
import type { ControlSize, Rule } from './types';

// 브라우저 기본 <input type="date">를 EdsInput으로 감싼다 (라벨·도움말·오류·rules·크기는 EdsInput과 같다)
// 달력 팝업은 브라우저 것을 쓴다. 값은 'YYYY-MM-DD' 문자열, 비었으면 ''
// 나머지 속성(disabled, required, name…)은 EdsInput을 거쳐 <input>에 붙는다
// Input 전용 props(trim, counter, maxLength, type)는 props에 없고, 속성으로 넘어와도 EdsInput에 전달하지 않는다
defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    label: string;
    hideLabel?: boolean;
    modelValue?: string;
    helperText?: string;
    errorMessage?: string;
    size?: ControlSize;
    // 고를 수 있는 가장 이른·늦은 날짜 ('YYYY-MM-DD')
    min?: string;
    max?: string;
    rules?: readonly Rule[];
  }>(),
  { modelValue: '', size: 'md' },
);

const INPUT_ONLY = new Set(['class', 'trim', 'counter', 'maxLength', 'max-length', 'maxlength', 'type']);
const attrs = useAttrs();
const passAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([name]) => !INPUT_ONLY.has(name))));

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
</script>

<template>
  <EdsInput
    v-bind="passAttrs"
    :class="[DATE_INPUT_CLASS_NAME, attrs.class]"
    type="date"
    :label="props.label"
    :hide-label="props.hideLabel"
    :model-value="props.modelValue"
    :helper-text="props.helperText"
    :error-message="props.errorMessage"
    :size="props.size"
    :min="props.min"
    :max="props.max"
    :rules="props.rules"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>
