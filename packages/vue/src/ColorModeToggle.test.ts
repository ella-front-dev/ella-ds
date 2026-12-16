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

// 모듈 상태(공유 ref·시작 여부)를 테스트마다 비우려고 매번 새로 불러온다. vue도 새로 불러오므로 mount도 같이 가져와야 같은 vue를 쓴다
async function load() {
  vi.resetModules();
  const { mount } = await import('@vue/test-utils');
  const Toggle = (await import('./ColorModeToggle.vue')).default;
  return { Toggle, mount };
}

const mode = () => document.documentElement.getAttribute('data-mode');
const tick = () => new Promise((resolve) => setTimeout(resolve));

describe('EdsColorModeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-mode');
  });
  afterEach(() => vi.unstubAllGlobals());

  it('저장값이 없으면 시스템 설정을 따른다 (다크면 눌린 상태)', async () => {
    stubSystem(true);
    const { Toggle, mount } = await load();
    const w = mount(Toggle);
    await tick();
    expect(mode()).toBe('dark');
    expect(w.attributes('aria-pressed')).toBe('true');
    expect(w.attributes('aria-label')).toBe('다크 모드');
  });

  it('defaultMode: 저장값이 없으면 시스템 설정 대신 기본 모드, 저장값이 있으면 저장값', async () => {
    stubSystem(false);
    const first = await load();
    const w = first.mount(first.Toggle, { props: { defaultMode: 'dark' } });
    await tick();
    expect(mode()).toBe('dark');
    expect(w.attributes('aria-pressed')).toBe('true');
    w.unmount();

    localStorage.setItem('eds-color-mode', 'light');
    const second = await load();
    second.mount(second.Toggle, { props: { defaultMode: 'dark' } });
    await tick();
    expect(mode()).toBe('light');
  });

  it('누르면 반대 모드로 바꾸고 저장한다', async () => {
    stubSystem(false);
    const { Toggle, mount } = await load();
    const w = mount(Toggle, { props: { label: '테마 전환' } });
    await tick();
    expect(mode()).toBe('light');
    expect(w.attributes('aria-pressed')).toBe('false');

    await w.trigger('click');
    await tick();
    expect(mode()).toBe('dark');
    expect(w.attributes('aria-pressed')).toBe('true');
    expect(localStorage.getItem('eds-color-mode')).toBe('dark');

    await w.trigger('click');
    await tick();
    expect(mode()).toBe('light');
  });

  it('저장된 값이 시스템 설정보다 우선한다', async () => {
    stubSystem(true);
    localStorage.setItem('eds-color-mode', 'light');
    const { Toggle, mount } = await load();
    mount(Toggle);
    await tick();
    expect(mode()).toBe('light');
  });

  it('system일 때는 시스템 설정이 바뀌면 따라간다', async () => {
    const setSystem = stubSystem(false);
    const { Toggle, mount } = await load();
    mount(Toggle);
    await tick();
    expect(mode()).toBe('light');
    setSystem(true);
    await tick();
    expect(mode()).toBe('dark');
  });

  it('저장소를 쓸 수 없어도 이번 방문 동안은 바뀐다', async () => {
    stubSystem(false);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const { Toggle, mount } = await load();
    const w = mount(Toggle);
    await tick();
    await w.trigger('click');
    await tick();
    expect(mode()).toBe('dark');
    vi.restoreAllMocks();
  });

  it('처음 쓴 컴포넌트가 사라져도 이후 변경이 html에 반영된다', async () => {
    stubSystem(false);
    const { Toggle, mount } = await load();
    const first = mount(Toggle);
    await tick();
    first.unmount();
    const second = mount(Toggle);
    await tick();
    await second.trigger('click');
    await tick();
    expect(mode()).toBe('dark');
  });

  it('두 토글은 같은 상태를 본다', async () => {
    stubSystem(false);
    const { Toggle, mount } = await load();
    const a = mount(Toggle, { props: { label: '하나' } });
    const b = mount(Toggle, { props: { label: '둘' } });
    await tick();
    await a.trigger('click');
    await tick();
    expect(b.attributes('aria-pressed')).toBe('true');
  });
});
