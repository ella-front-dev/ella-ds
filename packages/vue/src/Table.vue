<script setup lang="ts" generic="Row extends object">
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from 'vue';
import {
  TABLE_EMPTY_TEXT,
  getTableCaptionClassName,
  getTableCellClassName,
  getTableCellText,
  getTableCellValue,
  getTableCaptionWarning,
  getTableClassName,
  getTableColumnStyle,
  getTableWrapperAttrs,
  isTableOverflowing,
} from '@ella-ds/core';
import { devWarn } from './devWarn';
import type { TableColumn, TableDensity } from './types';

// 데이터 표. 셀 모양은 cell-<key> 슬롯({ row, value, index })으로, 빈 상태는 empty 슬롯이나 emptyText로 바꾼다
// 정렬·선택·페이지네이션은 없다. 나머지 속성(class 등)은 스크롤 래퍼에 붙는다
const props = withDefaults(
  defineProps<{
    columns: readonly TableColumn[];
    rows: readonly Row[];
    // 표의 접근성 이름 (필수). hideCaption이면 화면에서만 숨긴다
    caption: string;
    hideCaption?: boolean;
    emptyText?: string;
    density?: TableDensity;
    // 행을 구분하는 값이 든 열 이름 (없으면 순서)
    rowKey?: string;
  }>(),
  { emptyText: TABLE_EMPTY_TEXT, density: 'default' },
);

// cell-<key> 슬롯과 empty 슬롯. key는 열마다 달라 템플릿 리터럴 타입으로 묶는다
defineSlots<
  {
    [K in `cell-${string}`]?: (props: { row: Row; value: unknown; index: number }) => unknown;
  } & { empty?: () => unknown }
>();

// caption은 접근성 이름이라 비면 개발 모드에서 경고한다 (React와 같다)
watchEffect(() => {
  const warning = getTableCaptionWarning(props.caption);
  if (warning) devWarn(warning);
});

// 래퍼가 가로로 넘칠 때만 포커스·영역을 단다. 크기가 바뀌면 다시 잰다 (ResizeObserver가 없는 환경은 처음 한 번만)
const wrapperEl = ref<HTMLDivElement | null>(null);
const overflowing = ref(false);
let observer: ResizeObserver | undefined;
const measure = () => {
  const el = wrapperEl.value;
  if (el) overflowing.value = isTableOverflowing(el.scrollWidth, el.clientWidth);
};
onMounted(() => {
  measure();
  const el = wrapperEl.value;
  if (!el || typeof ResizeObserver === 'undefined') return;
  observer = new ResizeObserver(measure);
  observer.observe(el);
  if (el.firstElementChild) observer.observe(el.firstElementChild);
});
onBeforeUnmount(() => observer?.disconnect());
const wrapper = computed(() => getTableWrapperAttrs(props.caption, overflowing.value));
const tableClass = computed(() => getTableClassName({ density: props.density }));
const captionClass = computed(() => getTableCaptionClassName({ hidden: props.hideCaption }));
const keyOf = (row: Row, index: number) => (props.rowKey === undefined ? index : String(getTableCellValue(row, props.rowKey)));
const valueOf = (row: Row, key: string) => getTableCellValue(row, key);
</script>

<template>
  <div ref="wrapperEl" v-bind="wrapper">
    <table :class="tableClass">
      <caption :class="captionClass">{{ caption }}</caption>
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            :class="getTableCellClassName({ align: column.align, header: true })"
            :style="getTableColumnStyle(column.width)"
          >{{ column.header }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="rows.length === 0">
          <td :colspan="columns.length" class="eds-table__cell eds-table__empty"><slot name="empty">{{ emptyText }}</slot></td>
        </tr>
        <tr v-for="(row, index) in rows" :key="keyOf(row, index)" class="eds-table__row">
          <td v-for="column in columns" :key="column.key" :class="getTableCellClassName({ align: column.align })">
            <slot :name="`cell-${column.key}`" :row="row" :value="valueOf(row, column.key)" :index="index">{{ getTableCellText(valueOf(row, column.key)) }}</slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
