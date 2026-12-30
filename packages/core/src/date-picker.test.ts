import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  clampDate,
  getCalendarDayA11y,
  getCalendarDayClassName,
  getDatePickerA11y,
  getDateRule,
  getDayLabel,
  getDaysInMonth,
  getInitialFocusDate,
  getMonthGrid,
  getMonthLabel,
  getMonthNavA11y,
  getMonthNavState,
  getNextFocusDate,
  getWeekday,
  isDateDisabled,
  isValidDate,
  normalizeDateText,
  parseDate,
  toDateString,
} from './date-picker';

describe('parseDate·isValidDate', () => {
  it('YYYY-MM-DD를 나눈다', () => {
    expect(parseDate('2026-12-29')).toEqual({ year: 2026, month: 12, day: 29 });
  });
  it('없는 날짜와 다른 형식은 null', () => {
    for (const text of ['2026-02-29', '2026-13-01', '2026-00-10', '2026-04-31', '2026-1-5', '20261229', '', 'abc']) {
      expect(parseDate(text)).toBeNull();
    }
  });
  it('윤년 2월 29일은 올바르다', () => {
    expect(isValidDate('2024-02-29')).toBe(true);
    expect(isValidDate('2000-02-29')).toBe(true);
    expect(isValidDate('1900-02-29')).toBe(false);
  });
  it('getDaysInMonth', () => {
    expect(getDaysInMonth(2026, 2)).toBe(28);
    expect(getDaysInMonth(2024, 2)).toBe(29);
    expect(getDaysInMonth(2026, 12)).toBe(31);
  });
});

describe('날짜 계산', () => {
  it('toDateString은 0을 채운다', () => {
    expect(toDateString(2026, 1, 5)).toBe('2026-01-05');
  });
  it('getWeekday: 0=일요일', () => {
    expect(getWeekday('1970-01-01')).toBe(4);
    expect(getWeekday('2026-12-29')).toBe(2);
    expect(getWeekday('2026-11-01')).toBe(0);
    expect(getWeekday('1969-12-31')).toBe(3);
  });
  it('addDays는 달·해를 넘는다', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29');
    expect(addDays('2026-01-01', -7)).toBe('2025-12-25');
  });
  it('addMonths는 없는 날을 그 달 마지막 날로 맞춘다', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2024-01-31', 1)).toBe('2024-02-29');
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-15');
    expect(addMonths('2026-01-15', -1)).toBe('2025-12-15');
    expect(addMonths('2024-02-29', 12)).toBe('2025-02-28');
  });
  it('잘못된 날짜로 계산하면 오류', () => {
    expect(() => addDays('2026-02-30', 1)).toThrow(RangeError);
  });
});

describe('min·max', () => {
  it('isDateDisabled·clampDate', () => {
    const limits = { min: '2026-12-10', max: '2026-12-20' };
    expect(isDateDisabled('2026-12-09', limits)).toBe(true);
    expect(isDateDisabled('2026-12-10', limits)).toBe(false);
    expect(isDateDisabled('2026-12-21', limits)).toBe(true);
    expect(clampDate('2026-12-01', limits)).toBe('2026-12-10');
    expect(clampDate('2026-12-31', limits)).toBe('2026-12-20');
    expect(clampDate('2026-12-15')).toBe('2026-12-15');
  });
  it('형식이 틀린 min·max는 무시한다', () => {
    expect(isDateDisabled('2026-01-01', { min: '2026-1-5' })).toBe(false);
    expect(clampDate('2026-01-01', { min: '2026-1-5', max: 'x' })).toBe('2026-01-01');
    expect(getNextFocusDate('2026-01-01', 'ArrowLeft', { min: '2026-1-5' })).toBe('2025-12-31');
  });
});

