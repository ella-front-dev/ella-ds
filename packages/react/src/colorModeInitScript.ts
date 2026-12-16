import { getColorModeInitScript } from '@ella-ds/core';
import type { ColorMode } from './types';

// <head>에 인라인 <script>로 넣는다: <script dangerouslySetInnerHTML={{ __html: colorModeInitScript }} />
export const colorModeInitScript = getColorModeInitScript();

// 저장된 선택이 없을 때 기본 모드를 정한다 (예: 다크 기본 사이트는 createColorModeInitScript('dark'))
// useColorMode·ColorModeToggle의 defaultMode에도 같은 값을 준다
export function createColorModeInitScript(defaultMode: ColorMode): string {
  return getColorModeInitScript(defaultMode);
}
