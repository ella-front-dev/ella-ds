import { useContext, useEffect, useId, useRef, useState } from 'react';
import type { ComponentPropsWithRef, KeyboardEvent } from 'react';
import {
  DATE_PICKER_CLASS_NAMES,
  DATE_RANGE_CLASS_NAMES,
  DATE_RANGE_LABELS,
  FOCUSABLE_SELECTOR,
  addMonths,
  applyRangePick,
  clampDate,
  getDateRangeA11y,
  getDateRangeError,
  getInitialFocusDate,
  getInitialRangeDraft,
  getInputClassName,
  getInputLabelClassName,
  getMonthGrid,
  getMonthLabel,
  getMonthNavA11y,
  getMonthNavState,
  getNextFocusDate,
  getNextFocusIndex,
  getRangeDayA11y,
  getRangeDayClassName,
  getRangeDayState,
  getRangeStatusText,
  isDateDisabled,
  normalizeDateText,
  parseDate,
  toDateString,
  toggleIndefinite,
} from '@ella-ds/core';
import type { RangeDraft } from '@ella-ds/core';
import { FormContext } from './FormContext';
import type { ControlSize, DateRangeLabels, DateRangeValue } from './types';

export interface DateRangePickerProps extends Omit<ComponentPropsWithRef<'fieldset'>, 'defaultValue' | 'onChange' | 'id' | 'disabled'> {
  // legend 문구
  label: string;
  hideLabel?: boolean;
  helperText?: string;
  // 주면 내부 검사 대신 이 오류를 보인다
  errorMessage?: string;
  size?: ControlSize;
  // 주면 제어 모드: 바뀔 때는 onValueChange로만 알린다. end가 null이면 무기한
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  onValueChange?: (value: DateRangeValue) => void;
  // 무기한 체크박스를 보인다
  allowIndefinite?: boolean;
  min?: string;
  max?: string;
  required?: boolean;
  disabled?: boolean;
  // 화면 문구 일부만 바꿀 수 있다
  labels?: Partial<DateRangeLabels>;
  // 입력란 id는 `${id}-start`·`${id}-end`. 없으면 useId로 만든다
  id?: string;
  startName?: string;
  endName?: string;
}

const EMPTY: DateRangeValue = { start: '', end: '' };

