import { useId, useState } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { DISCLOSURE_CLASS_NAMES, getDisclosureA11y, getDisclosureClassName, getDisclosureHeadingTag } from '@ella-ds/core';
import type { DisclosureHeadingLevel } from './types';

export interface DisclosureProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'id' | 'children'> {
  title: string;
  // 주면 제어 모드: 상태는 prop을 따르고 클릭은 onOpenChange로만 알린다
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  headingLevel?: DisclosureHeadingLevel;
  // 패널 id는 `${id}-panel`. 없으면 useId로 만든다
  id?: string;
  children?: ReactNode;
}

export function Disclosure({ title, open, onOpenChange, defaultOpen = false, headingLevel, id, className, children, ...rest }: DisclosureProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const controlled = open !== undefined;
  const isOpen = controlled ? open : innerOpen;
  const a11y = getDisclosureA11y({ baseId, open: isOpen });
  const Heading = getDisclosureHeadingTag(headingLevel);
  const classes = [getDisclosureClassName({ open: isOpen }), className].filter(Boolean).join(' ');

  const toggle = () => {
    const next = !isOpen;
    if (!controlled) setInnerOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div {...rest} className={classes}>
      <Heading className={DISCLOSURE_CLASS_NAMES.heading}>
        <button type="button" className={DISCLOSURE_CLASS_NAMES.button} onClick={toggle} {...a11y.button}>
          <span className={DISCLOSURE_CLASS_NAMES.title}>{title}</span>
          <span className={DISCLOSURE_CLASS_NAMES.icon} aria-hidden="true" />
        </button>
      </Heading>
      <div className={DISCLOSURE_CLASS_NAMES.panel} id={a11y.panel.id} hidden={a11y.panel.hidden}>
        {children}
      </div>
    </div>
  );
}
