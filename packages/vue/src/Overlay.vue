<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue';
import { getOverlayClassName, isDismissKey } from '@ella-ds/core';
import { lockScroll, unlockScroll } from './scrollLock';

const props = withDefaults(
  defineProps<{
    open: boolean;
    // Esc나 scrim을 눌러도 닫히지 않는다
    persistent?: boolean;
    // 뒤 화면을 어둡게 한다 (기본 켜짐)
    scrim?: boolean;
  }>(),
  { scrim: true },
);

// Esc나 scrim을 누르면 알린다. 실제로 닫는 것은 쓰는 쪽(open)이다
const emit = defineEmits<{ close: [] }>();

const className = computed(() => getOverlayClassName({ scrim: props.scrim }));

let active = false;
function onKeyDown(event: KeyboardEvent) {
  if (isDismissKey(event.key) && !props.persistent) emit('close');
}
function activate() {
  if (active) return;
  active = true;
  lockScroll();
  document.addEventListener('keydown', onKeyDown);
}
function deactivate() {
  if (!active) return;
  active = false;
  document.removeEventListener('keydown', onKeyDown);
  unlockScroll();
}

// 문서가 있는 브라우저에서만 동작한다 (서버 렌더링에서는 아무것도 하지 않는다)
watch(
  () => props.open,
  (open) => (open ? activate() : deactivate()),
  { immediate: typeof document !== 'undefined' },
);
onBeforeUnmount(deactivate);

function onScrimClick() {
  if (!props.persistent) emit('close');
}
</script>

<template>
  <!-- document.body 끝에 그려서 다른 요소의 쌓임 순서에 갇히지 않게 한다 -->
  <Teleport to="body">
    <div v-if="open" :class="className">
      <div v-if="scrim" class="eds-overlay__scrim" aria-hidden="true" @click="onScrimClick" />
      <slot />
    </div>
  </Teleport>
</template>