function getToday() {
  const d = new Date();
  return toDateString(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

export function DateRangePicker({
  label,
  hideLabel,
  helperText,
  errorMessage,
  size,
  value,
  defaultValue,
  onValueChange,
  allowIndefinite,
  min,
  max,
  required = false,
  disabled,
  labels,
  id,
  startName,
  endName,
  className,
  ref,
  ...rest
}: DateRangePickerProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const text = { ...DATE_RANGE_LABELS, ...labels };
  const limits = { min, max };
  const [innerValue, setInnerValue] = useState<DateRangeValue>(defaultValue ?? EMPTY);
  const controlled = value !== undefined;
  const current = controlled ? value : innerValue;
  const indefinite = current.end === null;
  // 검사는 렌더 중에 지금 값(제어면 prop)으로 한다. DOM 값을 읽지 않으므로 정리된 값이 반영된 뒤의 결과가 된다
  const [touched, setTouched] = useState(false);
  const check = (v: DateRangeValue) => getDateRangeError(v, { min, max, required, labels: text });
  const result = touched ? check(current) : undefined;
  const error = errorMessage ?? result?.message;
  const invalidField = errorMessage !== undefined ? 'both' : result?.field;

  const [open, setOpen] = useState(false);
  const [focusDate, setFocusDate] = useState('');
  const [today, setToday] = useState('');
  const [draft, setDraft] = useState<RangeDraft>({ phase: 'start', start: '', end: '' });
  const [hovered, setHovered] = useState('');
  const rootRef = useRef<HTMLFieldSetElement | null>(null);
  const startRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const focusCellRef = useRef(false);
  // 무기한을 켤 때 지우는 종료일. 끌 때 되돌린다
  const rememberedEndRef = useRef('');

  // Form 제출 때 쓰는 최신 값
  const latest = useRef({ current, check });
  latest.current = { current, check };
  const form = useContext(FormContext);
  useEffect(
    () =>
      form?.register({
        validate: () => {
          setTouched(true);
          return errorMessage === undefined && latest.current.check(latest.current.current) === undefined;
        },
        focus: () => {
          const r = latest.current.check(latest.current.current);
          (r?.field === 'end' ? endRef : startRef).current?.focus();
        },
      }),
    [form, errorMessage],
  );

  const a11y = getDateRangeA11y({ baseId, open });
  const describedBy = error !== undefined ? a11y.errorId : helperText ? a11y.helpId : undefined;
  const inputClass = [getInputClassName({ size }), DATE_RANGE_CLASS_NAMES.input].join(' ');

  const emit = (next: DateRangeValue) => {
    if (!controlled) setInnerValue(next);
    onValueChange?.(next);
  };

  useEffect(() => {
    if (!open || !focusCellRef.current) return;
    focusCellRef.current = false;
    popoverRef.current?.querySelector<HTMLElement>(`[data-date="${focusDate}"]`)?.focus();
  }, [open, focusDate]);

  // 열린 동안 바깥을 누르면 닫는다 (draft는 버린다)
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // 열린 채로 막히면 닫는다
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  const onToggle = () => {
    if (disabled) return;
    if (open) {
      setOpen(false);
      return;
    }
    const now = getToday();
    setToday(now);
    setDraft(getInitialRangeDraft(current));
    setHovered('');
    setFocusDate(getInitialFocusDate(current.start, now, limits));
    focusCellRef.current = true;
    setOpen(true);
  };

  const pick = (date: string) => {
    if (isDateDisabled(date, limits)) return;
    const next = applyRangePick(draft, date, { indefinite });
    if (next.done && next.value) {
      emit(next.value);
      close();
      return;
    }
    setDraft(next.draft);
    setFocusDate(date);
  };

  const onCellKeyDown = (event: KeyboardEvent<HTMLTableCellElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pick(focusDate);
      return;
    }
    const next = getNextFocusDate(focusDate, event.key, { shift: event.shiftKey, min, max });
    if (next === null) return;
    event.preventDefault();
    focusCellRef.current = true;
    setFocusDate(next);
  };

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab' || !popoverRef.current) return;
    const items = [...popoverRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)];
    const next = getNextFocusIndex({ count: items.length, current: items.indexOf(document.activeElement as HTMLElement), shift: event.shiftKey });
    event.preventDefault();
    (items[next] ?? popoverRef.current).focus();
  };

  const visible = parseDate(focusDate);
  const nav = visible ? getMonthNavState(visible.year, visible.month, limits) : { prev: false, next: false };
  const moveMonth = (amount: number) => {
    if (!(amount < 0 ? nav.prev : nav.next)) return;
    setFocusDate(clampDate(addMonths(focusDate, amount), limits));
  };
  const preview = draft.phase === 'end' ? hovered || focusDate : undefined;

  const inputProps = (field: 'start' | 'end') => ({
    className: inputClass,
    type: 'text',
    inputMode: 'numeric' as const,
    autoComplete: 'off',
    placeholder: text.placeholder,
    ...(invalidField === 'both' || invalidField === field ? { 'aria-invalid': 'true' as const } : {}),
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
  });

  const onFieldBlur = (field: 'start' | 'end', raw: string) => {
    const normalized = normalizeDateText(raw);
    if (normalized !== raw) emit({ ...current, [field]: normalized });
    setTouched(true);
  };

  const legendClass = `${getInputLabelClassName({ hidden: hideLabel })} ${DATE_RANGE_CLASS_NAMES.legend}`;

  return (
    <fieldset {...rest} ref={(node) => {
        rootRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }} className={[DATE_RANGE_CLASS_NAMES.root, className].filter(Boolean).join(' ')}>
      <legend className={legendClass}>{label}</legend>
      <div className={DATE_RANGE_CLASS_NAMES.control}>
        <div className={DATE_RANGE_CLASS_NAMES.field}>
          <label className={DATE_RANGE_CLASS_NAMES.label} htmlFor={a11y.startId}>
            {text.start}
          </label>
          <input
            ref={startRef}
            id={a11y.startId}
            {...inputProps('start')}
            value={current.start}
            name={startName}
            required={required}
            disabled={disabled}
            onChange={(event) => emit({ ...current, start: event.target.value })}
            onBlur={(event) => onFieldBlur('start', event.currentTarget.value)}
          />
        </div>
        <span className={DATE_RANGE_CLASS_NAMES.separator} aria-hidden="true">
          ~
        </span>
        <div className={DATE_RANGE_CLASS_NAMES.field}>
          <label className={DATE_RANGE_CLASS_NAMES.label} htmlFor={a11y.endId}>
            {text.end}
          </label>
          <input
            ref={endRef}
            id={a11y.endId}
            {...inputProps('end')}
            value={current.end ?? ''}
            name={endName}
            required={required && !indefinite}
            disabled={disabled || indefinite}
            onChange={(event) => emit({ ...current, end: event.target.value })}
            onBlur={(event) => onFieldBlur('end', event.currentTarget.value)}
          />
        </div>
        <button
          ref={toggleRef}
          type="button"
          className={`${DATE_PICKER_CLASS_NAMES.toggle} ${DATE_RANGE_CLASS_NAMES.toggle}`}
          aria-label={text.openCalendar}
          {...stripUndefined(a11y.toggle)}
          disabled={disabled}
          onClick={onToggle}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <rect x="3" y="5" width="18" height="16" rx="2"></rect>
            <path d="M3 10h18M8 3v4M16 3v4"></path>
          </svg>
        </button>
        {open && visible && (
          <div ref={popoverRef} className={DATE_PICKER_CLASS_NAMES.popover} {...a11y.dialog} tabIndex={-1} onKeyDown={onDialogKeyDown}>
            <div className={DATE_PICKER_CLASS_NAMES.header}>
              <button
                type="button"
                className={`${DATE_PICKER_CLASS_NAMES.nav} ${DATE_PICKER_CLASS_NAMES.nav}--prev`}
                aria-label={text.prevMonth}
                {...stripUndefined(getMonthNavA11y(nav.prev))}
                onClick={() => moveMonth(-1)}
              ></button>
              <p className={DATE_PICKER_CLASS_NAMES.heading} {...a11y.heading}>
                {getMonthLabel(visible.year, visible.month)}
              </p>
              <button
                type="button"
                className={`${DATE_PICKER_CLASS_NAMES.nav} ${DATE_PICKER_CLASS_NAMES.nav}--next`}
                aria-label={text.nextMonth}
                {...stripUndefined(getMonthNavA11y(nav.next))}
                onClick={() => moveMonth(1)}
              ></button>
            </div>
            <table className={DATE_PICKER_CLASS_NAMES.grid} {...a11y.grid} onMouseLeave={() => setHovered('')}>
              <thead>
                <tr>
                  {text.weekdays.map((day, i) => (
                    <th key={i} scope="col" className={DATE_PICKER_CLASS_NAMES.weekday} abbr={text.weekdaysLong[i]}>
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {getMonthGrid(visible.year, visible.month).map((week, w) => (
                  <tr key={w}>
                    {week.map((date, d) => {
                      if (date === null) return <td key={d}></td>;
                      const state = {
                        ...getRangeDayState(date, { start: draft.start, end: draft.phase === 'end' ? '' : draft.end, preview }),
                        today: date === today,
                        disabled: isDateDisabled(date, limits),
                      };
                      return (
                        <td
                          key={d}
                          className={getRangeDayClassName(state)}
                          data-date={date}
                          {...stripUndefined(getRangeDayA11y({ date, ...state, focused: date === focusDate, labels: text }))}
                          onClick={() => pick(date)}
                          onMouseEnter={() => setHovered(date)}
                          onKeyDown={onCellKeyDown}
                        >
                          {Number(date.slice(8))}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={DATE_RANGE_CLASS_NAMES.status} id={a11y.statusId} aria-live="polite">
              {getRangeStatusText(draft, text)}
            </p>
          </div>
        )}
      </div>
      {allowIndefinite && (
        <div className={`eds-checkbox-field ${DATE_RANGE_CLASS_NAMES.indefinite}`}>
          <label className="eds-checkbox" htmlFor={a11y.indefiniteId}>
            <input
              type="checkbox"
              className="eds-checkbox-input"
              id={a11y.indefiniteId}
              checked={indefinite}
              disabled={disabled}
              onChange={(event) => {
                if (event.target.checked) {
                  rememberedEndRef.current = current.end ?? '';
                  emit(toggleIndefinite(current, true));
                } else {
                  emit(toggleIndefinite(current, false, rememberedEndRef.current));
                }
              }}
            />
            <span className="eds-checkbox-text">{text.indefinite}</span>
          </label>
        </div>
      )}
      {error !== undefined ? (
        <p id={a11y.errorId} className="eds-input-error">
          {error}
        </p>
      ) : (
        helperText && (
          <p id={a11y.helpId} className="eds-input-help">
            {helperText}
          </p>
        )
      )}
    </fieldset>
  );
}

function stripUndefined<T extends Record<string, unknown>>(obj: T) {
  return Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== undefined)) as Partial<T>;
}
