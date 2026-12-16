import type { ReactNode } from 'react';
import { Button } from './Button';
import type { ButtonProps } from './Button';
import { useColorMode } from './useColorMode';
import type { ColorMode } from './types';

export interface ColorModeToggleProps extends Omit<ButtonProps, 'onClick' | 'variant' | 'iconOnly' | 'children' | 'href'> {
  // 접근성 이름. 상태(눌림 여부)는 aria-pressed로 따로 알린다
  label?: string;
  icon?: { light: ReactNode; dark: ReactNode };
  // 저장된 선택이 없을 때의 모드. createColorModeInitScript에 준 값과 같게 둔다
  defaultMode?: ColorMode;
}

const sun = (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

const moon = (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

// 다크 모드면 눌린 상태(aria-pressed=true). 아이콘은 현재 모드를 보여준다
export function ColorModeToggle({ label = '다크 모드', icon, defaultMode, ...rest }: ColorModeToggleProps) {
  const { resolved, toggle } = useColorMode({ defaultMode });
  const icons = icon ?? { light: sun, dark: moon };
  return (
    <Button {...rest} variant="ghost" iconOnly aria-label={label} aria-pressed={resolved === 'dark'} onClick={toggle}>
      {resolved === 'dark' ? icons.dark : icons.light}
    </Button>
  );
}
