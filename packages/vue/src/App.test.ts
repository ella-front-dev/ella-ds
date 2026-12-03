import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import App from './App.vue';

describe('EdsApp', () => {
  it('eds-app 틀에 슬롯을 그린다', () => {
    const w = mount(App, { slots: { default: '내용' } });
    expect(w.classes()).toEqual(['eds-app']);
    expect(w.text()).toBe('내용');
    expect(w.attributes('data-theme')).toBeUndefined();
  });

  it('theme을 data-theme으로, class를 합쳐서 전달한다', () => {
    const w = mount(App, { props: { theme: 'teal' }, attrs: { class: 'mine' } });
    expect(w.attributes('data-theme')).toBe('teal');
    expect(w.classes()).toEqual(['eds-app', 'mine']);
  });
});
