import { describe, expect, it } from 'vitest';
import {
  DATE_RANGE_LABELS,
  applyRangePick,
  formatRangeText,
  getDateRangeA11y,
  getDateRangeError,
  getInitialRangeDraft,
  getRangeDayA11y,
  getRangeDayClassName,
  getRangeDayState,
  getRangeStatusText,
  toggleIndefinite,
} from './date-range';

describe('applyRangePick', () => {
  const empty = { phase: 'start' as const, start: '', end: '' };
  it('시작일 → 종료일 순서로 고르면 끝난다', () => {
    const first = applyRangePick(empty, '2026-12-10');
    expect(first).toEqual({ draft: { phase: 'end', start: '2026-12-10', end: '' }, done: false });
    const second = applyRangePick(first.draft, '2026-12-20');
    expect(second.done).toBe(true);
    expect(second.value).toEqual({ start: '2026-12-10', end: '2026-12-20' });
  });
  it('같은 날을 두 번 누르면 하루짜리 기간', () => {
    const first = applyRangePick(empty, '2026-12-10');
    expect(applyRangePick(first.draft, '2026-12-10').value).toEqual({ start: '2026-12-10', end: '2026-12-10' });
  });
  it('종료일 차례에 시작일보다 앞 날을 누르면 새 시작일', () => {
    const first = applyRangePick(empty, '2026-12-10');
    const again = applyRangePick(first.draft, '2026-12-05');
    expect(again).toEqual({ draft: { phase: 'end', start: '2026-12-05', end: '' }, done: false });
  });
  it('무기한이면 시작일만 고르고 끝난다', () => {
    expect(applyRangePick(empty, '2026-12-10', { indefinite: true })).toEqual({
      draft: { phase: 'start', start: '2026-12-10', end: '' },
      done: true,
      value: { start: '2026-12-10', end: null },
    });
  });
});

describe('getRangeDayState', () => {
  it('정해진 기간', () => {
    const range = { start: '2026-12-10', end: '2026-12-12' };
    expect(getRangeDayState('2026-12-10', range)).toEqual({ isStart: true, isEnd: false, inRange: false });
    expect(getRangeDayState('2026-12-11', range)).toEqual({ isStart: false, isEnd: false, inRange: true });
    expect(getRangeDayState('2026-12-12', range)).toEqual({ isStart: false, isEnd: true, inRange: false });
    expect(getRangeDayState('2026-12-13', range)).toEqual({ isStart: false, isEnd: false, inRange: false });
  });
  it('종료일 전에는 preview를 임시 종료일로 칠한다 (시작일보다 앞이면 칠하지 않는다)', () => {
    expect(getRangeDayState('2026-12-11', { start: '2026-12-10', end: '', preview: '2026-12-12' }).inRange).toBe(true);
    expect(getRangeDayState('2026-12-12', { start: '2026-12-10', end: '', preview: '2026-12-12' }).isEnd).toBe(true);
    expect(getRangeDayState('2026-12-09', { start: '2026-12-10', end: '', preview: '2026-12-08' })).toEqual({ isStart: false, isEnd: false, inRange: false });
  });
  it('preview가 시작일과 같으면 종료일로 칠하지 않는다', () => {
    expect(getRangeDayState('2026-12-10', { start: '2026-12-10', end: '', preview: '2026-12-10' })).toEqual({ isStart: true, isEnd: false, inRange: false });
  });
  it('시작일이 없으면 아무것도 칠하지 않는다', () => {
    expect(getRangeDayState('2026-12-10', { start: '', end: '', preview: '2026-12-10' })).toEqual({ isStart: false, isEnd: false, inRange: false });
  });
  it('시작일과 종료일이 같은 날이면 둘 다', () => {
    expect(getRangeDayState('2026-12-10', { start: '2026-12-10', end: '2026-12-10' })).toEqual({ isStart: true, isEnd: true, inRange: false });
  });
});

