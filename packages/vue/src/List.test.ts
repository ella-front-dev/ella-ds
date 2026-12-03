import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import List from './List.vue';
import ListItem from './ListItem.vue';

describe('List·ListItem', () => {
  it('ul/li 구조와 divided, 슬롯', () => {
    const w = mount(List, {
      props: { divided: true },
      slots: { default: [() => 'x'] },
    });
    expect(w.element.tagName).toBe('UL');
    expect(w.classes()).toEqual(['eds-list', 'eds-list--divided']);

    const item = mount(ListItem, {
      props: { subtitle: '설명' },
      slots: { default: '둘', prefix: 'P', suffix: 'S' },
    });
    expect(item.element.tagName).toBe('LI');
    expect(item.get('.eds-list-item__subtitle').text()).toBe('설명');
    expect(item.get('.eds-list-item__prefix').text()).toBe('P');
    expect(item.get('.eds-list-item__suffix').text()).toBe('S');
  });

  it('빈 prefix·suffix·subtitle은 영역을 만들지 않는다', () => {
    const item = mount(ListItem, { slots: { default: '본문' } });
    expect(item.find('.eds-list-item__prefix').exists()).toBe(false);
    expect(item.find('.eds-list-item__suffix').exists()).toBe(false);
    expect(item.find('.eds-list-item__subtitle').exists()).toBe(false);
  });

  it('href가 있으면 링크 항목: active는 aria-current', () => {
    const item = mount(ListItem, { props: { href: '/a', active: true }, slots: { default: '이동' } });
    const link = item.get('a');
    expect(link.attributes('href')).toBe('/a');
    expect(link.attributes('aria-current')).toBe('true');
    expect(item.classes()).toContain('eds-list-item--interactive');
  });

  it('막힌 링크는 href가 없고 aria-disabled이다', () => {
    const item = mount(ListItem, { props: { href: '/a', disabled: true }, slots: { default: '이동' } });
    const link = item.get('a');
    expect(link.attributes('href')).toBeUndefined();
    expect(link.attributes('aria-disabled')).toBe('true');
    expect(item.classes()).not.toContain('eds-list-item--interactive');
  });

  it('링크가 아닌 active 항목은 li에 aria-current', () => {
    const item = mount(ListItem, { props: { active: true }, slots: { default: '현재' } });
    expect(item.attributes('aria-current')).toBe('true');
  });
});
