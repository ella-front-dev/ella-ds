<script setup lang="ts">
import { computed } from 'vue';
import {
  TABLE_EMPTY_TEXT,
  getTableCaptionClassName,
  getTableCellClassName,
  getTableCellText,
  getTableClassName,
  getTableColumnStyle,
  getTableWrapperAttrs,
} from '@ella-ds/core';
import type { TableAlign, TableDensity } from './types';

export interface TableColumn {
  key: string;
  header: string;
  // 숫자 열은 end (오른쪽 정렬, 고정폭 숫자)
  align?: TableAlign;
  // 숫자는 px
  width?: number | string;
}

// 데이터 표. 셀 모양은 cell-<key> 슬롯({ row, value, index })으로, 빈 상태는 empty 슬롯이나 emptyText로 바꾼다
// 정렬·선택·페이지네이션은 없다. 나머지 속성(class 등)은 스크롤 래퍼에 붙는다
const props = withDefaults(
  defineProps<{
    columns: readonly TableColumn[];
    rows: readonly Record<string, unknown>[];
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

const wrapper = computed(() => getTableWrapperAttrs(props.caption));
const tableClass = computed(() => getTableClassName({ density: props.density }));
const captionClass = computed(() => getTableCaptionClassName({ hidden: props.hideCaption }));
const keyOf = (row: Record<string, unknown>, index: number) => (props.rowKey === undefined ? index : String(row[props.rowKey]));
</script>

<template>
  <div v-bind="wrapper" tabindex="0">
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
            <slot :name="`cell-${column.key}`" :row="row" :value="row[column.key]" :index="index">{{ getTableCellText(row[column.key]) }}</slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
