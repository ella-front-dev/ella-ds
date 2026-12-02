<script setup lang="ts">
import { computed } from 'vue';
import { getBadgeClassName } from '@ella-ds/core';
import type { BadgeVariant } from './types';

const props = withDefaults(defineProps<{ variant?: BadgeVariant }>(), { variant: 'neutral' });

const className = computed(() => getBadgeClassName(props));
</script>

<template>
  <span :class="className"><slot /></span>
</template>
