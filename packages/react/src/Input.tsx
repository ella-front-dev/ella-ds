import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { getInputA11y, getInputClassName, getInputLabelClassName } from '@ella-ds/core';
import type { ControlSize } from './types';

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  label: string;
  // 라벨을 화면에서만 숨긴다 (접근성 이름은 유지)
  hideLabel?: boolean;
  helperText?: string;
  errorMessage?: string;
  size?: ControlSize;
}

export function Input({ label, hideLabel, helperText, errorMessage, size, className, ...rest }: InputProps) {
  const id = useId();
  const a11y = getInputA11y({ id, helperText, errorMessage });
  const classes = [getInputClassName({ size }), className].filter(Boolean).join(' ');

  return (
    <div className="eds-input-field">
      <label className={getInputLabelClassName({ hidden: hideLabel })} htmlFor={id}>
        {label}
      </label>
      {/* 값이 undefined인 a11y 속성은 React가 렌더링하지 않아 사용자가 준 aria-*를 덮지 않는다. id는 label 연결을 위해 항상 core 값 */}
      <input {...rest} className={classes} {...stripUndefined(a11y.input)} />
      {a11y.showError && (
        <p id={a11y.errorId} className="eds-input-error">
          {errorMessage}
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
