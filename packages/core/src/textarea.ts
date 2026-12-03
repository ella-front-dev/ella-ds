import type { ControlSize } from './types';

// 모양은 Input과 같고(eds-input 규칙 공유), 크기 조절 같은 textarea 전용 규칙만 eds-textarea가 더한다
export function getTextareaClassName({ size = 'md' }: { size?: ControlSize } = {}): string {
  return `eds-input eds-input--${size} eds-textarea`;
}
