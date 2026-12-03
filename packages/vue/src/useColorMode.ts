import { computed, effectScope, onMounted, ref, watch } from 'vue';
import {
  COLOR_MODE_ATTRIBUTE,
  COLOR_MODE_STORAGE_KEY,
  getColorModeInitScript,
  parseColorMode,
  resolveColorMode,
  toggleColorMode,
} from '@ella-ds/core';
import type { ColorMode } from './types';

const DARK_QUERY = '(prefers-color-scheme: dark)';

// 모든 사용처가 같은 상태를 본다 (토글이 둘이어도 함께 바뀐다). 서버에서는 system·light로 시작한다
const mode = ref<ColorMode>('system');
const systemDark = ref(false);
let started = false;

function readStored(): ColorMode {
  try {
    return parseColorMode(localStorage.getItem(COLOR_MODE_STORAGE_KEY));
  } catch {
    return 'system';
  }
}

// 브라우저에서 한 번만 시작한다: 저장값 읽기, 시스템 설정 구독, 다른 탭 변경 따라가기, data-mode 쓰기
function start() {
  if (started || typeof window === 'undefined') return;
  started = true;
  mode.value = readStored();
  if (typeof matchMedia === 'function') {
    const query = matchMedia(DARK_QUERY);
    systemDark.value = query.matches;
    query.addEventListener('change', (event) => {
      systemDark.value = event.matches;
    });
  }
  window.addEventListener('storage', (event) => {
    if (event.key === COLOR_MODE_STORAGE_KEY) mode.value = readStored();
  });
  // 이 상태는 앱 전체가 공유하므로, 처음 시작한 컴포넌트가 사라져도 멈추지 않도록 컴포넌트와 분리된 scope에서 감시한다
  effectScope(true).run(() =>
    watch(
      [mode, systemDark],
      () => document.documentElement.setAttribute(COLOR_MODE_ATTRIBUTE, resolveColorMode(mode.value, systemDark.value)),
      { immediate: true },
    ),
  );
}

export function useColorMode() {
  onMounted(start);
  const resolved = computed(() => resolveColorMode(mode.value, systemDark.value));

  function setMode(next: ColorMode) {
    mode.value = next;
    try {
      localStorage.setItem(COLOR_MODE_STORAGE_KEY, next);
    } catch {
      // 저장 실패는 무시한다 (메모리 값으로 계속 동작)
    }
  }

  const toggle = () => setMode(toggleColorMode(resolved.value));

  return { mode, resolved, setMode, toggle };
}

// <head>에 인라인 <script>로 넣는다 (첫 페인트 전에 data-mode를 정해 깜빡임을 막는다)
export const colorModeInitScript = getColorModeInitScript();
