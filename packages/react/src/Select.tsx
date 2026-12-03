import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { getInputA11y, getInputLabelClassName, getSelectClassName } from '@ella-ds/core';
import type { ControlSize, Rule } from './types';
import { useFieldValidation } from './useFieldValidation';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<ComponentPropsWithRef<'select'>, 'size' | 'children'> {
  label: string;
  hideLabel?: boolean;
  helperText?: string;
  errorMessage?: string;
  size?: ControlSize;
  // 검증 규칙. 선택란을 떠날 때와 <Form> 제출 때 검사한다. errorMessage를 직접 주면 그것이 우선한다
  rules?: readonly Rule[];
  options: readonly SelectOption[];
  // 아직 고르지 않았을 때 보이는 안내 (값은 빈 문자열이라 required 규칙으로 막을 수 있다)
  placeholder?: string;
}

// 브라우저의 <select>를 그대로 쓴다. 키보드·모바일·스크린리더 동작을 브라우저가 맡아서 접근성이 안정적이다
// (옵션을 임의 마크업으로 꾸미기, 다중 선택 칩, 검색은 지원하지 않는다)
export function Select({
  label,
  hideLabel,
  helperText,
  errorMessage,
  size,
  rules,
  options,
  placeholder,
  className,
  ref,
  onBlur,
  onChange,
  value,
  defaultValue,
  ...rest
}: SelectProps) {
  const id = useId();
  const field = useFieldValidation<HTMLSelectElement>({ rules, errorMessage, userRef: ref });
  const a11y = getInputA11y({ id, helperText, errorMessage: field.error });
  const classes = [getSelectClassName({ size }), className].filter(Boolean).join(' ');
  // 안내 옵션이 있으면 처음에는 그것이 선택되도록 빈 값을 기본으로 둔다
  const initial = value === undefined && defaultValue === undefined && placeholder !== undefined ? { defaultValue: '' } : { defaultValue };

  return (
    <div className="eds-input-field">
      <label className={getInputLabelClassName({ hidden: hideLabel })} htmlFor={id}>
        {label}
      </label>
      <select
        {...rest}
        {...(value === undefined ? initial : { value })}
        ref={field.setRef}
        className={classes}
        onBlur={(event) => {
          field.onBlur();
          onBlur?.(event);
        }}
        onChange={(event) => {
          field.onChange();
          onChange?.(event);
        }}
        {...stripUndefined(a11y.input)}
      >
        {placeholder !== undefined && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      {a11y.showError && (
        <p id={a11y.errorId} className="eds-input-error">
          {field.error}
        </p>
      )}
      {a11y.showHelp && (
        <p id={a11y.helpId} className="eds-input-help">
          {helperText}
        </p>
      )}
    </div>
  );
}

function stripUndefined<T extends Record<string, unknown>>(obj: T) {
  return Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== undefined)) as Partial<T>;
}
