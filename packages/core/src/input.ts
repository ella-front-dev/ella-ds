import type { ControlSize } from './types';

export function getInputClassName({ size = 'md' }: { size?: ControlSize } = {}): string {
  return `eds-input eds-input--${size}`;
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
