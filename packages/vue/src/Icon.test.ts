import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Icon from './Icon.vue';

describe('Icon', () => {
  it('기본은 장식: aria-hidden, md', () => {
    const w = mount(Icon, { slots: { default: '<svg />' } });
    expect(w.classes()).toEqual(['eds-icon', 'eds-icon--md']);
    expect(w.attributes('aria-hidden')).toBe('true');
    expect(w.attributes('role')).toBeUndefined();
    expect(w.find('svg').exists()).toBe(true);
  });

  it('label을 주면 이미지로 읽힌다', () => {
    const w = mount(Icon, { props: { label: '닫기', size: 'lg' } });
    expect(w.attributes('role')).toBe('img');
    expect(w.attributes('aria-label')).toBe('닫기');
    expect(w.attributes('aria-hidden')).toBeUndefined();
    expect(w.classes()).toContain('eds-icon--lg');
  });
});
