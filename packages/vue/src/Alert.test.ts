import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Alert from './Alert.vue';

describe('EdsAlert', () => {
  it('기본은 info div이고 role=status다', () => {
    const w = mount(Alert, { slots: { default: '저장했습니다' } });
    expect(w.element.tagName).toBe('DIV');
    expect(w.classes()).toEqual(['eds-alert', 'eds-alert--info']);
    expect(w.attributes('role')).toBe('status');
  });

  it('variant를 클래스로 반영한다', () => {
    expect(mount(Alert, { props: { variant: 'success' } }).classes()).toContain('eds-alert--success');
    expect(mount(Alert, { props: { variant: 'danger' } }).classes()).toContain('eds-alert--danger');
    expect(mount(Alert, { props: { variant: 'success' } }).attributes('role')).toBe('status');
  });

  it('danger는 role=alert다', () => {
    expect(mount(Alert, { props: { variant: 'danger' } }).attributes('role')).toBe('alert');
  });

  it('role을 지정하면 따르고, none이면 role이 없다', () => {
    expect(mount(Alert, { props: { role: 'alert' } }).attributes('role')).toBe('alert');
    expect(mount(Alert, { props: { variant: 'danger', role: 'status' } }).attributes('role')).toBe('status');
    expect(mount(Alert, { props: { variant: 'danger', role: 'none' } }).attributes('role')).toBeUndefined();
  });

  it('title이 있을 때만 제목을 그린다', () => {
    expect(mount(Alert).find('.eds-alert__title').exists()).toBe(false);
    const w = mount(Alert, { props: { title: '오류' } });
    const t = w.find('p.eds-alert__title');
    expect(t.exists()).toBe(true);
    expect(t.text()).toBe('오류');
    expect(w.attributes('title')).toBeUndefined();
  });

  it('slot을 본문에 그린다', () => {
    const w = mount(Alert, { slots: { default: '<strong>내용</strong>' } });
    expect(w.find('div.eds-alert__body strong').text()).toBe('내용');
  });

  it('class와 속성을 그대로 전달한다', () => {
    const w = mount(Alert, { attrs: { class: 'extra', id: 'a1' } });
    expect(w.classes()).toContain('extra');
    expect(w.attributes('id')).toBe('a1');
  });
});
