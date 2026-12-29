import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Disclosure from './Disclosure.vue';

const slots = { default: '<p>내용</p>' };

describe('EdsDisclosure', () => {
  it('기본은 접혀 있고 패널 내용은 hidden으로 렌더된다', () => {
    const w = mount(Disclosure, { props: { title: '배송 안내' }, slots });
    expect(w.classes()).toEqual(['eds-disclosure']);
    const button = w.get('button');
    // Enter·Space는 네이티브 button 기본 동작이 click을 일으키므로 type=button만 확인한다
    expect(button.attributes('type')).toBe('button');
    expect(button.attributes('aria-expanded')).toBe('false');
    expect(button.get('.eds-disclosure__title').text()).toBe('배송 안내');
    expect(button.get('.eds-disclosure__icon').attributes('aria-hidden')).toBe('true');
    const panel = w.get('.eds-disclosure__panel');
    expect(panel.attributes()).toHaveProperty('hidden');
    expect(panel.html()).toContain('<p>내용</p>');
    expect(button.attributes('aria-controls')).toBe(panel.attributes('id'));
    expect(panel.attributes('id')).toMatch(/^eds-disclosure-\d+-panel$/);
  });

  it('클릭으로 열고 닫으며 update:open을 보낸다', async () => {
    const w = mount(Disclosure, { props: { title: '제목' }, slots });
    await w.get('button').trigger('click');
    expect(w.classes()).toContain('eds-disclosure--open');
    expect(w.get('button').attributes('aria-expanded')).toBe('true');
    expect(w.get('.eds-disclosure__panel').attributes()).not.toHaveProperty('hidden');
    await w.get('button').trigger('click');
    expect(w.get('button').attributes('aria-expanded')).toBe('false');
    expect(w.get('.eds-disclosure__panel').attributes()).toHaveProperty('hidden');
    expect(w.emitted('update:open')).toEqual([[true], [false]]);
  });

  it('defaultOpen이면 열린 채로 시작한다', () => {
    const w = mount(Disclosure, { props: { title: '제목', defaultOpen: true }, slots });
    expect(w.classes()).toContain('eds-disclosure--open');
    expect(w.get('button').attributes('aria-expanded')).toBe('true');
    expect(w.get('.eds-disclosure__panel').attributes()).not.toHaveProperty('hidden');
  });

  it('제어 모드는 open prop이 바뀌기 전까지 그대로이고 emit은 한다', async () => {
    const w = mount(Disclosure, { props: { title: '제목', open: false }, slots });
    await w.get('button').trigger('click');
    expect(w.emitted('update:open')).toEqual([[true]]);
    expect(w.get('button').attributes('aria-expanded')).toBe('false');
    await w.setProps({ open: true });
    expect(w.get('button').attributes('aria-expanded')).toBe('true');
    await w.get('button').trigger('click');
    expect(w.emitted('update:open')).toEqual([[true], [false]]);
    expect(w.get('button').attributes('aria-expanded')).toBe('true');
  });

  it('headingLevel: 기본 h3, 2·6 반영, 범위 밖은 h3', () => {
    const tag = (props: object) =>
      mount(Disclosure, { props: { title: '제목', ...props } }).get('.eds-disclosure__heading').element.tagName;
    expect(tag({})).toBe('H3');
    expect(tag({ headingLevel: 2 })).toBe('H2');
    expect(tag({ headingLevel: 6 })).toBe('H6');
    expect(tag({ headingLevel: 1 })).toBe('H3');
    expect(tag({ headingLevel: 7 })).toBe('H3');
  });

  it('id prop으로 aria-controls와 패널 id를 정한다', () => {
    const w = mount(Disclosure, { props: { title: '제목', id: 'faq-1' } });
    expect(w.get('button').attributes('aria-controls')).toBe('faq-1-panel');
    expect(w.get('.eds-disclosure__panel').attributes('id')).toBe('faq-1-panel');
  });

  it('마크업이 React와 같은 구조다', () => {
    const w = mount(Disclosure, { props: { title: '제목', id: 'd' }, slots: { default: '내용' } });
    expect(w.html({ raw: true })).toBe(
      '<div class="eds-disclosure"><h3 class="eds-disclosure__heading"><button type="button" class="eds-disclosure__button" aria-expanded="false" aria-controls="d-panel"><span class="eds-disclosure__title">제목</span><span class="eds-disclosure__icon" aria-hidden="true"></span></button></h3><div class="eds-disclosure__panel" id="d-panel" hidden="">내용</div></div>',
    );
  });
});
