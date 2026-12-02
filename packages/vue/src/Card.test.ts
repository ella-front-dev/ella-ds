import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Card from './Card.vue';

describe('EdsCard', () => {
  it('기본은 그림자 sm이고 본문만 그린다', () => {
    const w = mount(Card, { slots: { default: '내용' } });
    expect(w.element.tagName).toBe('DIV');
    expect(w.classes()).toEqual(['eds-card', 'eds-card--shadow-sm']);
    expect(w.find('.eds-card__body').text()).toBe('내용');
    expect(w.find('.eds-card__header').exists()).toBe(false);
    expect(w.find('.eds-card__footer').exists()).toBe(false);
  });

  it('header·footer 슬롯을 주면 영역을 그린다', () => {
    const w = mount(Card, { slots: { default: '내용', header: '제목', footer: '버튼' } });
    expect(w.find('.eds-card__header').text()).toBe('제목');
    expect(w.find('.eds-card__footer').text()).toBe('버튼');
  });

  it('shadow·divided를 클래스로 반영한다', () => {
    expect(mount(Card, { props: { shadow: 'none' } }).classes()).toContain('eds-card--shadow-none');
    expect(mount(Card, { props: { shadow: 'md' } }).classes()).toContain('eds-card--shadow-md');
    expect(mount(Card, { props: { divided: true } }).classes()).toContain('eds-card--divided');
  });

  it('class와 속성을 그대로 전달한다', () => {
    const w = mount(Card, { attrs: { class: 'extra', id: 'c1' } });
    expect(w.classes()).toContain('extra');
    expect(w.attributes('id')).toBe('c1');
  });
});
