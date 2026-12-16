import type { LinkTone, LinkUnderline } from './types';

export interface LinkOptions {
  tone?: LinkTone;
  underline?: LinkUnderline;
  // 현재 페이지 표시(색만). aria-current는 getLinkAttrs 또는 호출하는 쪽이 단다
  current?: boolean;
}

export function getLinkClassName({ tone = 'default', underline = 'hover', current = false }: LinkOptions = {}): string {
  return ['eds-link', `eds-link--${tone}`, `eds-link--underline-${underline}`, current && 'eds-link--current']
    .filter(Boolean)
    .join(' ');
}

export interface LinkState {
  external?: boolean;
  current?: boolean;
}

// 외부 링크는 새 탭으로 열고 opener를 끊는다. 새 탭 안내는 EXTERNAL_LINK_HINT를 화면에서만 숨겨 붙인다
// (래퍼는 안내 span 앞에 공백 글자를 넣어 접근 가능한 이름이 "GitHub (새 탭에서 열림)"이 되게 한다)
export function getLinkAttrs({ external = false, current = false }: LinkState = {}) {
  return {
    target: external ? '_blank' : undefined,
    rel: external ? 'noopener noreferrer' : undefined,
    'aria-current': current ? ('page' as const) : undefined,
  };
}

export const EXTERNAL_LINK_HINT = '(새 탭에서 열림)';
