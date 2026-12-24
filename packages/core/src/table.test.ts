import { describe, expect, it } from 'vitest';
import {
  getTableCaptionClassName,
  getTableCellClassName,
  getTableCellText,
  getTableClassName,
  getTableColumnStyle,
  getTableCellValue,
  getTableCaptionWarning,
  TABLE_EMPTY_CAPTION_WARNING,
  getTableWrapperAttrs,
  isTableOverflowing,
} from './table';

describe('table', () => {
  it('density', () => {
    expect(getTableClassName()).toBe('eds-table');
    expect(getTableClassName({ density: 'compact' })).toBe('eds-table eds-table--compact');
  });
  it('caption 숨김', () => {
    expect(getTableCaptionClassName()).toBe('eds-table__caption');
    expect(getTableCaptionClassName({ hidden: true })).toBe('eds-table__caption eds-table__caption--hidden');
  });
  it('셀 정렬과 머리글', () => {
    expect(getTableCellClassName()).toBe('eds-table__cell');
    expect(getTableCellClassName({ align: 'end' })).toBe('eds-table__cell eds-table__cell--end');
    expect(getTableCellClassName({ align: 'center', header: true })).toBe('eds-table__header eds-table__cell--center');
  });
  it('열 너비: 숫자는 px', () => {
    expect(getTableColumnStyle()).toBeUndefined();
    expect(getTableColumnStyle(120)).toEqual({ width: '120px' });
    expect(getTableColumnStyle('20%')).toEqual({ width: '20%' });
  });
  it('셀 값: null·undefined는 빈 칸', () => {
    expect(getTableCellText(null)).toBe('');
    expect(getTableCellText(undefined)).toBe('');
    expect(getTableCellText(0)).toBe('0');
    expect(getTableCellText('a')).toBe('a');
  });
  it('넘치지 않는 래퍼는 영역·탭 정지가 없다', () => {
    expect(getTableWrapperAttrs('매출')).toEqual({ class: 'eds-table-wrapper', role: undefined, 'aria-label': undefined, tabindex: undefined });
  });
  it('넘치는 래퍼는 caption을 이름으로 쓰는 포커스 가능한 영역', () => {
    expect(getTableWrapperAttrs('매출', true)).toEqual({ class: 'eds-table-wrapper', role: 'region', 'aria-label': '매출', tabindex: 0 });
  });
  it('스크롤 폭이 보이는 폭보다 클 때만 넘친다', () => {
    expect(isTableOverflowing(500, 300)).toBe(true);
    expect(isTableOverflowing(300, 300)).toBe(false);
  });
  it('interface 행에서도 key로 값을 읽는다', () => {
    interface Order { id: number; name: string }
    const row: Order = { id: 1, name: 'a' };
    expect(getTableCellValue(row, 'name')).toBe('a');
    expect(getTableCellValue(row, 'none')).toBeUndefined();
  });
  it('빈·공백 caption이면 경고 문구', () => {
    expect(getTableCaptionWarning('')).toBe(TABLE_EMPTY_CAPTION_WARNING);
    expect(getTableCaptionWarning('   ')).toBe(TABLE_EMPTY_CAPTION_WARNING);
    expect(getTableCaptionWarning('매출')).toBeUndefined();
  });
});
