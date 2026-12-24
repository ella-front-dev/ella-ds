import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Badge from './Badge.vue';

describe('EdsBadge', () => {
  it('기본은 neutral span이다', () => {
    const w = mount(Badge, { slots: { default: '신규' } });
    expect(w.element.tagName).toBe('SPAN');
    expect(w.classes()).toEqual(['eds-badge', 'eds-badge--neutral']);
    expect(w.text()).toBe('신규');
  });

  it('variant를 클래스로 반영한다', () => {
    expect(mount(Badge, { props: { variant: 'info' } }).classes()).toContain('eds-badge--info');
    expect(mount(Badge, { props: { variant: 'success' } }).classes()).toContain('eds-badge--success');
    expect(mount(Badge, { props: { variant: 'danger' } }).classes()).toContain('eds-badge--danger');
    expect(mount(Badge, { props: { variant: 'accent' } }).classes()).toContain('eds-badge--accent');
  });

  it('class와 속성을 그대로 전달한다', () => {
    const w = mount(Badge, { attrs: { class: 'extra', title: '설명' } });
    expect(w.classes()).toContain('extra');
    expect(w.attributes('title')).toBe('설명');
  });
});
