import type { AlertRole, AlertVariant } from './types';

export interface AlertOptions {
  variant?: AlertVariant;
  // 지정하지 않으면 danger는 alert(바로 읽음), 나머지는 status(읽던 것을 마친 뒤 읽음). none이면 role을 달지 않는다.
  // 스크린리더는 role이 붙은 상자가 이미 화면에 있을 때 내용이 바뀌어야 안정적으로 읽는다.
  // 처음부터 있는 정적인 안내는 none을 쓰고, 알림은 상자를 먼저 그려 두고 내용을 넣는다
  role?: AlertRole;
}

export interface AlertAttrs {
  role?: 'alert' | 'status';
}

export function getAlertClassName({ variant = 'info' }: AlertOptions = {}): string {
  return ['eds-alert', `eds-alert--${variant}`].join(' ');
}

export function getAlertAttrs({ variant = 'info', role }: AlertOptions = {}): AlertAttrs {
  const resolved = role ?? (variant === 'danger' ? 'alert' : 'status');
  return resolved === 'none' ? {} : { role: resolved };
}

export const ALERT_TITLE_CLASS_NAME = 'eds-alert__title';
export const ALERT_BODY_CLASS_NAME = 'eds-alert__body';
