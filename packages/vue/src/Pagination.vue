<script setup lang="ts">
import { computed } from 'vue';
import { clampPage, getPageLabel, getPaginationItems } from '@ella-ds/core';
import Button from './Button.vue';
import type { ControlSize } from './types';

const props = withDefaults(
  defineProps<{
    // 현재 쪽 (1부터). v-model:page로 쓴다
    page: number;
    pageCount: number;
    siblingCount?: number;
    size?: ControlSize;
    label?: string;
    prevLabel?: string;
    nextLabel?: string;
    pageLabel?: (page: number) => string;
  }>(),
  { size: 'md', label: '페이지 이동', prevLabel: '이전 페이지', nextLabel: '다음 페이지', pageLabel: getPageLabel },
);

const emit = defineEmits<{ 'update:page': [page: number] }>();

const current = computed(() => clampPage(props.page, props.pageCount));
const items = computed(() => getPaginationItems({ page: current.value, pageCount: props.pageCount, siblingCount: props.siblingCount }));
</script>

<template>
  <nav v-if="pageCount >= 1" :aria-label="label">
    <ul class="eds-pagination">
      <li>
        <Button variant="ghost" :size="size" icon-only :aria-label="prevLabel" :disabled="current <= 1" @click="emit('update:page', current - 1)">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Button>
      </li>
      <template v-for="item in items" :key="item.type === 'ellipsis' ? item.key : item.page">
        <li v-if="item.type === 'ellipsis'" class="eds-pagination__ellipsis" aria-hidden="true">…</li>
        <li v-else>
          <Button
            :variant="item.current ? 'primary' : 'ghost'"
            :size="size"
            :aria-label="pageLabel(item.page)"
            :aria-current="item.current ? 'page' : undefined"
            @click="emit('update:page', item.page)"
          >
            {{ item.page }}
          </Button>
        </li>
      </template>
      <li>
        <Button variant="ghost" :size="size" icon-only :aria-label="nextLabel" :disabled="current >= pageCount" @click="emit('update:page', current + 1)">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </Button>
      </li>
    </ul>
  </nav>
</template>
