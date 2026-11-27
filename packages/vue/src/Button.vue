<script setup lang="ts">
import { computed } from 'vue';
import { getButtonAttrs, getButtonClassName, getButtonLinkAttrs, isButtonBlocked } from '@ella-ds/core';
import type { ButtonVariant, ControlSize } from './types';

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant;
    size?: ControlSize;
    fullWidth?: boolean;
    iconOnly?: boolean;
    loading?: boolean;
    disabled?: boolean;
    // 버튼일 때만 쓴다 (링크에는 달지 않는다)
    type?: 'button' | 'submit' | 'reset';
    // 주면 <a>로 그린다 (target·rel 같은 속성은 그대로 전달된다)
    href?: string;
  }>(),
  { variant: 'primary', size: 'md' },
);

const emit = defineEmits<{ click: [event: MouseEvent] }>();

const isLink = computed(() => props.href !== undefined);
const className = computed(() => getButtonClassName(props));
const attrs = computed(() => (isLink.value
    ? getButtonLinkAttrs(props)
    : { type: props.type ?? 'button', ...getButtonAttrs(props) }));

// Enter·Space도 click 이벤트를 만들므로 click만 막으면 키보드도 막힌다. submit 버튼은 preventDefault로 제출도 막는다
function onClick(event: MouseEvent) {
  if (isButtonBlocked(props)) {
    event.preventDefault();
    return;
  }
  emit('click', event);
}
</script>

<template>
  <component :is="isLink ? 'a' : 'button'" :class="className" v-bind="attrs" @click="onClick">
    <span v-if="$slots.prefix" class="eds-button__icon"><slot name="prefix" /></span>
    <slot />
    <span v-if="$slots.suffix" class="eds-button__icon"><slot name="suffix" /></span>
  </component>
</template>