describe('클래스·접근성', () => {
  it('getRangeDayClassName', () => {
    expect(getRangeDayClassName()).toBe('eds-date-picker__day');
    expect(getRangeDayClassName({ isStart: true })).toBe('eds-date-picker__day eds-date-picker__day--selected eds-date-range__day--start');
    expect(getRangeDayClassName({ inRange: true, today: true, disabled: true })).toBe(
      'eds-date-picker__day eds-date-range__day--in-range eds-date-picker__day--today eds-date-picker__day--disabled',
    );
  });
  it('getRangeDayA11y: 기간 칸은 aria-selected, 시작·종료는 이름에 덧붙인다', () => {
    expect(getRangeDayA11y({ date: '2026-12-10', isStart: true, focused: true })).toEqual({
      role: 'gridcell',
      tabIndex: 0,
      'aria-selected': 'true',
      'aria-disabled': undefined,
      'aria-current': undefined,
      'aria-label': '2026년 12월 10일 목요일, 시작일',
    });
    expect(getRangeDayA11y({ date: '2026-12-10', isStart: true, isEnd: true })['aria-label']).toBe('2026년 12월 10일 목요일, 시작일, 종료일');
    expect(getRangeDayA11y({ date: '2026-12-11', inRange: true })['aria-selected']).toBe('true');
    const plain = getRangeDayA11y({ date: '2026-12-11' });
    expect(plain['aria-selected']).toBeUndefined();
    expect(plain['aria-label']).toBe('2026년 12월 11일 금요일');
    expect(plain.tabIndex).toBe(-1);
  });
  it('getDateRangeA11y: 닫히면 aria-controls 없음', () => {
    const closed = getDateRangeA11y({ baseId: 'dr', open: false });
    expect(closed.toggle['aria-controls']).toBeUndefined();
    expect([closed.startId, closed.endId, closed.indefiniteId, closed.errorId, closed.helpId, closed.statusId]).toEqual([
      'dr-start',
      'dr-end',
      'dr-indefinite',
      'dr-error',
      'dr-help',
      'dr-status',
    ]);
    const open = getDateRangeA11y({ baseId: 'dr', open: true });
    expect(open.toggle).toEqual({ 'aria-haspopup': 'dialog', 'aria-expanded': 'true', 'aria-controls': 'dr-dialog' });
    expect(open.dialog['aria-labelledby']).toBe('dr-heading');
  });
});

describe('문구', () => {
  it('formatRangeText', () => {
    expect(formatRangeText('{start}부터 {end}까지', { start: 'A', end: 'B' })).toBe('A부터 B까지');
  });
  it('getRangeStatusText: 단계마다 안내', () => {
    expect(getRangeStatusText({ phase: 'start', start: '', end: '' })).toBe('시작일을 고르세요.');
    expect(getRangeStatusText({ phase: 'end', start: '2026-12-10', end: '' })).toBe('시작일 2026년 12월 10일 목요일. 종료일을 고르세요.');
  });
  it('기본 문구는 달력 공통 문구를 이어 쓴다', () => {
    expect(DATE_RANGE_LABELS.prevMonth).toBe('이전 달');
    expect(DATE_RANGE_LABELS.openCalendar).toBe('기간 달력 열기');
  });
});

describe('getDateRangeError', () => {
  it('문제가 없으면 undefined', () => {
    expect(getDateRangeError({ start: '', end: '' })).toBeUndefined();
    expect(getDateRangeError({ start: '2026-12-10', end: '2026-12-20' })).toBeUndefined();
    expect(getDateRangeError({ start: '2026-12-10', end: null }, { required: true })).toBeUndefined();
  });
  it('필수: 시작일, 무기한이 아니면 종료일', () => {
    expect(getDateRangeError({ start: '', end: '' }, { required: true })).toEqual({ field: 'start', message: '기간을 입력하세요.' });
    expect(getDateRangeError({ start: '2026-12-10', end: '' }, { required: true })).toEqual({ field: 'end', message: '기간을 입력하세요.' });
  });
  it('형식·범위는 칸마다, 순서는 종료일 칸', () => {
    expect(getDateRangeError({ start: '2026-02-30', end: '' })).toEqual({ field: 'start', message: DATE_RANGE_LABELS.invalid });
    expect(getDateRangeError({ start: '2026-12-10', end: '2027-02-01' }, { max: '2026-12-31' })).toEqual({ field: 'end', message: DATE_RANGE_LABELS.outOfRange });
    expect(getDateRangeError({ start: '2026-12-10', end: '2026-12-01' })).toEqual({ field: 'end', message: '종료일은 시작일 이후여야 합니다.' });
  });
});

describe('toggleIndefinite', () => {
  it('켜면 end null, 끄면 기억한 종료일', () => {
    expect(toggleIndefinite({ start: '2026-12-10', end: '2026-12-20' }, true)).toEqual({ start: '2026-12-10', end: null });
    expect(toggleIndefinite({ start: '2026-12-10', end: null }, false, '2026-12-20')).toEqual({ start: '2026-12-10', end: '2026-12-20' });
    expect(toggleIndefinite({ start: '2026-12-10', end: null }, false)).toEqual({ start: '2026-12-10', end: '' });
  });
});

describe('getInitialRangeDraft', () => {
  it('시작일만 있으면 종료일 차례부터, 아니면 시작일 차례', () => {
    expect(getInitialRangeDraft({ start: '2026-12-10', end: '' })).toEqual({ phase: 'end', start: '2026-12-10', end: '' });
    expect(getInitialRangeDraft({ start: '2026-12-10', end: '2026-12-20' })).toEqual({ phase: 'start', start: '2026-12-10', end: '2026-12-20' });
    expect(getInitialRangeDraft({ start: '2026-12-10', end: null })).toEqual({ phase: 'start', start: '2026-12-10', end: '' });
    expect(getInitialRangeDraft({ start: 'x', end: '2026-13-01' })).toEqual({ phase: 'start', start: '', end: '' });
  });
});
