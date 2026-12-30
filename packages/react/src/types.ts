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
export type DisclosureHeadingLevel = 2 | 3 | 4 | 5 | 6;
export interface TabItem {
  key: string;
  label: string;
  disabled?: boolean;
}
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
export interface DateRangeValue {
  start: string;
  end: string | null;
}
