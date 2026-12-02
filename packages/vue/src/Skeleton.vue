<script setup lang="ts">
import { computed } from 'vue';
import { getSkeletonClassName, getSkeletonStyle } from '@ella-ds/core';
import type { SkeletonVariant } from './types';

// 불리언 prop은 안 주면 false가 되므로 animated의 기본값 true를 명시한다
const props = withDefaults(
  defineProps<{ variant?: SkeletonVariant; animated?: boolean; width?: number | string; height?: number | string }>(),
  { variant: 'text', animated: true },
);

const className = computed(() => getSkeletonClassName(props));
const style = computed(() => getSkeletonStyle(props));
</script>

<template>
  <span :class="className" :style="style" aria-hidden="true" />
</template>
