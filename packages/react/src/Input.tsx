import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { getCounterText, getInputA11y, getInputClassName, getInputLabelClassName } from '@ella-ds/core';
import type { ControlSize, Rule } from './types';
import { trimElementValue, useFieldLength } from './fieldExtras';
import { useFieldValidation } from './useFieldValidation';

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  label: string;
  // 라벨을 화면에서만 숨긴다 (접근성 이름은 유지)
  hideLabel?: boolean;
  helperText?: string;
  errorMessage?: string;
  size?: ControlSize;
  // 입력란을 떠날 때 앞뒤 공백을 지운다 (onChange가 다시 불린다)
  trim?: boolean;
  // 입력란 아래 오른쪽에 글자 수를 보여준다 (화면 표시만, 스크린리더에는 읽히지 않는다)
  counter?: boolean;
  // 검증 규칙. 입력란을 떠날 때와 <Form> 제출 때 검사한다. errorMessage를 직접 주면 그것이 우선한다
  rules?: readonly Rule[];
}

export function Input({ label, hideLabel, helperText, errorMessage, size, trim, counter, rules, className, ref, onBlur, onChange, ...rest }: InputProps) {
  const id = useId();
  const field = useFieldValidation<HTMLInputElement>({ rules, errorMessage, userRef: ref });
  const length = useFieldLength(rest.value, rest.defaultValue);
  const a11y = getInputA11y({ id, helperText, errorMessage: field.error });
  const classes = [getInputClassName({ size }), className].filter(Boolean).join(' ');

  return (
    <div className="eds-input-field">
      <label className={getInputLabelClassName({ hidden: hideLabel })} htmlFor={id}>
        {label}
      </label>
      {/* 값이 undefined인 a11y 속성은 React가 렌더링하지 않아 사용자가 준 aria-*를 덮지 않는다. id는 label 연결을 위해 항상 core 값 */}
      <input
        {...rest}
        ref={field.setRef}
        className={classes}
        onBlur={(event) => {
          if (trim) trimElementValue(event.currentTarget);
          field.onBlur();
          onBlur?.(event);
        }}
        onChange={(event) => {
          field.onChange();
          length.onValue(event.target.value);
          onChange?.(event);
        }}
        {...stripUndefined(a11y.input)}
      />
      {(a11y.showError || a11y.showHelp || counter) && (
        <div className="eds-input-meta">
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
          {counter && (
            <p className="eds-input-counter" aria-hidden="true">
              {getCounterText(length.length, rest.maxLength)}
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
