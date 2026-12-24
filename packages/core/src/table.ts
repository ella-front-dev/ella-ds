import type { TableAlign, TableDensity } from './types';

// 열 정의. 셀 모양을 바꾸는 렌더 방법(Vue 슬롯·React render)은 프레임워크마다 달라 각 래퍼가 더한다
export interface TableColumn {
  key: string;
  header: string;
  // 숫자 열은 end(오른쪽 정렬, 자릿수 고정폭 숫자)
  align?: TableAlign;
  // 숫자는 px, 문자열은 그대로 (예: '20%')
  width?: number | string;
}

// 행은 interface 타입도 받도록 object로 둔다. 열 key로 값을 읽을 때만 인덱스 접근으로 캐스트한다
export function getTableCellValue(row: object, key: string): unknown {
  return (row as Record<string, unknown>)[key];
}

// caption은 표의 접근성 이름이라 비면 안 된다. 비었으면 개발 모드 경고 문구를, 아니면 undefined를 돌려준다
export const TABLE_EMPTY_CAPTION_WARNING = '[ella-ds] Table: caption이 비어 있습니다. 표의 접근성 이름이 되므로 내용을 넣으세요 (화면에서 숨기려면 hideCaption).';
export function getTableCaptionWarning(caption: string | undefined): string | undefined {
  return caption === undefined || caption.trim() === '' ? TABLE_EMPTY_CAPTION_WARNING : undefined;
}

export const TABLE_EMPTY_TEXT = '표시할 데이터가 없습니다';

export function getTableClassName({ density = 'default' }: { density?: TableDensity } = {}): string {
  return density === 'compact' ? 'eds-table eds-table--compact' : 'eds-table';
}

// hidden이면 화면에서만 숨긴다 (표의 접근성 이름은 유지)
export function getTableCaptionClassName({ hidden = false }: { hidden?: boolean } = {}): string {
  return hidden ? 'eds-table__caption eds-table__caption--hidden' : 'eds-table__caption';
}

export function getTableCellClassName({ align = 'start', header = false }: { align?: TableAlign; header?: boolean } = {}): string {
  return [header ? 'eds-table__header' : 'eds-table__cell', align !== 'start' && `eds-table__cell--${align}`].filter(Boolean).join(' ');
}

export function getTableColumnStyle(width?: number | string): { width: string } | undefined {
  if (width === undefined || width === '') return undefined;
  return { width: typeof width === 'number' ? `${width}px` : width };
}

// 셀 기본 표시. null·undefined는 빈 칸
export function getTableCellText(value: unknown): string {
  return value === null || value === undefined ? '' : String(value);
}

// 가로로 넘치면 스크롤하는 래퍼. 실제로 넘칠 때만 키보드로 스크롤할 수 있게 포커스를 받고, 영역 이름은 caption을 쓴다
// (넘치지 않는 표에 탭 정지·영역을 만들지 않는다. 넘침 여부는 래퍼가 DOM을 재서 넘긴다)
export function getTableWrapperAttrs(caption: string, overflowing = false) {
  if (!overflowing) return { class: 'eds-table-wrapper', role: undefined, 'aria-label': undefined, tabindex: undefined };
  return { class: 'eds-table-wrapper', role: 'region' as const, 'aria-label': caption, tabindex: 0 };
}

/** 래퍼가 가로로 넘치는지 (스크롤 폭이 보이는 폭보다 크면) */
export function isTableOverflowing(scrollWidth: number, clientWidth: number): boolean {
  return scrollWidth > clientWidth;
}
