<script setup lang="ts">
import { computed } from 'vue';
import { getCardClassName } from '@ella-ds/core';
import type { CardShadow } from './types';

const props = withDefaults(defineProps<{ shadow?: CardShadow; divided?: boolean }>(), { shadow: 'sm' });

const className = computed(() => getCardClassName(props));
</script>

<template>
  <div :class="className">
    <div v-if="$slots.header" class="eds-card__header"><slot name="header" /></div>
    <div class="eds-card__body"><slot /></div>
    <div v-if="$slots.footer" class="eds-card__footer"><slot name="footer" /></div>
  </div>
</template>
