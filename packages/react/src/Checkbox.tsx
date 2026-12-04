import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { checkboxClassNames, getInputA11y } from '@ella-ds/core';

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size'> {
  label: string;
  helperText?: string;
  errorMessage?: string;
}

export function Checkbox({ label, helperText, errorMessage, className, ...rest }: CheckboxProps) {
  const id = useId();
  const a11y = getInputA11y({ id, helperText, errorMessage });
  const classes = [checkboxClassNames.input, className].filter(Boolean).join(' ');

  return (
    <div className={checkboxClassNames.field}>
      <label className={checkboxClassNames.label} htmlFor={id}>
        <input {...rest} type="checkbox" className={classes} {...stripUndefined(a11y.input)} />
        <span className={checkboxClassNames.text}>{label}</span>
      </label>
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
