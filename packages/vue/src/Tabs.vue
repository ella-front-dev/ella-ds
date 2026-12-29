<script setup lang="ts">
import { computed, ref } from 'vue';
import { TABS_CLASS_NAMES, getNextTabIndex, getTabA11y, getTabClassName, getTabPanelA11y, resolveSelectedTab } from '@ella-ds/core';
import type { TabItem } from './types';
import { nextUid } from './uid';

const props = withDefaults(
  defineProps<{
    items: TabItem[];
    // tablist의 aria-label
    label: string;
    // v-model. 주어지면 이 값이 정본(제어), 없으면 내부 상태(비제어)
    modelValue?: string;
    defaultValue?: string;
    id?: string;
  }>(),
  // 제어 여부를 알려면 기본값을 undefined로 둔다
  { modelValue: undefined },
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const fallbackId = nextUid('eds-tabs');
const baseId = computed(() => props.id ?? fallbackId);
const innerValue = ref(props.defaultValue);
const selectedKey = computed(() =>
  resolveSelectedTab(props.items, props.modelValue !== undefined ? props.modelValue : innerValue.value),
);

const tabs = computed(() =>
  props.items.map((item, index) => {
    const selected = item.key === selectedKey.value;
    return {
      item,
      className: getTabClassName({ selected }),
      tab: getTabA11y({ baseId: baseId.value, index, selected }),
      panel: getTabPanelA11y({ baseId: baseId.value, index, selected }),
    };
  }),
);

// v-for 안의 ref 배열은 순서가 보장되지 않아 위치로 직접 넣는다
const tabRefs: (HTMLButtonElement | null)[] = [];

function select(item: TabItem) {
  if (item.disabled) return;
  if (props.modelValue === undefined) innerValue.value = item.key;
  emit('update:modelValue', item.key);
}

// 자동 활성화: 화살표로 옮기면 바로 선택하고 그 탭으로 포커스
function onKeydown(event: KeyboardEvent, index: number) {
  const next = getNextTabIndex(props.items, index, event.key);
  const item = props.items[next];
  if (next < 0 || next === index || !item) return;
  event.preventDefault();
  select(item);
  tabRefs[next]?.focus();
}
</script>

<template>
  <div :class="TABS_CLASS_NAMES.root">
    <div :class="TABS_CLASS_NAMES.list" role="tablist" :aria-label="label">
      <button
        v-for="(t, index) in tabs"
        :key="t.item.key"
        :ref="(el) => (tabRefs[index] = el as HTMLButtonElement | null)"
        type="button"
        :class="t.className"
        :role="t.tab.role"
        :id="t.tab.id"
        :aria-selected="t.tab['aria-selected']"
        :aria-controls="t.tab['aria-controls']"
        :tabindex="t.tab.tabIndex"
        :disabled="t.item.disabled || undefined"
        @click="select(t.item)"
        @keydown="onKeydown($event, index)"
      >{{ t.item.label }}</button>
    </div>
    <div
      v-for="t in tabs"
      :key="t.item.key"
      :class="TABS_CLASS_NAMES.panel"
      :role="t.panel.role"
      :id="t.panel.id"
      :aria-labelledby="t.panel['aria-labelledby']"
      :tabindex="t.panel.tabIndex"
      :hidden="t.panel.hidden"
    ><slot :name="t.item.key" /></div>
  </div>
</template>
