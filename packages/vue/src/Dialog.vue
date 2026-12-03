<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { FOCUSABLE_SELECTOR, getDialogA11y, getDialogClassName, getNextFocusIndex } from '@ella-ds/core';
import Overlay from './Overlay.vue';
import type { ControlSize } from './types';
import { nextUid } from './uid';

const props = defineProps<{
  open: boolean;
  // 접근성 이름이 되므로 필수다
  title: string;
  description?: string;
  size?: ControlSize;
  // Esc·바깥 클릭으로 닫히지 않는다 (진행 중인 작업 등)
  persistent?: boolean;
}>();

const emit = defineEmits<{ close: [] }>();

const titleId = nextUid('eds-dialog-title');
const descriptionId = nextUid('eds-dialog-desc');
const panel = ref<HTMLElement | null>(null);

const className = computed(() => getDialogClassName({ size: props.size }));
const a11y = computed(() => getDialogA11y({ titleId, descriptionId: props.description ? descriptionId : undefined }));

// 열리면 안쪽 첫 요소로 포커스를 옮기고, 닫히면 열기 전 위치로 돌려준다
let previous: HTMLElement | null = null;
watch(
  () => props.open,
  async (open) => {
    if (open) {
      previous = document.activeElement as HTMLElement | null;
      await nextTick();
      (panel.value?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ?? panel.value)?.focus();
    } else {
      previous?.focus?.();
      previous = null;
    }
  },
  // 처음부터 열린 채로 그려져도 포커스를 옮긴다 (서버 렌더링에서는 document가 없어 건너뛴다)
  { flush: 'post', immediate: typeof document !== 'undefined' },
);

// 열린 채로 화면에서 사라져도(라우트 이동 등) 열기 전 위치로 돌려준다 (React의 effect 정리와 같게)
onBeforeUnmount(() => {
  if (props.open) previous?.focus?.();
});

// Tab이 대화상자 밖으로 나가지 않게 가둔다
function onKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Tab' || !panel.value) return;
  const items = [...panel.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)];
  const next = getNextFocusIndex({ count: items.length, current: items.indexOf(document.activeElement as HTMLElement), shift: event.shiftKey });
  event.preventDefault();
  (items[next] ?? panel.value).focus();
}
</script>

<template>
  <Overlay :open="open" :persistent="persistent" @close="emit('close')">
    <div ref="panel" tabindex="-1" :class="className" v-bind="a11y" @keydown="onKeyDown">
      <div class="eds-dialog__header">
        <h2 :id="titleId" class="eds-dialog__title">{{ title }}</h2>
        <p v-if="description" :id="descriptionId" class="eds-dialog__description">{{ description }}</p>
      </div>
      <div class="eds-dialog__body"><slot /></div>
      <div v-if="$slots.footer" class="eds-dialog__footer"><slot name="footer" /></div>
    </div>
  </Overlay>
</template>
