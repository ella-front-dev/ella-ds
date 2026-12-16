import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Listener = (event: { matches: boolean }) => void;

// jsdom에는 matchMedia가 없어서, 시스템 설정을 흉내 내는 간단한 대체물을 쓴다
function stubSystem(initialDark: boolean) {
  let dark = initialDark;
  const listeners = new Set<Listener>();
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return dark;
    },
    addEventListener: (_: string, cb: Listener) => listeners.add(cb),
    removeEventListener: (_: string, cb: Listener) => listeners.delete(cb),
  }));
  return (next: boolean) => {
    dark = next;
    listeners.forEach((cb) => cb({ matches: next }));
  };
}

// 모듈 안의 메모리 값을 테스트마다 비우려고 매번 새로 불러온다
async function load() {
  vi.resetModules();
  return import('./ColorModeToggle');
}

const mode = () => document.documentElement.getAttribute('data-mode');

describe('ColorModeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-mode');
  });
  afterEach(() => vi.unstubAllGlobals());

  it('저장값이 없으면 시스템 설정을 따른다 (다크면 눌린 상태)', async () => {
    stubSystem(true);
    const { ColorModeToggle } = await load();
    render(<ColorModeToggle />);
    expect(mode()).toBe('dark');
    expect(screen.getByRole('button', { name: '다크 모드' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('defaultMode: 저장값이 없으면 시스템 설정 대신 기본 모드, 저장값이 있으면 저장값', async () => {
    stubSystem(false);
    const { ColorModeToggle } = await load();
    const { unmount } = render(<ColorModeToggle defaultMode="dark" />);
    expect(mode()).toBe('dark');
    expect(screen.getByRole('button', { name: '다크 모드' }).getAttribute('aria-pressed')).toBe('true');
    unmount();

    localStorage.setItem('eds-color-mode', 'light');
    const again = await load();
    render(<again.ColorModeToggle defaultMode="dark" />);
    expect(mode()).toBe('light');
  });

  it('누르면 반대 모드로 바꾸고 저장한다', async () => {
    stubSystem(false);
    const { ColorModeToggle } = await load();
    render(<ColorModeToggle label="테마 전환" />);
    const button = screen.getByRole('button', { name: '테마 전환' });
    expect(mode()).toBe('light');
    expect(button.getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(button);
    expect(mode()).toBe('dark');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem('eds-color-mode')).toBe('dark');

    fireEvent.click(button);
    expect(mode()).toBe('light');
    expect(localStorage.getItem('eds-color-mode')).toBe('light');
  });

  it('저장된 값이 시스템 설정보다 우선한다', async () => {
    stubSystem(true);
    localStorage.setItem('eds-color-mode', 'light');
    const { ColorModeToggle } = await load();
    render(<ColorModeToggle />);
    expect(mode()).toBe('light');
  });

  it('system일 때는 시스템 설정이 바뀌면 따라간다', async () => {
    const setSystem = stubSystem(false);
    const { ColorModeToggle } = await load();
    render(<ColorModeToggle />);
    expect(mode()).toBe('light');
    act(() => setSystem(true));
    expect(mode()).toBe('dark');
  });

  it('저장소를 쓸 수 없어도 이번 방문 동안은 바뀐다', async () => {
    stubSystem(false);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const { ColorModeToggle } = await load();
    render(<ColorModeToggle />);
    fireEvent.click(screen.getByRole('button'));
    expect(mode()).toBe('dark');
    vi.restoreAllMocks();
  });

  it('두 토글은 같은 상태를 본다', async () => {
    stubSystem(false);
    const { ColorModeToggle } = await load();
    render(
      <>
        <ColorModeToggle label="하나" />
        <ColorModeToggle label="둘" />
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: '하나' }));
    expect(screen.getByRole('button', { name: '둘' }).getAttribute('aria-pressed')).toBe('true');
  });
});
