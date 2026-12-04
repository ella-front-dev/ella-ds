import type { ControlSize } from './types';

export function getInputClassName({ size = 'md' }: { size?: ControlSize } = {}): string {
  return `eds-input eds-input--${size}`;
}

// hidden이면 화면에는 안 보이고 스크린리더에는 읽히는 라벨 (검색창처럼 보이는 라벨이 어색한 곳)
export function getInputLabelClassName({ hidden = false }: { hidden?: boolean } = {}): string {
  return hidden ? 'eds-input-label eds-input-label--hidden' : 'eds-input-label';
}

// 글자 수 표시. 최대 글자 수가 없으면 현재 글자 수만 보여준다. 화면 표시용이라 스크린리더에는 읽히지 않는다 (aria-hidden)
export function getCounterText(length: number, max?: number): string {
  return max === undefined ? String(length) : `${length}/${max}`;
}

export interface InputA11yOptions {
  id: string;
  helperText?: string;
  errorMessage?: string;
}

export type InputA11y = ReturnType<typeof getInputA11y>;

// 에러가 있으면 도움말 대신 에러만 보여주고 읽어준다 (둘 다 연결하면 스크린리더가 둘 다 읽는다)
export function getInputA11y({ id, helperText, errorMessage }: InputA11yOptions) {
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const showError = Boolean(errorMessage);
  const showHelp = !showError && Boolean(helperText);
  return {
    helpId,
    errorId,
    showError,
    showHelp,
    input: {
      id,
      'aria-invalid': showError ? ('true' as const) : undefined,
      'aria-describedby': showError ? errorId : showHelp ? helpId : undefined,
    },
  };
}
