import type { ComponentPropsWithRef } from 'react';
import { ALERT_BODY_CLASS_NAME, ALERT_TITLE_CLASS_NAME, getAlertAttrs, getAlertClassName } from '@ella-ds/core';
import type { AlertRole, AlertVariant } from './types';

export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'role'> {
  variant?: AlertVariant;
  // Vue와 같은 API를 위해 문자열만 받는다
  title?: string;
  // 지정하지 않으면 danger는 alert, 나머지는 status. none이면 role을 달지 않는다
  role?: AlertRole;
}

export function Alert({ variant, title, role, className, children, ...rest }: AlertProps) {
  const classes = [getAlertClassName({ variant }), className].filter(Boolean).join(' ');
  return (
    <div {...rest} className={classes} {...getAlertAttrs({ variant, role })}>
      {title ? <p className={ALERT_TITLE_CLASS_NAME}>{title}</p> : null}
      <div className={ALERT_BODY_CLASS_NAME}>{children}</div>
    </div>
  );
}
