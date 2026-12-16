// 라이트·다크 모드 규칙. core는 순수 TS라 document·localStorage를 만지지 않는다.
// 속성을 쓰고 저장하는 일은 Vue·React 래퍼가 하고, 여기서는 값의 의미와 문자열만 만든다.
export type ColorMode = 'light' | 'dark' | 'system';
export type ResolvedColorMode = 'light' | 'dark';

// 테마 CSS가 읽는 속성: [data-theme="ella"][data-mode="dark"]
export const COLOR_MODE_ATTRIBUTE = 'data-mode';
export const COLOR_MODE_STORAGE_KEY = 'eds-color-mode';

export function isColorMode(value: unknown): value is ColorMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

// 저장된 값이 없거나 깨졌으면 기본값(지정하지 않으면 시스템 설정)을 따른다
export function parseColorMode(raw: unknown, fallback: ColorMode = 'system'): ColorMode {
  return isColorMode(raw) ? raw : fallback;
}

export function resolveColorMode(mode: ColorMode, systemPrefersDark: boolean): ResolvedColorMode {
  if (mode === 'system') return systemPrefersDark ? 'dark' : 'light';
  return mode;
}

// 토글은 지금 보이는 모드의 반대로 간다 (system도 화면에 보이는 값 기준)
export function toggleColorMode(resolved: ResolvedColorMode): ResolvedColorMode {
  return resolved === 'dark' ? 'light' : 'dark';
}

// <head>에 인라인으로 넣어 첫 페인트 전에 data-mode를 정하는 스크립트. SSR 깜빡임을 막는다
// (저장소 접근이 막힌 환경에서도 throw하지 않도록 try/catch로 감싼다)
// defaultMode: 저장된 선택이 없을 때 쓸 모드. 래퍼의 useColorMode에도 같은 값을 줘야 첫 화면 뒤에 바뀌지 않는다
// (타입 없는 호출이 엉뚱한 문자열을 넘겨도 스크립트에 들어가지 않도록 세 값 밖이면 system으로 바꾼다)
export function getColorModeInitScript(defaultMode: ColorMode = 'system'): string {
  return `(function(){try{var m=localStorage.getItem(${JSON.stringify(COLOR_MODE_STORAGE_KEY)});` +
    `if(m!=="light"&&m!=="dark"&&m!=="system")m=${JSON.stringify(parseColorMode(defaultMode))};` +
    `if(m==="system")m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";` +
    `document.documentElement.setAttribute(${JSON.stringify(COLOR_MODE_ATTRIBUTE)},m)}catch(e){}})()`;
}
