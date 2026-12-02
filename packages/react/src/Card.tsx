import type { ComponentPropsWithRef, ReactNode } from 'react';
import { getCardClassName } from '@ella-ds/core';
import type { CardShadow } from './types';

export interface CardProps extends ComponentPropsWithRef<'div'> {
  shadow?: CardShadow;
  divided?: boolean;
  header?: ReactNode;
  footer?: ReactNode;
}

// false·null·undefined는 React가 그리지 않는 값이므로 영역도 만들지 않는다 (Vue에서 슬롯을 안 준 것과 같게)
const hasContent = (node: ReactNode) => node != null && node !== false;

export function Card({ shadow, divided, header, footer, className, children, ...rest }: CardProps) {
  const classes = [getCardClassName({ shadow, divided }), className].filter(Boolean).join(' ');
  return (
    <div {...rest} className={classes}>
      {hasContent(header) && <div className="eds-card__header">{header}</div>}
      <div className="eds-card__body">{children}</div>
      {hasContent(footer) && <div className="eds-card__footer">{footer}</div>}
    </div>
  );
}
