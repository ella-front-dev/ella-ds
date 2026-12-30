import { DATE_PICKER_LABELS, getDayLabel, isDateDisabled, isValidDate } from './date-picker';
import type { DateLimits } from './date-picker';

// 기간 값. 날짜는 'YYYY-MM-DD', 비었으면 ''. 종료일 null은 무기한
export interface DateRangeValue {
  start: string;
  end: string | null;
}

export const DATE_RANGE_CLASS_NAMES = {
  root: 'eds-date-range',
  legend: 'eds-date-range__legend',
  control: 'eds-date-range__control',
  field: 'eds-date-range__field',
  label: 'eds-date-range__label',
  input: 'eds-date-range__input',
  separator: 'eds-date-range__separator',
  toggle: 'eds-date-range__toggle',
  status: 'eds-date-range__status',
  indefinite: 'eds-date-range__indefinite',
} as const;

// 화면 문구 기본값 (한국어). {start}·{end} 자리에 날짜 이름이 들어간다. 달력 공통 문구는 DATE_PICKER_LABELS를 이어 쓴다
export const DATE_RANGE_LABELS = {
  ...DATE_PICKER_LABELS,
  openCalendar: '기간 달력 열기',
  start: '시작일',
  end: '종료일',
  indefinite: '무기한',
  pickStart: '시작일을 고르세요.',
  pickEnd: '시작일 {start}. 종료일을 고르세요.',
  startSuffix: '시작일',
  endSuffix: '종료일',
  outOfOrder: '종료일은 시작일 이후여야 합니다.',
  required: '기간을 입력하세요.',
};
export type DateRangeLabels = typeof DATE_RANGE_LABELS;

export function formatRangeText(template: string, { start = '', end = '' }: { start?: string; end?: string }): string {
  return template.replace('{start}', start).replace('{end}', end);
}

// 달력에서 고르는 중인 단계: 'start'는 시작일을, 'end'는 종료일을 고를 차례
export type RangePickPhase = 'start' | 'end';

export interface RangeDraft {
  phase: RangePickPhase;
  start: string;
  end: string;
}

// 달력에서 날짜를 하나 눌렀을 때의 다음 상태.
// 시작일 차례면 그 날이 시작일(무기한이면 바로 끝). 종료일 차례에 시작일보다 앞 날을 누르면 그 날을 새 시작일로 삼는다.
// done이 true면 고르기가 끝났고 value를 내보내면 된다
export function applyRangePick(draft: RangeDraft, date: string, { indefinite = false }: { indefinite?: boolean } = {}): { draft: RangeDraft; done: boolean; value?: DateRangeValue } {
  if (indefinite) return { draft: { phase: 'start', start: date, end: '' }, done: true, value: { start: date, end: null } };
  if (draft.phase === 'start' || date < draft.start) return { draft: { phase: 'end', start: date, end: '' }, done: false };
  return { draft: { phase: 'start', start: draft.start, end: date }, done: true, value: { start: draft.start, end: date } };
}

// 달력을 열 때의 고르기 상태. 시작일만 있고 종료일이 비었으면(무기한 아님) 종료일 차례부터 이어서 고른다
export function getInitialRangeDraft({ start, end }: DateRangeValue): RangeDraft {
  const validStart = isValidDate(start) ? start : '';
  if (validStart && end === '') return { phase: 'end', start: validStart, end: '' };
  return { phase: 'start', start: validStart, end: end && isValidDate(end) ? end : '' };
}

// 칸 하나의 기간 상태. 종료일 차례에는 preview(마우스를 올린 칸·포커스 칸)를 임시 종료일로 칠한다.
// preview가 시작일과 같으면 칠하지 않는다 (시작일을 막 고른 칸이 '종료일'로 읽히지 않게)
export function getRangeDayState(date: string, { start, end, preview }: { start: string; end: string; preview?: string }) {
  const last = end || (preview && start && preview > start ? preview : '');
  return {
    isStart: start !== '' && date === start,
    isEnd: last !== '' && date === last,
    inRange: start !== '' && last !== '' && date > start && date < last,
  };
}

export function getRangeDayClassName({
  isStart = false,
  isEnd = false,
  inRange = false,
  today = false,
  disabled = false,
}: { isStart?: boolean; isEnd?: boolean; inRange?: boolean; today?: boolean; disabled?: boolean } = {}): string {
  return [
    'eds-date-picker__day',
    (isStart || isEnd) && 'eds-date-picker__day--selected',
    isStart && 'eds-date-range__day--start',
    isEnd && 'eds-date-range__day--end',
    inRange && 'eds-date-range__day--in-range',
    today && 'eds-date-picker__day--today',
    disabled && 'eds-date-picker__day--disabled',
  ]
    .filter(Boolean)
    .join(' ');
}

