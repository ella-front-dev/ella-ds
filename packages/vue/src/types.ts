// core는 번들에 들어가 배포되지 않으므로, 공개 타입(.d.ts에 나타나는 것)은 이 패키지 안에 둔다.
// core의 타입과 같은지는 types.test.ts가 컴파일 단계에서 확인한다.
export type ControlSize = 'sm' | 'md' | 'lg';
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type BadgeVariant = 'neutral' | 'info' | 'success' | 'danger' | 'accent';
export type AlertVariant = 'info' | 'success' | 'danger';
export type AlertRole = 'alert' | 'status' | 'none';
export type CardShadow = 'none' | 'sm' | 'md';
export type SkeletonVariant = 'text' | 'rect' | 'circle';
export type LinkTone = 'default' | 'muted' | 'accent';
export type LinkUnderline = 'hover' | 'always' | 'none';
export type ColorMode = 'light' | 'dark' | 'system';
export type ResolvedColorMode = 'light' | 'dark';
export type Rule = (value: string) => true | string;
export type TableAlign = 'start' | 'center' | 'end';
export type TableDensity = 'default' | 'compact';
// 표 열 정의 (core TableColumn과 같은 모양. types.test.ts가 확인한다). 셀 모양은 cell-<key> 슬롯으로 바꾼다
export interface TableColumn {
  key: string;
  header: string;
  // 숫자 열은 end (오른쪽 정렬, 고정폭 숫자)
  align?: TableAlign;
  // 숫자는 px, 문자열은 그대로 (예: '20%')
  width?: number | string;
}
export type DisclosureHeadingLevel = 2 | 3 | 4 | 5 | 6;
// 탭 정의 (core TabItem과 같은 모양. types.test.ts가 확인한다). 패널 내용은 item.key 이름의 슬롯으로 넣는다
export interface TabItem {
  key: string;
  label: string;
  disabled?: boolean;
}
// 날짜 선택기 화면 문구 (core DatePickerLabels와 같은 모양. types.test.ts가 확인한다)
export interface DatePickerLabels {
  openCalendar: string;
  dialog: string;
  prevMonth: string;
  nextMonth: string;
  placeholder: string;
  invalid: string;
  outOfRange: string;
  weekdays: readonly string[];
  weekdaysLong: readonly string[];
}
// 기간 값 (core DateRangeValue와 같은 모양). 날짜 'YYYY-MM-DD', 비었으면 '', 종료일 null은 무기한
export interface DateRangeValue {
  start: string;
  end: string | null;
}
// 기간 선택기 화면 문구 (core DateRangeLabels와 같은 모양. types.test.ts가 확인한다)
export interface DateRangeLabels extends DatePickerLabels {
  start: string;
  end: string;
  indefinite: string;
  pickStart: string;
  pickEnd: string;
  startSuffix: string;
  endSuffix: string;
  outOfOrder: string;
  required: string;
}
