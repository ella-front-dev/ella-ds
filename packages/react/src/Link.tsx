import type { ComponentPropsWithRef } from 'react';
import { EXTERNAL_LINK_HINT, getLinkAttrs, getLinkClassName } from '@ella-ds/core';
import type { LinkTone, LinkUnderline } from './types';

export interface LinkProps extends ComponentPropsWithRef<'a'> {
  href: string;
  tone?: LinkTone;
  underline?: LinkUnderline;
  // 현재 페이지면 aria-current="page"
  current?: boolean;
  // 외부 링크: 새 탭으로 열고 rel을 붙이며 "새 탭에서 열림"을 스크린리더에 알린다
  external?: boolean;
  // 새 탭 안내 문구(다국어 서비스용). 기본 "(새 탭에서 열림)"
  externalHint?: string;
}

export function Link({ tone, underline, current, external, externalHint = EXTERNAL_LINK_HINT, className, children, ...rest }: LinkProps) {
  // 사용자가 target·rel을 직접 주면 그 값이 우선한다
  const attrs = getLinkAttrs({ external, current });
  const classes = [getLinkClassName({ tone, underline, current }), className].filter(Boolean).join(' ');
  return (
    <a {...attrs} {...rest} className={classes}>
      {children}
      {external && (
        <>
          {' '}
          <span className="eds-link__hint">{externalHint}</span>
        </>
      )}
    </a>
  );
}
