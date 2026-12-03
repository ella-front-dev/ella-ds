import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
});
