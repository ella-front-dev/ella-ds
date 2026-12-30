import type { Rule } from './validation';

// 날짜는 'YYYY-MM-DD' 문자열로 주고받는다. Date 객체를 쓰지 않고 정수로 계산해서 시간대 때문에 하루가 밀리지 않는다
// 같은 형식이라 문자열 비교(<, >)가 곧 날짜 비교다

export interface DateParts {
  year: number;
  month: number;
  day: number;
}

export const DATE_PICKER_CLASS_NAMES = {
  root: 'eds-date-picker',
  control: 'eds-date-picker__control',
  input: 'eds-date-picker__input',
  toggle: 'eds-date-picker__toggle',
  popover: 'eds-date-picker__popover',
  header: 'eds-date-picker__header',
  heading: 'eds-date-picker__heading',
  nav: 'eds-date-picker__nav',
  grid: 'eds-date-picker__grid',
  weekday: 'eds-date-picker__weekday',
} as const;

// 화면 문구 기본값 (한국어). 래퍼의 labels prop으로 일부만 바꿀 수 있다
export const DATE_PICKER_LABELS = {
  openCalendar: '달력 열기',
  dialog: '날짜 선택',
  prevMonth: '이전 달',
  nextMonth: '다음 달',
  placeholder: 'YYYY-MM-DD',
  invalid: '날짜를 YYYY-MM-DD 형식으로 입력하세요.',
  outOfRange: '고를 수 없는 날짜입니다.',
  weekdays: ['일', '월', '화', '수', '목', '금', '토'] as readonly string[],
  weekdaysLong: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'] as readonly string[],
};
export type DatePickerLabels = typeof DATE_PICKER_LABELS;

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;
}

// 'YYYY-MM-DD'이면서 실제로 있는 날짜일 때만 나눠 준다 (2월 30일 등은 null)
export function parseDate(text: string): DateParts | null {
  const match = DATE_PATTERN.exec(text);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > getDaysInMonth(year, month)) return null;
  return { year, month, day };
}

export function isValidDate(text: string): boolean {
  return parseDate(text) !== null;
}

