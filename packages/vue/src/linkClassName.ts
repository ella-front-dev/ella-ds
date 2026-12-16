import { getLinkClassName } from '@ella-ds/core';
import type { LinkTone, LinkUnderline } from './types';

export interface LinkClassNameOptions {
  tone?: LinkTone;
  underline?: LinkUnderline;
  current?: boolean;
}

// <EdsLink>를 쓸 수 없는 라우터 링크(RouterLink 등)에 링크 모양만 입힐 때 쓴다. 클래스 규칙은 EdsLink와 같다
// current를 쓰면 aria-current="page"는 호출하는 쪽이 단다
export function linkClassName(options: LinkClassNameOptions = {}): string {
  return getLinkClassName(options);
}
