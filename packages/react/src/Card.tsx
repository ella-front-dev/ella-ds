import type { ComponentPropsWithRef, ReactNode } from 'react';
import { getCardClassName } from '@ella-ds/core';
import type { CardShadow } from './types';

export interface CardProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  shadow?: CardShadow;
  divided?: boolean;
  header?: ReactNode;
  footer?: ReactNode;
}

export function Card({ shadow, divided, header, footer, className, children, ...rest }: CardProps) {
  const classes = [getCardClassName({ shadow, divided }), className].filter(Boolean).join(' ');
  return (
    <div {...rest} className={classes}>
      {header != null && <div className="eds-card__header">{header}</div>}
      <div className="eds-card__body">{children}</div>
      {footer != null && <div className="eds-card__footer">{footer}</div>}
    </div>
  );
}