export function toDateString(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// 1970-01-01부터 며칠째인지와 그 반대 (그레고리력 정수 계산)
function toDayNumber({ year, month, day }: DateParts): number {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

function fromDayNumber(days: number): DateParts {
  const z = days + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  return { year: yoe + era * 400 + (month <= 2 ? 1 : 0), month, day };
}

function mustParse(date: string): DateParts {
  const parts = parseDate(date);
  if (!parts) throw new RangeError(`올바른 날짜가 아닙니다: ${date}`);
  return parts;
}

// 0 = 일요일 … 6 = 토요일 (1970-01-01은 목요일)
export function getWeekday(date: string): number {
  return (((toDayNumber(mustParse(date)) + 4) % 7) + 7) % 7;
}

export function addDays(date: string, amount: number): string {
  const { year, month, day } = fromDayNumber(toDayNumber(mustParse(date)) + amount);
  return toDateString(year, month, day);
}

// 달을 옮기고 그 달에 없는 날은 마지막 날로 맞춘다 (1월 31일 + 1달 = 2월 28·29일)
export function addMonths(date: string, amount: number): string {
  const { year, month, day } = mustParse(date);
  const index = year * 12 + (month - 1) + amount;
  const nextYear = Math.floor(index / 12);
  const nextMonth = index - nextYear * 12 + 1;
  return toDateString(nextYear, nextMonth, Math.min(day, getDaysInMonth(nextYear, nextMonth)));
}

export interface DateLimits {
  min?: string;
  max?: string;
}

// 형식이 틀린 min·max('2026-1-5' 등)는 없는 것으로 본다 (계산 중 오류로 화면이 멈추지 않게)
function validLimit(limit?: string): string | undefined {
  return limit !== undefined && isValidDate(limit) ? limit : undefined;
}

export function isDateDisabled(date: string, limits: DateLimits = {}): boolean {
  const min = validLimit(limits.min);
  const max = validLimit(limits.max);
  return (min !== undefined && date < min) || (max !== undefined && date > max);
}

export function clampDate(date: string, limits: DateLimits = {}): string {
  const min = validLimit(limits.min);
  const max = validLimit(limits.max);
  if (min !== undefined && date < min) return min;
  if (max !== undefined && date > max) return max;
  return date;
}

// 네 자리 연도로 나타낼 수 있는 범위
const FIRST_DATE = '0001-01-01';
const LAST_DATE = '9999-12-31';

// 손으로 입력한 값을 'YYYY-MM-DD'로 맞춘다: 20261229, 2026.12.29, 2026/1/5, 2026-1-5 등.
// 실제 날짜가 아니면 앞뒤 공백만 빼고 그대로 돌려준다 (검증 규칙이 오류를 보여 준다)
export function normalizeDateText(text: string): string {
  const trimmed = text.trim();
  const match = /^(\d{4})(\d{2})(\d{2})$/.exec(trimmed) ?? /^(\d{4})\s*[-./]\s*(\d{1,2})\s*[-./]\s*(\d{1,2})\.?$/.exec(trimmed);
  if (!match) return trimmed;
  const candidate = toDateString(Number(match[1]), Number(match[2]), Number(match[3]));
  return isValidDate(candidate) ? candidate : trimmed;
}

// 한 달 달력: 일요일부터 시작하는 7칸짜리 주 목록. 그 달이 아닌 칸은 null (빈 칸)
export function getMonthGrid(year: number, month: number): (string | null)[][] {
  const first = toDateString(year, month, 1);
  const lead = getWeekday(first);
  const total = getDaysInMonth(year, month);
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let day = 1; day <= total; day++) cells.push(toDateString(year, month, day));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

// 달력 칸에서 키 하나로 옮겨 갈 날짜 (W3C APG 날짜 선택 대화상자 규칙).
// 화살표 좌우 하루·상하 한 주, Home·End 그 주의 일요일·토요일, PageUp·PageDown 한 달(Shift와 함께면 한 해).
// min·max 밖으로는 나가지 않는다. 달력 키가 아니면 null
export function getNextFocusDate(date: string, key: string, { shift = false, min, max }: DateLimits & { shift?: boolean } = {}): string | null {
  let next: string;
  switch (key) {
    case 'ArrowLeft':
      next = addDays(date, -1);
      break;
    case 'ArrowRight':
      next = addDays(date, 1);
      break;
    case 'ArrowUp':
      next = addDays(date, -7);
      break;
    case 'ArrowDown':
      next = addDays(date, 7);
      break;
    case 'Home':
      next = addDays(date, -getWeekday(date));
      break;
    case 'End':
      next = addDays(date, 6 - getWeekday(date));
      break;
    case 'PageUp':
      next = addMonths(date, shift ? -12 : -1);
      break;
    case 'PageDown':
      next = addMonths(date, shift ? 12 : 1);
      break;
    default:
      return null;
  }
  // 0001년 이전·9999년 이후로 넘어가면 형식이 깨지므로 그 끝에서 멈춘다
  if (next.startsWith('-') || next < FIRST_DATE) next = FIRST_DATE;
  else if (next.length > 10 || next > LAST_DATE) next = LAST_DATE;
  return clampDate(next, { min, max });
}

// 보이는 달에서 이전·다음 달로 넘어갈 수 있는지. 넘어갈 달이 통째로 min·max 밖(또는 0001~9999 밖)이면 false
export function getMonthNavState(year: number, month: number, limits: DateLimits = {}): { prev: boolean; next: boolean } {
  const min = validLimit(limits.min) ?? FIRST_DATE;
  const max = validLimit(limits.max) ?? LAST_DATE;
  return {
    prev: min < toDateString(year, month, 1),
    next: max > toDateString(year, month, getDaysInMonth(year, month)),
  };
}

// 막힌 이전·다음 달 버튼: disabled 대신 aria-disabled를 써서 누르던 중에 포커스가 사라지지 않게 한다
export function getMonthNavA11y(enabled: boolean) {
  return { 'aria-disabled': enabled ? undefined : ('true' as const) };
}

export function getMonthLabel(year: number, month: number): string {
  return `${year}년 ${month}월`;
}

// 칸의 접근성 이름: '2026년 12월 29일 화요일'
export function getDayLabel(date: string, labels: Pick<DatePickerLabels, 'weekdaysLong'> = DATE_PICKER_LABELS): string {
  const { year, month, day } = mustParse(date);
  return `${year}년 ${month}월 ${day}일 ${labels.weekdaysLong[getWeekday(date)] ?? ''}`.trim();
}

export function getCalendarDayClassName({ selected = false, today = false, disabled = false }: { selected?: boolean; today?: boolean; disabled?: boolean } = {}): string {
  return ['eds-date-picker__day', selected && 'eds-date-picker__day--selected', today && 'eds-date-picker__day--today', disabled && 'eds-date-picker__day--disabled']
    .filter(Boolean)
    .join(' ');
}

// 포커스가 있는 칸만 Tab으로 들어간다(tabIndex 0). 나머지는 화살표로 옮긴다
export function getCalendarDayA11y({
  date,
  selected = false,
  focused = false,
  today = false,
  disabled = false,
  labels = DATE_PICKER_LABELS,
}: {
  date: string;
  selected?: boolean;
  focused?: boolean;
  today?: boolean;
  disabled?: boolean;
  labels?: Pick<DatePickerLabels, 'weekdaysLong'>;
}) {
  return {
    role: 'gridcell' as const,
    tabIndex: focused ? 0 : -1,
    'aria-selected': selected ? ('true' as const) : undefined,
    'aria-disabled': disabled ? ('true' as const) : undefined,
    'aria-current': today ? ('date' as const) : undefined,
    'aria-label': getDayLabel(date, labels),
  };
}

// 열기 버튼·대화상자·달력 표의 연결. aria-controls는 대화상자가 있을 때(열렸을 때)만 붙인다
export function getDatePickerA11y({ baseId, open }: { baseId: string; open: boolean }) {
  const dialogId = `${baseId}-dialog`;
  const headingId = `${baseId}-heading`;
  return {
    inputId: `${baseId}-input`,
    toggle: { 'aria-haspopup': 'dialog' as const, 'aria-expanded': open ? ('true' as const) : ('false' as const), 'aria-controls': open ? dialogId : undefined },
    dialog: { id: dialogId, role: 'dialog' as const, 'aria-modal': 'true' as const, 'aria-labelledby': headingId },
    heading: { id: headingId, 'aria-live': 'polite' as const },
    grid: { role: 'grid' as const, 'aria-labelledby': headingId },
  };
}

// 달력을 열 때 포커스할 날짜: 올바른 값이면 그 날짜, 아니면 오늘. min·max 안으로 맞춘다
export function getInitialFocusDate(value: string, today: string, limits: DateLimits = {}): string {
  return clampDate(isValidDate(value) ? value : today, limits);
}

// 날짜 입력란 기본 규칙: 비었으면 통과(필수는 rules.required로), 형식이 틀리거나 min·max 밖이면 메시지
export function getDateRule({ min, max, labels = DATE_PICKER_LABELS }: DateLimits & { labels?: Pick<DatePickerLabels, 'invalid' | 'outOfRange'> } = {}): Rule {
  return (value) => {
    if (value === '') return true;
    if (!isValidDate(value)) return labels.invalid;
    if (isDateDisabled(value, { min, max })) return labels.outOfRange;
    return true;
  };
}
