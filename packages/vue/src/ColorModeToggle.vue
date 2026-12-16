<script setup lang="ts">
import Button from './Button.vue';
import { useColorMode } from './useColorMode';

import type { ColorMode } from './types';

const props = withDefaults(defineProps<{ label?: string; defaultMode?: ColorMode }>(), { label: '다크 모드', defaultMode: undefined });

// 다크 모드면 눌린 상태(aria-pressed=true). 슬롯으로 아이콘을 바꿀 수 있고, 기본은 현재 모드를 보여주는 해·달
// (템플릿 맨 위에 주석을 두면 루트가 여러 개가 되어 속성이 Button으로 전달되지 않는다)
const { resolved, toggle } = useColorMode({ defaultMode: props.defaultMode });
</script>

<template>
  <Button variant="ghost" icon-only :aria-label="label" :aria-pressed="resolved === 'dark'" @click="toggle">
    <slot :resolved="resolved">
      <svg
        v-if="resolved === 'dark'"
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      <svg v-else aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </slot>
  </Button>
</template>
