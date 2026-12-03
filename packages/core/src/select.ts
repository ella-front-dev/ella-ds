import type { ControlSize } from './types';

// 모양은 Input과 같고(eds-input 규칙 공유), 화살표 같은 select 전용 규칙만 eds-select가 더한다
export function getSelectClassName({ size = 'md' }: { size?: ControlSize } = {}): string {
  return `eds-input eds-input--${size} eds-select`;
}
