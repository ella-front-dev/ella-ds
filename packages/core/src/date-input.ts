import { getInputClassName } from './input';
import type { ControlSize } from './types';

// 브라우저 기본 <input type="date">. 모양·라벨·도움말·오류는 Input 규칙을 그대로 쓰고, 달력 아이콘 색(color-scheme)만 이 클래스가 더한다
export const DATE_INPUT_CLASS_NAME = 'eds-date-input';

export function getDateInputClassName({ size = 'md' }: { size?: ControlSize } = {}): string {
  return `${getInputClassName({ size })} ${DATE_INPUT_CLASS_NAME}`;
}
