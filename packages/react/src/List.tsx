import type { ComponentPropsWithRef, ReactNode } from 'react';
import { getListClassName, getListItemClassName, getListItemLinkAttrs } from '@ella-ds/core';

export interface ListProps extends ComponentPropsWithRef<'ul'> {
  divided?: boolean;
}

export function List({ divided, className, ...rest }: ListProps) {
  return <ul {...rest} className={[getListClassName({ divided }), className].filter(Boolean).join(' ')} />;
}

export interface ListItemProps extends Omit<ComponentPropsWithRef<'li'>, 'prefix'> {
  subtitle?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  // 현재 위치·선택 표시 (링크면 aria-current)
  active?: boolean;
  disabled?: boolean;
  // 주면 항목 전체가 링크(<a>)가 된다
  href?: string;
}

// cond && <Icon /> 패턴의 false·빈 문자열은 "영역 없음"으로 본다 (Vue는 슬롯이 있을 때만 그린다)
const hasContent = (node: ReactNode) => node != null && node !== false && node !== '';

export function ListItem({ subtitle, prefix, suffix, active, disabled, href, className, children, ...rest }: ListItemProps) {
  const isLink = href !== undefined;
  const classes = [getListItemClassName({ active, disabled, interactive: isLink && !disabled }), className]
    .filter(Boolean)
    .join(' ');
  const inner = (
    <>
      {hasContent(prefix) && <span className="eds-list-item__prefix">{prefix}</span>}
      <span className="eds-list-item__text">
        <span className="eds-list-item__title">{children}</span>
        {hasContent(subtitle) && <span className="eds-list-item__subtitle">{subtitle}</span>}
      </span>
      {hasContent(suffix) && <span className="eds-list-item__suffix">{suffix}</span>}
    </>
  );

  if (isLink) {
    const { tabindex, ...linkAttrs } = getListItemLinkAttrs({ href, active, disabled });
    return (
      <li {...rest} className={classes}>
        <a className="eds-list-item__content" {...definedOnly(linkAttrs)} tabIndex={tabindex}>
          {inner}
        </a>
      </li>
    );
  }
  return (
    <li {...rest} className={classes} aria-current={active ? 'true' : undefined}>
      <div className="eds-list-item__content">{inner}</div>
    </li>
  );
}

function definedOnly<T extends Record<string, unknown>>(obj: T) {
  return Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== undefined)) as Partial<T>;
}
