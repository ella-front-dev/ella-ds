<script setup lang="ts">
import { computed, ref } from 'vue';
import { DISCLOSURE_CLASS_NAMES, getDisclosureA11y, getDisclosureClassName, getDisclosureHeadingTag } from '@ella-ds/core';
import type { DisclosureHeadingLevel } from './types';
import { nextUid } from './uid';

const props = withDefaults(
  defineProps<{
    title: string;
    // v-model:open. 주어지면 이 값이 정본(제어), 없으면 내부 상태(비제어)
    open?: boolean;
    defaultOpen?: boolean;
    headingLevel?: DisclosureHeadingLevel;
    id?: string;
  }>(),
  // boolean prop은 생략하면 false가 되므로, 제어 여부를 알려면 기본값을 undefined로 둔다
  { open: undefined, defaultOpen: false },
);

const emit = defineEmits<{ 'update:open': [value: boolean] }>();

const fallbackId = nextUid('eds-disclosure');
const baseId = computed(() => props.id ?? fallbackId);
const innerOpen = ref(props.defaultOpen);
const isOpen = computed(() => (props.open !== undefined ? props.open : innerOpen.value));

const className = computed(() => getDisclosureClassName({ open: isOpen.value }));
const headingTag = computed(() => getDisclosureHeadingTag(props.headingLevel));
const a11y = computed(() => getDisclosureA11y({ baseId: baseId.value, open: isOpen.value }));

function toggle() {
  const next = !isOpen.value;
  if (props.open === undefined) innerOpen.value = next;
  emit('update:open', next);
}
</script>

<template>
  <div :class="className">
    <component :is="headingTag" :class="DISCLOSURE_CLASS_NAMES.heading">
      <button type="button" :class="DISCLOSURE_CLASS_NAMES.button" v-bind="a11y.button" @click="toggle">
        <span :class="DISCLOSURE_CLASS_NAMES.title">{{ title }}</span>
        <span :class="DISCLOSURE_CLASS_NAMES.icon" aria-hidden="true"></span>
      </button>
    </component>
    <div :class="DISCLOSURE_CLASS_NAMES.panel" :id="a11y.panel.id" :hidden="a11y.panel.hidden"><slot /></div>
  </div>
</template>
