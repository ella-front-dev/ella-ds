import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { getInputA11y, getInputLabelClassName, getTextareaClassName } from '@ella-ds/core';
import type { ControlSize } from './types';

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  label: string;
  hideLabel?: boolean;
  helperText?: string;
  errorMessage?: string;
  size?: ControlSize;
}

export function Textarea({ label, hideLabel, helperText, errorMessage, size, className, ...rest }: TextareaProps) {
  const id = useId();
  const a11y = getInputA11y({ id, helperText, errorMessage });
  const classes = [getTextareaClassName({ size }), className].filter(Boolean).join(' ');

  return (
    <div className="eds-input-field">
      <label className={getInputLabelClassName({ hidden: hideLabel })} htmlFor={id}>
        {label}
      </label>
      <textarea {...rest} className={classes} {...stripUndefined(a11y.input)} />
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
