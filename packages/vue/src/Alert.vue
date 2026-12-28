<script setup lang="ts">
import { computed } from 'vue';
import { ALERT_BODY_CLASS_NAME, ALERT_TITLE_CLASS_NAME, getAlertAttrs, getAlertClassName } from '@ella-ds/core';
import type { AlertRole, AlertVariant } from './types';

const props = withDefaults(defineProps<{ variant?: AlertVariant; title?: string; role?: AlertRole }>(), {
  variant: 'info',
});

const className = computed(() => getAlertClassName(props));
const attrs = computed(() => getAlertAttrs(props));
</script>

<template>
  <div :class="className" v-bind="attrs">
    <p v-if="title" :class="ALERT_TITLE_CLASS_NAME">{{ title }}</p>
    <div :class="ALERT_BODY_CLASS_NAME"><slot /></div>
  </div>
</template>
