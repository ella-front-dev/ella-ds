<script setup lang="ts">
import { computed } from 'vue';
import { getSpinnerAttrs, getSpinnerClassName } from '@ella-ds/core';
import type { ControlSize } from './types';

const props = withDefaults(
  defineProps<{
    size?: ControlSize;
    // 스크린리더가 읽는 이름 (기본 "로딩 중")
    label?: string;
  }>(),
  { size: 'md' },
);

const className = computed(() => getSpinnerClassName(props));
const attrs = computed(() => getSpinnerAttrs(props));
</script>

<template>
  <span :class="className" v-bind="attrs" />
</template>
