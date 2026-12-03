<script setup lang="ts">
import { computed } from 'vue';
import { getIconAttrs, getIconClassName } from '@ella-ds/core';
import type { ControlSize } from './types';

const props = withDefaults(
  defineProps<{
    size?: ControlSize;
    // 주면 의미 있는 이미지로 읽힌다. 없으면 장식이라 스크린리더에서 숨긴다
    label?: string;
  }>(),
  { size: 'md' },
);

const className = computed(() => getIconClassName(props));
const attrs = computed(() => getIconAttrs(props));
</script>

<template>
  <span :class="className" v-bind="attrs"><slot /></span>
</template>
