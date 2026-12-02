import type { ComponentPropsWithRef } from 'react';
import { getBadgeClassName } from '@ella-ds/core';
import type { BadgeVariant } from './types';

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  variant?: BadgeVariant;
}

export function Badge({ variant, className, children, ...rest }: BadgeProps) {
  const classes = [getBadgeClassName({ variant }), className].filter(Boolean).join(' ');
  return (
    <span {...rest} className={classes}>
      {children}
    </span>
  );
}
