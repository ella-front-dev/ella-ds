import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Link from './Link.vue';
import { linkClassName } from './linkClassName';

describe('EdsLink', () => {
  it('기본은 a 태그와 default·hover 밑줄 클래스', () => {
    const w = mount(Link, { props: { href: '/a' }, slots: { default: '이동' } });
    expect(w.element.tagName).toBe('A');
    expect(w.attributes('href')).toBe('/a');
    expect(w.classes()).toEqual(['eds-link', 'eds-link--default', 'eds-link--underline-hover']);
    expect(w.attributes('target')).toBeUndefined();
  });

  it('외부 링크는 새 탭·rel과 숨긴 안내 문구', () => {
    const w = mount(Link, { props: { href: 'https://example.com', external: true, tone: 'accent' }, slots: { default: 'GitHub' } });
    expect(w.attributes('target')).toBe('_blank');
    expect(w.attributes('rel')).toBe('noopener noreferrer');
    expect(w.find('.eds-link__hint').text()).toBe('(새 탭에서 열림)');
    expect(w.classes()).toContain('eds-link--accent');
  });

  it('current는 aria-current=page와 current 클래스', () => {
    const w = mount(Link, { props: { href: '/', current: true }, slots: { default: '홈' } });
    expect(w.attributes('aria-current')).toBe('page');
    expect(w.classes()).toContain('eds-link--current');
  });
});

describe('linkClassName', () => {
  it('EdsLink와 같은 클래스 규칙', () => {
    expect(linkClassName({ tone: 'accent', underline: 'always' })).toBe('eds-link eds-link--accent eds-link--underline-always');
  });
});
