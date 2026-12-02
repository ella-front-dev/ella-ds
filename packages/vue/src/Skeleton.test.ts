import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Skeleton from './Skeleton.vue';

describe('EdsSkeleton', () => {
  it('기본은 text이고 움직이며 스크린리더에서 숨긴다', () => {
    const w = mount(Skeleton);
    expect(w.element.tagName).toBe('SPAN');
    expect(w.classes()).toEqual(['eds-skeleton', 'eds-skeleton--text']);
    expect(w.attributes('aria-hidden')).toBe('true');
    expect(w.attributes('style')).toBeUndefined();
  });

  it('variant를 클래스로 반영한다', () => {
    expect(mount(Skeleton, { props: { variant: 'rect' } }).classes()).toContain('eds-skeleton--rect');
    expect(mount(Skeleton, { props: { variant: 'circle' } }).classes()).toContain('eds-skeleton--circle');
  });

  it('animated를 false로 주면 static 클래스를 붙인다', () => {
    expect(mount(Skeleton, { props: { animated: false } }).classes()).toContain('eds-skeleton--static');
    expect(mount(Skeleton, { props: { animated: true } }).classes()).not.toContain('eds-skeleton--static');
  });

  it('width·height를 style로 반영한다 (숫자는 px)', () => {
    const w = mount(Skeleton, { props: { width: 120, height: '2rem' } });
    expect(w.attributes('style')).toContain('width: 120px');
    expect(w.attributes('style')).toContain('height: 2rem');
  });

  it('class와 style을 그대로 전달한다', () => {
    const w = mount(Skeleton, { attrs: { class: 'extra', style: 'margin: 4px' } });
    expect(w.classes()).toContain('extra');
    expect(w.attributes('style')).toContain('margin: 4px');
  });
});
