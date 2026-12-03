<script setup lang="ts">
import { computed } from 'vue';
import { getListClassName } from '@ella-ds/core';

const props = defineProps<{ divided?: boolean }>();
const className = computed(() => getListClassName(props));
</script>

<template>
  <ul :class="className"><slot /></ul>
</template>
