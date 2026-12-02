import type { BadgeVariant } from './types';

export interface BadgeOptions {
  variant?: BadgeVariant;
}

export function getBadgeClassName({ variant = 'neutral' }: BadgeOptions = {}): string {
  return ['eds-badge', `eds-badge--${variant}`].join(' ');
}
