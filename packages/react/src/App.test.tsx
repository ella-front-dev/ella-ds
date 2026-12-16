import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('eds-app 틀에 자식을 그린다', () => {
    render(<App data-testid="root">내용</App>);
    const el = screen.getByTestId('root');
    expect(el.className).toBe('eds-app');
    expect(el.textContent).toBe('내용');
    expect(el.hasAttribute('data-theme')).toBe(false);
  });

  it('theme을 data-theme으로, className을 합쳐서 전달한다', () => {
    render(<App data-testid="root" theme="teal" className="mine" />);
    const el = screen.getByTestId('root');
    expect(el.getAttribute('data-theme')).toBe('teal');
    expect(el.className).toBe('eds-app mine');
  });

  // 테마 CSS 규칙 확인이라 React와 무관하지만, jsdom이 있는 곳이 여기라서 둔다 (tokens 빌드 결과 필요)
  describe('<html data-mode="dark"> 안의 테마 영역', () => {
    const canvas = (el: HTMLElement) => getComputedStyle(el).getPropertyValue('--eds-color-bg-canvas');

    async function loadTealCss() {
      // 이 패키지는 node 타입을 두지 않아 필요한 함수 모양만 적는다. 경로는 패키지 폴더(vitest 실행 위치) 기준
      const { readFileSync } = await vi.importActual<{ readFileSync(path: string, encoding: 'utf8'): string }>('node:fs');
      const style = document.createElement('style');
      try {
        style.textContent = readFileSync('../tokens/dist/themes/teal.css', 'utf8');
      } catch {
        throw new Error('tokens 빌드 결과가 없다. pnpm --filter @ella-ds/tokens build를 먼저 실행할 것');
      }
      document.head.append(style);
    }

    afterEach(() => {
      document.head.innerHTML = '';
      document.documentElement.removeAttribute('data-mode');
    });

    it('<App theme>은 다크 값을, data-mode="light"를 함께 단 영역은 라이트 값을 쓴다', async () => {
      await loadTealCss();
      render(<App data-testid="light-before" theme="teal" />);
      const lightValue = canvas(screen.getByTestId('light-before'));
      expect(lightValue).not.toBe('');

      document.documentElement.setAttribute('data-mode', 'dark');
      render(<App data-testid="dark" theme="teal" />);
      render(<App data-testid="light" theme="teal" data-mode="light" />);
      expect(canvas(screen.getByTestId('dark'))).not.toBe(lightValue);
      expect(canvas(screen.getByTestId('light'))).toBe(lightValue);
    });
  });
});