describe('normalizeDateText', () => {
  it('여러 형식을 YYYY-MM-DD로 맞춘다', () => {
    expect(normalizeDateText('20261229')).toBe('2026-12-29');
    expect(normalizeDateText('2026.12.29')).toBe('2026-12-29');
    expect(normalizeDateText('2026. 1. 5.')).toBe('2026-01-05');
    expect(normalizeDateText('2026/1/5')).toBe('2026-01-05');
    expect(normalizeDateText(' 2026-1-5 ')).toBe('2026-01-05');
  });
  it('실제 날짜가 아니면 공백만 뺀다', () => {
    expect(normalizeDateText(' 2026-02-30 ')).toBe('2026-02-30');
    expect(normalizeDateText('내일')).toBe('내일');
    expect(normalizeDateText('')).toBe('');
  });
});

describe('getMonthGrid', () => {
  it('일요일부터 7칸씩, 그 달이 아닌 칸은 null', () => {
    const weeks = getMonthGrid(2026, 12);
    expect(weeks).toHaveLength(5);
    expect(weeks[0]).toEqual([null, null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']);
    expect(weeks[4]).toEqual(['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', null, null]);
  });
  it('6주가 필요한 달', () => {
    expect(getMonthGrid(2026, 8)).toHaveLength(6);
  });
  it('일요일에 시작하는 달은 앞 빈칸이 없다', () => {
    expect(getMonthGrid(2026, 11)[0]?.[0]).toBe('2026-11-01');
    expect(getMonthGrid(2026, 2)).toHaveLength(4);
  });
});

describe('getNextFocusDate', () => {
  const date = '2026-12-16'; // 수요일
  it('화살표·Home·End·PageUp·PageDown', () => {
    expect(getNextFocusDate(date, 'ArrowLeft')).toBe('2026-12-15');
    expect(getNextFocusDate(date, 'ArrowRight')).toBe('2026-12-17');
    expect(getNextFocusDate(date, 'ArrowUp')).toBe('2026-12-09');
    expect(getNextFocusDate(date, 'ArrowDown')).toBe('2026-12-23');
    expect(getNextFocusDate(date, 'Home')).toBe('2026-12-13');
    expect(getNextFocusDate(date, 'End')).toBe('2026-12-19');
    expect(getNextFocusDate(date, 'PageUp')).toBe('2026-11-16');
    expect(getNextFocusDate(date, 'PageDown')).toBe('2027-01-16');
    expect(getNextFocusDate(date, 'PageUp', { shift: true })).toBe('2025-12-16');
    expect(getNextFocusDate(date, 'PageDown', { shift: true })).toBe('2027-12-16');
  });
  it('min·max 밖으로 나가지 않는다', () => {
    expect(getNextFocusDate('2026-12-02', 'ArrowUp', { min: '2026-12-01' })).toBe('2026-12-01');
    expect(getNextFocusDate('2026-12-30', 'PageDown', { max: '2026-12-31' })).toBe('2026-12-31');
  });
  it('0001년·9999년 밖으로 나가지 않는다', () => {
    expect(getNextFocusDate('0001-01-15', 'PageUp')).toBe('0001-01-01');
    expect(getNextFocusDate('0001-06-15', 'PageUp', { shift: true })).toBe('0001-01-01');
    expect(getNextFocusDate('9999-12-30', 'ArrowDown')).toBe('9999-12-31');
    expect(getNextFocusDate('9999-06-15', 'PageDown', { shift: true })).toBe('9999-12-31');
  });
  it('달력 키가 아니면 null', () => {
    expect(getNextFocusDate(date, 'Enter')).toBeNull();
    expect(getNextFocusDate(date, 'a')).toBeNull();
  });
});

describe('문구·접근성', () => {
  it('getMonthLabel·getDayLabel', () => {
    expect(getMonthLabel(2026, 12)).toBe('2026년 12월');
    expect(getDayLabel('2026-12-29')).toBe('2026년 12월 29일 화요일');
  });
  it('getCalendarDayClassName', () => {
    expect(getCalendarDayClassName()).toBe('eds-date-picker__day');
    expect(getCalendarDayClassName({ selected: true, today: true, disabled: true })).toBe(
      'eds-date-picker__day eds-date-picker__day--selected eds-date-picker__day--today eds-date-picker__day--disabled',
    );
  });
  it('getCalendarDayA11y: 포커스 칸만 tabIndex 0, 쓰지 않는 속성은 undefined', () => {
    expect(getCalendarDayA11y({ date: '2026-12-29', focused: true, selected: true, today: true, disabled: true })).toEqual({
      role: 'gridcell',
      tabIndex: 0,
      'aria-selected': 'true',
      'aria-disabled': 'true',
      'aria-current': 'date',
      'aria-label': '2026년 12월 29일 화요일',
    });
    const plain = getCalendarDayA11y({ date: '2026-12-29' });
    expect(plain.tabIndex).toBe(-1);
    expect(plain['aria-selected']).toBeUndefined();
    expect(plain['aria-disabled']).toBeUndefined();
    expect(plain['aria-current']).toBeUndefined();
  });
  it('getDatePickerA11y: 닫히면 aria-controls가 없다', () => {
    const closed = getDatePickerA11y({ baseId: 'dp', open: false });
    expect(closed.toggle).toEqual({ 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': undefined });
    const open = getDatePickerA11y({ baseId: 'dp', open: true });
    expect(open.toggle['aria-controls']).toBe('dp-dialog');
    expect(open.dialog).toEqual({ id: 'dp-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dp-heading' });
    expect(open.grid['aria-labelledby']).toBe('dp-heading');
    expect(open.inputId).toBe('dp-input');
  });
});

describe('getInitialFocusDate', () => {
  it('올바른 값이면 그 날짜, 아니면 오늘, min·max 안으로', () => {
    expect(getInitialFocusDate('2026-05-01', '2026-12-29')).toBe('2026-05-01');
    expect(getInitialFocusDate('', '2026-12-29')).toBe('2026-12-29');
    expect(getInitialFocusDate('2026-02-30', '2026-12-29')).toBe('2026-12-29');
    expect(getInitialFocusDate('', '2026-12-29', { max: '2026-06-30' })).toBe('2026-06-30');
  });
});

describe('getDateRule', () => {
  const rule = getDateRule({ min: '2026-01-01', max: '2026-12-31' });
  it('빈 값은 통과, 형식 오류·범위 밖은 메시지', () => {
    expect(rule('')).toBe(true);
    expect(rule('2026-06-01')).toBe(true);
    expect(rule('2026-02-30')).toBe('날짜를 YYYY-MM-DD 형식으로 입력하세요.');
    expect(rule('2027-01-01')).toBe('고를 수 없는 날짜입니다.');
  });
  it('메시지를 바꿀 수 있다', () => {
    expect(getDateRule({ labels: { invalid: 'bad', outOfRange: 'range' } })('x')).toBe('bad');
  });
});

describe('getMonthNavState·getMonthNavA11y', () => {
  it('범위가 없으면 둘 다 갈 수 있다', () => {
    expect(getMonthNavState(2026, 12)).toEqual({ prev: true, next: true });
  });
  it('min이 이번 달 1일 이후면 이전 달로 못 간다, max가 이번 달 말일 이전이면 다음 달로 못 간다', () => {
    expect(getMonthNavState(2026, 12, { min: '2026-12-10', max: '2027-01-20' })).toEqual({ prev: false, next: true });
    expect(getMonthNavState(2027, 1, { min: '2026-12-10', max: '2027-01-20' })).toEqual({ prev: true, next: false });
    expect(getMonthNavState(2026, 12, { min: '2026-12-01', max: '2026-12-31' })).toEqual({ prev: false, next: false });
    expect(getMonthNavState(2026, 12, { min: '2026-11-30', max: '2027-01-01' })).toEqual({ prev: true, next: true });
  });
  it('0001년 1월·9999년 12월 끝, 형식이 틀린 범위는 무시', () => {
    expect(getMonthNavState(1, 1).prev).toBe(false);
    expect(getMonthNavState(9999, 12).next).toBe(false);
    expect(getMonthNavState(2026, 12, { min: '2026-12-1' })).toEqual({ prev: true, next: true });
  });
  it('aria-disabled는 막혔을 때만', () => {
    expect(getMonthNavA11y(true)).toEqual({ 'aria-disabled': undefined });
    expect(getMonthNavA11y(false)).toEqual({ 'aria-disabled': 'true' });
  });
});
