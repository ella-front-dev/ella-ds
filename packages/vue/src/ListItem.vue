<script setup lang="ts">
import { computed } from 'vue';
import { getListItemClassName, getListItemLinkAttrs } from '@ella-ds/core';

const props = defineProps<{
  subtitle?: string;
  // 현재 위치·선택 표시 (링크면 aria-current)
  active?: boolean;
  disabled?: boolean;
  // 주면 항목 전체가 링크(<a>)가 된다
  href?: string;
}>();

const isLink = computed(() => props.href !== undefined);
const className = computed(() =>
  getListItemClassName({ active: props.active, disabled: props.disabled, interactive: isLink.value && !props.disabled }),
);
const linkAttrs = computed(() => getListItemLinkAttrs(props));
</script>

<template>
  <li :class="className" :aria-current="!isLink && active ? 'true' : undefined">
    <a v-if="isLink" class="eds-list-item__content" v-bind="linkAttrs">
      <span v-if="$slots.prefix" class="eds-list-item__prefix"><slot name="prefix" /></span>
      <span class="eds-list-item__text">
        <span class="eds-list-item__title"><slot /></span>
        <span v-if="subtitle" class="eds-list-item__subtitle">{{ subtitle }}</span>
      </span>
      <span v-if="$slots.suffix" class="eds-list-item__suffix"><slot name="suffix" /></span>
    </a>
    <div v-else class="eds-list-item__content">
      <span v-if="$slots.prefix" class="eds-list-item__prefix"><slot name="prefix" /></span>
      <span class="eds-list-item__text">
        <span class="eds-list-item__title"><slot /></span>
        <span v-if="subtitle" class="eds-list-item__subtitle">{{ subtitle }}</span>
      </span>
      <span v-if="$slots.suffix" class="eds-list-item__suffix"><slot name="suffix" /></span>
    </div>
  </li>
</template>
