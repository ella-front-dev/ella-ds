import { describe, expect, it } from 'vitest';
import {
  getTableCaptionClassName,
  getTableCellClassName,
  getTableCellText,
  getTableClassName,
  getTableColumnStyle,
  getTableWrapperAttrs,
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
  it('래퍼는 caption을 이름으로 쓰는 영역', () => {
    expect(getTableWrapperAttrs('매출')).toEqual({ class: 'eds-table-wrapper', role: 'region', 'aria-label': '매출' });
  });
});
