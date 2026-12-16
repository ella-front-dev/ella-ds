import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  COLOR_MODE_ATTRIBUTE,
  COLOR_MODE_STORAGE_KEY,
  getColorModeInitScript,
  parseColorMode,
  resolveColorMode,
  toggleColorMode,
} from '@ella-ds/core';
import type { ColorMode, ResolvedColorMode } from './types';

const DARK_QUERY = '(prefers-color-scheme: dark)';

// 저장소를 못 쓰는 환경(사생활 보호 모드 등)에서도 이번 방문 동안은 바뀌도록 메모리에 같이 둔다
let memoryMode: ColorMode | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function readMode(defaultMode: ColorMode): ColorMode {
  if (memoryMode) return memoryMode;
  try {
    return parseColorMode(localStorage.getItem(COLOR_MODE_STORAGE_KEY), defaultMode);
  } catch {
    return defaultMode;
  }
}

function subscribeMode(onChange: () => void) {
  listeners.add(onChange);
  // 다른 탭에서 바꾼 값도 따라간다
  const onStorage = (event: StorageEvent) => {
    if (event.key === COLOR_MODE_STORAGE_KEY) {
      memoryMode = null;
      onChange();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

const readSystemDark = () => typeof matchMedia === 'function' && matchMedia(DARK_QUERY).matches;

function subscribeSystem(onChange: () => void) {
  if (typeof matchMedia !== 'function') return () => {};
  const query = matchMedia(DARK_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

export interface ColorModeOptions {
  // 저장된 선택이 없을 때의 모드(기본 system). colorModeInitScript를 만들 때와 같은 값을 준다
  defaultMode?: ColorMode;
}

export interface ColorModeState {
  // 사용자가 고른 값 (system 포함)
  mode: ColorMode;
  // 화면에 실제로 적용되는 값
  resolved: ResolvedColorMode;
  setMode: (mode: ColorMode) => void;
  toggle: () => void;
}

// <html data-mode>를 이 훅이 관리한다. 서버에서는 system·light로 시작하고, 첫 페인트 전 깜빡임은 colorModeInitScript가 막는다
export function useColorMode({ defaultMode = 'system' }: ColorModeOptions = {}): ColorModeState {
  const getMode = useCallback(() => readMode(defaultMode), [defaultMode]);
  const mode = useSyncExternalStore(subscribeMode, getMode, () => defaultMode);
  const systemDark = useSyncExternalStore(subscribeSystem, readSystemDark, () => false);
  const resolved = resolveColorMode(mode, systemDark);

  useEffect(() => {
    document.documentElement.setAttribute(COLOR_MODE_ATTRIBUTE, resolved);
  }, [resolved]);

  const setMode = useCallback((next: ColorMode) => {
    memoryMode = next;
    try {
      localStorage.setItem(COLOR_MODE_STORAGE_KEY, next);
    } catch {
      // 저장 실패는 무시한다 (메모리 값으로 계속 동작)
    }
    notify();
  }, []);

  const toggle = useCallback(() => setMode(toggleColorMode(resolved)), [resolved, setMode]);

  return { mode, resolved, setMode, toggle };
}

// <head>에 인라인 <script>로 넣는다: <script dangerouslySetInnerHTML={{ __html: colorModeInitScript }} />
export { colorModeInitScript, createColorModeInitScript } from './colorModeInitScript';
