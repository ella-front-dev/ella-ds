import type { CardShadow } from './types';

export interface CardOptions {
  shadow?: CardShadow;
  // header·footer와 본문 사이에 구분선을 그린다
  divided?: boolean;
}

export function getCardClassName({ shadow = 'sm', divided = false }: CardOptions = {}): string {
  return ['eds-card', `eds-card--shadow-${shadow}`, divided && 'eds-card--divided'].filter(Boolean).join(' ');
}
