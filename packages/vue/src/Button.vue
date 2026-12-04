<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { getButtonAttrs, getButtonClassName, getButtonLinkAttrs, hasAccessibleName, ICON_ONLY_NAME_WARNING, isButtonBlocked } from '@ella-ds/core';
import { devWarn } from './devWarn';
import type { ButtonVariant, ControlSize } from './types';

type BaseProps = {
  variant?: ButtonVariant;
  size?: ControlSize;
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  // 버튼일 때만 쓴다 (링크에는 달지 않는다)
  type?: 'button' | 'submit' | 'reset';
  // 주면 <a>로 그린다 (target·rel 같은 속성은 그대로 전달된다)
  href?: string;
};
// iconOnly 버튼은 글자가 없으므로 접근 가능한 이름이 필수다 (템플릿 타입 에러, vue-tsc)
// aria-label·aria-labelledby가 props로 선언되므로 $attrs로 넘어오지 않는다. 아래 name에서 직접 붙인다
// (Vue가 prop 이름을 camelCase로 저장하므로 런타임에서는 ariaLabel로 읽는다. 타입은 템플릿 속성 이름 그대로 둬야 vue-tsc가 맞춰 본다)
type Props = BaseProps &
  (
    | { iconOnly?: false; 'aria-label'?: string; 'aria-labelledby'?: string }
    | { iconOnly: true; 'aria-label': string; 'aria-labelledby'?: string }
    | { iconOnly: true; 'aria-label'?: string; 'aria-labelledby': string }
  );
const props = withDefaults(defineProps<Props>(), { variant: 'primary', size: 'md' });

const name = computed(() => {
  const { ariaLabel, ariaLabelledby } = props as unknown as { ariaLabel?: string; ariaLabelledby?: string };
  return { 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby };
});

const emit = defineEmits<{ click: [event: MouseEvent] }>();

// 타입을 우회해도(as any 등) 개발 모드 경고로 알린다
onMounted(() => {
  if (props.iconOnly && !hasAccessibleName(name.value)) {
    devWarn(ICON_ONLY_NAME_WARNING);
  }
});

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
  <component :is="isLink ? 'a' : 'button'" :class="className" v-bind="{ ...attrs, ...name }" @click="onClick">
    <span v-if="$slots.prefix" class="eds-button__icon"><slot name="prefix" /></span>
    <slot />
    <span v-if="$slots.suffix" class="eds-button__icon"><slot name="suffix" /></span>
  </component>
</template>
