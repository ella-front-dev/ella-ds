import { getColorModeInitScript } from '@ella-ds/core';

// <head>에 인라인 <script>로 넣는다: <script dangerouslySetInnerHTML={{ __html: colorModeInitScript }} />
export const colorModeInitScript = getColorModeInitScript();
