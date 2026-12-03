import { describe, expect, it } from 'vitest';
import {
  COLOR_MODE_ATTRIBUTE,
  COLOR_MODE_STORAGE_KEY,
  getColorModeInitScript,
  isColorMode,
  parseColorMode,
  resolveColorMode,
  toggleColorMode,
} from './mode';

describe('color mode 규칙', () => {
  it('isColorMode·parseColorMode: 모르는 값은 system', () => {
    expect(isColorMode('dark')).toBe(true);
    expect(isColorMode('blue')).toBe(false);
    expect(parseColorMode('light')).toBe('light');
    expect(parseColorMode(null)).toBe('system');
    expect(parseColorMode('x')).toBe('system');
  });

  it('resolveColorMode: system은 시스템 설정을 따르고 나머지는 그대로', () => {
    expect(resolveColorMode('system', true)).toBe('dark');
    expect(resolveColorMode('system', false)).toBe('light');
    expect(resolveColorMode('light', true)).toBe('light');
    expect(resolveColorMode('dark', false)).toBe('dark');
  });

  it('toggleColorMode: 보이는 모드의 반대', () => {
    expect(toggleColorMode('dark')).toBe('light');
    expect(toggleColorMode('light')).toBe('dark');
  });

  it('init 스크립트: 저장 키와 속성 이름을 쓰고, 스스로 실행되며, try/catch로 감싼다', () => {
    const script = getColorModeInitScript();
    expect(script).toContain(JSON.stringify(COLOR_MODE_STORAGE_KEY));
    expect(script).toContain(JSON.stringify(COLOR_MODE_ATTRIBUTE));
    expect(script.startsWith('(function(){try{')).toBe(true);
    expect(script.endsWith('})()')).toBe(true);
    // 문법이 맞는지 (실행하지 않고 파싱만)
    expect(() => new Function(script)).not.toThrow();
  });
});