// 시작·종료·사이 칸은 aria-selected. 시작·종료 칸은 이름 뒤에 '시작일'·'종료일'을 붙인다
export function getRangeDayA11y({
  date,
  isStart = false,
  isEnd = false,
  inRange = false,
  focused = false,
  today = false,
  disabled = false,
  labels = DATE_RANGE_LABELS,
}: {
  date: string;
  isStart?: boolean;
  isEnd?: boolean;
  inRange?: boolean;
  focused?: boolean;
  today?: boolean;
  disabled?: boolean;
  labels?: Pick<DateRangeLabels, 'weekdaysLong' | 'startSuffix' | 'endSuffix'>;
}) {
  const suffix = [isStart && labels.startSuffix, isEnd && labels.endSuffix].filter(Boolean).join(', ');
  return {
    role: 'gridcell' as const,
    tabIndex: focused ? 0 : -1,
    'aria-selected': isStart || isEnd || inRange ? ('true' as const) : undefined,
    'aria-disabled': disabled ? ('true' as const) : undefined,
    'aria-current': today ? ('date' as const) : undefined,
    'aria-label': suffix ? `${getDayLabel(date, labels)}, ${suffix}` : getDayLabel(date, labels),
  };
}

// 고르는 단계를 알려 주는 문구 (aria-live로 읽힌다)
export function getRangeStatusText(draft: RangeDraft, labels: Pick<DateRangeLabels, 'pickStart' | 'pickEnd' | 'weekdaysLong'> = DATE_RANGE_LABELS): string {
  if (draft.phase === 'end' && isValidDate(draft.start)) return formatRangeText(labels.pickEnd, { start: getDayLabel(draft.start, labels) });
  return labels.pickStart;
}

// 기간 검사. 처음 문제가 있는 칸과 메시지를 돌려준다 (없으면 undefined).
// 필수면 시작일, 그리고 무기한이 아닌 경우 종료일이 있어야 한다. 형식·범위는 칸마다, 순서는 종료일 칸의 문제로 본다
export function getDateRangeError(
  { start, end }: DateRangeValue,
  { min, max, required = false, labels = DATE_RANGE_LABELS }: DateLimits & { required?: boolean; labels?: Pick<DateRangeLabels, 'invalid' | 'outOfRange' | 'outOfOrder' | 'required'> } = {},
): { field: 'start' | 'end'; message: string } | undefined {
  if (required && start === '') return { field: 'start', message: labels.required };
  if (required && end === '') return { field: 'end', message: labels.required };
  for (const [field, value] of [['start', start], ['end', end ?? '']] as const) {
    if (value === '') continue;
    if (!isValidDate(value)) return { field, message: labels.invalid };
    if (isDateDisabled(value, { min, max })) return { field, message: labels.outOfRange };
  }
  if (end && start && end < start) return { field: 'end', message: labels.outOfOrder };
  return undefined;
}

// 무기한을 켜고 끌 때의 값. 끌 때는 기억해 둔 종료일(없으면 '')로 되돌린다
export function toggleIndefinite(value: DateRangeValue, indefinite: boolean, rememberedEnd = ''): DateRangeValue {
  return indefinite ? { start: value.start, end: null } : { start: value.start, end: rememberedEnd };
}

// 입력란 id 등 연결. aria-controls는 대화상자가 열렸을 때만
export function getDateRangeA11y({ baseId, open }: { baseId: string; open: boolean }) {
  const dialogId = `${baseId}-dialog`;
  const headingId = `${baseId}-heading`;
  return {
    startId: `${baseId}-start`,
    endId: `${baseId}-end`,
    indefiniteId: `${baseId}-indefinite`,
    errorId: `${baseId}-error`,
    helpId: `${baseId}-help`,
    statusId: `${baseId}-status`,
    toggle: { 'aria-haspopup': 'dialog' as const, 'aria-expanded': open ? ('true' as const) : ('false' as const), 'aria-controls': open ? dialogId : undefined },
    dialog: { id: dialogId, role: 'dialog' as const, 'aria-modal': 'true' as const, 'aria-labelledby': headingId },
    heading: { id: headingId, 'aria-live': 'polite' as const },
    grid: { role: 'grid' as const, 'aria-labelledby': headingId },
  };
}
