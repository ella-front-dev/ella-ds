import type { ReactNode } from 'react';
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

export interface TableColumn<Row extends Record<string, unknown> = Record<string, unknown>> {
  key: string;
  header: string;
  // 숫자 열은 end (오른쪽 정렬, 고정폭 숫자)
  align?: TableAlign;
  // 숫자는 px
  width?: number | string;
  // 셀 내용을 바꾼다 (Vue의 cell-<key> 슬롯)
  render?: (row: Row, index: number) => ReactNode;
}

export interface TableProps<Row extends Record<string, unknown> = Record<string, unknown>> {
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  // 표의 접근성 이름 (필수). hideCaption이면 화면에서만 숨긴다
  caption: string;
  hideCaption?: boolean;
  emptyText?: ReactNode;
  density?: TableDensity;
  // 행을 구분하는 값이 든 열 이름 (없으면 순서)
  rowKey?: keyof Row & string;
  // 스크롤 래퍼에 붙는다
  className?: string;
}

// 데이터 표. 정렬·선택·페이지네이션은 없다
export function Table<Row extends Record<string, unknown>>({
  columns,
  rows,
  caption,
  hideCaption,
  emptyText = TABLE_EMPTY_TEXT,
  density,
  rowKey,
  className,
}: TableProps<Row>) {
  const { class: wrapperClass, ...wrapper } = getTableWrapperAttrs(caption);
  return (
    <div {...wrapper} className={[wrapperClass, className].filter(Boolean).join(' ')} tabIndex={0}>
      <table className={getTableClassName({ density })}>
        <caption className={getTableCaptionClassName({ hidden: hideCaption })}>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={getTableCellClassName({ align: column.align, header: true })} style={getTableColumnStyle(column.width)}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="eds-table__cell eds-table__empty">
                {emptyText}
              </td>
            </tr>
          )}
          {rows.map((row, index) => (
            <tr key={rowKey === undefined ? index : String(row[rowKey])} className="eds-table__row">
              {columns.map((column) => (
                <td key={column.key} className={getTableCellClassName({ align: column.align })}>
                  {column.render ? column.render(row, index) : getTableCellText(row[column.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
