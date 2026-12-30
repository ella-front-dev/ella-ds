import { useEffect, useId, useRef, useState } from 'react';
import type { ComponentPropsWithRef, KeyboardEvent } from 'react';
import {
  DATE_PICKER_CLASS_NAMES,
  DATE_PICKER_LABELS,
  FOCUSABLE_SELECTOR,
  addMonths,
  clampDate,
  getCalendarDayA11y,
  getCalendarDayClassName,
  getDatePickerA11y,
  getDateRule,
  getInitialFocusDate,
  getInputA11y,
  getInputClassName,
  getInputLabelClassName,
  getMonthGrid,
  getMonthLabel,
  getNextFocusDate,
  getNextFocusIndex,
  isDateDisabled,
  normalizeDateText,
  parseDate,
  getMonthNavA11y,
  getMonthNavState,
  toDateString,
} from '@ella-ds/core';
import type { ControlSize, DatePickerLabels, Rule } from './types';
import { useFieldValidation } from './useFieldValidation';

export interface DatePickerProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'value' | 'defaultValue' | 'onChange' | 'size' | 'id' | 'min' | 'max'> {
  label: string;
  hideLabel?: boolean;
  helperText?: string;
  errorMessage?: string;
  size?: ControlSize;
  // 'YYYY-MM-DD' 문자열. 주면 제어 모드: 바뀔 때는 onValueChange로만 알린다
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  min?: string;
  max?: string;
  // 날짜 형식·범위 규칙 뒤에 붙는 검증 규칙
  rules?: readonly Rule[];
  // 화면 문구 일부만 바꿀 수 있다
  labels?: Partial<DatePickerLabels>;
  // 입력란 id는 `${id}-input`. 없으면 useId로 만든다
  id?: string;
}

function getToday() {
  const d = new Date();
  return toDateString(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

export function DatePicker({
  label,
  hideLabel,
  helperText,
  errorMessage,
  size,
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  rules,
  labels,
  id,
  disabled,
  className,
  ref,
  onBlur,
  ...rest
}: DatePickerProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const text = { ...DATE_PICKER_LABELS, ...labels };
  const limits = { min, max };
  const field = useFieldValidation<HTMLInputElement>({ rules: [getDateRule({ min, max, labels: text }), ...(rules ?? [])], errorMessage, userRef: ref });
  const [innerValue, setInnerValue] = useState(defaultValue ?? '');
  const controlled = value !== undefined;
  const current = controlled ? value : innerValue;
  const [open, setOpen] = useState(false);
  const [focusDate, setFocusDate] = useState('');
  const [today, setToday] = useState('');
  // 달력 선택·blur 정리 뒤의 검사는 다시 그린 뒤에 한다. 검사는 DOM 값을 읽는데, DOM에 직접 쓰면
  // 제어 모드에서 부모가 값을 받아들이지 않았을 때 화면과 value가 어긋난다
  const [, rerender] = useState(0);
  const pendingCheckRef = useRef<'change' | 'blur' | null>(null);
  useEffect(() => {
    const pending = pendingCheckRef.current;
    if (!pending) return;
    pendingCheckRef.current = null;
    if (pending === 'blur') field.onBlur();
    else field.onChange();
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  // 다음 렌더 뒤 포커스할 칸이 있는지
  const focusCellRef = useRef(false);

  const a11y = getDatePickerA11y({ baseId, open });
  const inputA11y = getInputA11y({ id: a11y.inputId, helperText, errorMessage: field.error });
  const classes = [getInputClassName({ size }), DATE_PICKER_CLASS_NAMES.input, className].filter(Boolean).join(' ');

  const emit = (next: string) => {
    if (!controlled) setInnerValue(next);
    onValueChange?.(next);
  };

  useEffect(() => {
    if (!open || !focusCellRef.current) return;
    focusCellRef.current = false;
    popoverRef.current?.querySelector<HTMLElement>(`[data-date="${focusDate}"]`)?.focus();
  }, [open, focusDate]);

  // 열린 동안 바깥을 누르면 닫는다 (포커스는 옮기지 않는다)
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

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
    setFocusDate(getInitialFocusDate(current, now, limits));
    focusCellRef.current = true;
    setOpen(true);
  };

  const select = (date: string) => {
    if (isDateDisabled(date, limits)) return;
    emit(date);
    pendingCheckRef.current = 'change';
    rerender((n) => n + 1);
    close();
  };

  const onCellKeyDown = (event: KeyboardEvent<HTMLTableCellElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      select(focusDate);
      return;
    }
    const next = getNextFocusDate(focusDate, event.key, { shift: event.shiftKey, min, max });
    if (next === null) return;
    event.preventDefault();
    focusCellRef.current = true;
    setFocusDate(next);
  };

  // Esc로 닫고, Tab은 대화상자 안에서만 돈다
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
  // 범위 밖으로 넘어가는 이전·다음 달 버튼은 막는다
  const nav = visible ? getMonthNavState(visible.year, visible.month, limits) : { prev: false, next: false };
  const moveMonth = (amount: number) => {
    if (!(amount < 0 ? nav.prev : nav.next)) return;
    setFocusDate(clampDate(addMonths(focusDate, amount), limits));
  };

  return (
    <div ref={rootRef} className={`eds-input-field ${DATE_PICKER_CLASS_NAMES.root}`}>
      <label className={getInputLabelClassName({ hidden: hideLabel })} htmlFor={a11y.inputId}>
        {label}
      </label>
      <div className={DATE_PICKER_CLASS_NAMES.control}>
        <input
          {...rest}
          ref={(node) => {
            inputRef.current = node;
            field.setRef(node);
          }}
          className={classes}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={text.placeholder}
          value={current}
          disabled={disabled}
          onChange={(event) => {
            emit(event.target.value);
            field.onChange();
          }}
          onBlur={(event) => {
            const el = event.currentTarget;
            const normalized = normalizeDateText(el.value);
            if (normalized !== el.value) {
              emit(normalized);
              pendingCheckRef.current = 'blur';
              rerender((n) => n + 1);
            } else {
              field.onBlur();
            }
            onBlur?.(event);
          }}
          {...stripUndefined(inputA11y.input)}
        />
        <button
          ref={toggleRef}
          type="button"
          className={DATE_PICKER_CLASS_NAMES.toggle}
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
            <table className={DATE_PICKER_CLASS_NAMES.grid} {...a11y.grid}>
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
                      const state = { selected: date === current, today: date === today, disabled: isDateDisabled(date, limits) };
                      return (
                        <td
                          key={d}
                          className={getCalendarDayClassName(state)}
                          data-date={date}
                          {...stripUndefined(getCalendarDayA11y({ date, ...state, focused: date === focusDate, labels: text }))}
                          onClick={() => select(date)}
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
          </div>
        )}
      </div>
      {(inputA11y.showError || inputA11y.showHelp) && (
        <div className="eds-input-meta">
          {inputA11y.showError && (
            <p id={inputA11y.errorId} className="eds-input-error">
              {field.error}
            </p>
          )}
          {inputA11y.showHelp && (
            <p id={inputA11y.helpId} className="eds-input-help">
              {helperText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function stripUndefined<T extends Record<string, unknown>>(obj: T) {
  return Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== undefined)) as Partial<T>;
}
