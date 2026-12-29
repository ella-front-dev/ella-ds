import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Tabs from './Tabs.vue';

const items = [
  { key: 'a', label: '첫째' },
  { key: 'b', label: '둘째', disabled: true },
  { key: 'c', label: '셋째' },
  { key: 'd', label: '넷째' },
];
const slots = { a: '내용A', b: '내용B', c: '내용C', d: '내용D' };
const base = { items, label: '설정', id: 't' };

const selectedIds = (w: ReturnType<typeof mount>) =>
  w.findAll('[role="tab"]').filter((b) => b.attributes('aria-selected') === 'true').map((b) => b.attributes('id'));

describe('EdsTabs', () => {
  it('기본 선택은 첫 번째 쓸 수 있는 탭', () => {
    const w = mount(Tabs, { props: { items: [{ key: 'x', label: 'X', disabled: true }, ...items], label: '탭', id: 't' } });
    expect(selectedIds(w)).toEqual(['t-tab-1']);
  });

  it('마크업과 aria 연결, tabindex는 선택 탭만 0, 패널 hidden, 슬롯 내용', () => {
    const w = mount(Tabs, { props: base, slots });
    expect(w.classes()).toEqual(['eds-tabs']);
    const list = w.get('[role="tablist"]');
    expect(list.classes()).toEqual(['eds-tabs__list']);
    expect(list.attributes('aria-label')).toBe('설정');
    const tabs = w.findAll('[role="tab"]');
    expect(tabs.map((t) => t.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1']);
    expect(tabs[0]!.classes()).toEqual(['eds-tabs__tab', 'eds-tabs__tab--selected']);
    expect(tabs[2]!.classes()).toEqual(['eds-tabs__tab']);
    expect(tabs[0]!.attributes('type')).toBe('button');
    expect(tabs[0]!.attributes('aria-controls')).toBe('t-panel-0');
    expect(tabs[1]!.attributes('disabled')).toBeDefined();
    expect(tabs[0]!.attributes('disabled')).toBeUndefined();
    const panels = w.findAll('[role="tabpanel"]');
    expect(panels).toHaveLength(4);
    expect(panels.map((p) => p.attributes('hidden') !== undefined)).toEqual([false, true, true, true]);
    expect(panels[0]!.attributes('id')).toBe('t-panel-0');
    expect(panels[0]!.attributes('aria-labelledby')).toBe('t-tab-0');
    expect(panels[0]!.attributes('tabindex')).toBe('0');
    expect(panels[0]!.text()).toBe('내용A');
    expect(panels[2]!.text()).toBe('내용C');
  });

  it('id가 없으면 eds-tabs 접두사 id를 만든다', () => {
    const w = mount(Tabs, { props: { items, label: '탭' } });
    expect(w.get('[role="tab"]').attributes('id')).toMatch(/^eds-tabs-\d+-tab-0$/);
  });

  it('defaultValue로 처음 선택', () => {
    const w = mount(Tabs, { props: { ...base, defaultValue: 'c' } });
    expect(selectedIds(w)).toEqual(['t-tab-2']);
  });

  it('클릭하면 선택하고 emit, 막힌 탭은 무시', async () => {
    const w = mount(Tabs, { props: base });
    const tabs = w.findAll('[role="tab"]');
    await tabs[2]!.trigger('click');
    expect(selectedIds(w)).toEqual(['t-tab-2']);
    expect(w.emitted('update:modelValue')).toEqual([['c']]);
    await tabs[1]!.trigger('click');
    expect(selectedIds(w)).toEqual(['t-tab-2']);
    expect(w.emitted('update:modelValue')).toHaveLength(1);
  });

  it('화살표·Home·End로 이동하면 포커스와 선택이 따라간다 (막힌 탭 건너뜀)', async () => {
    const w = mount(Tabs, { props: base, attachTo: document.body });
    const tabs = w.findAll('[role="tab"]');
    const press = (i: number, key: string) => tabs[i]!.trigger('keydown', { key });
    await press(0, 'ArrowRight');
    expect(selectedIds(w)).toEqual(['t-tab-2']);
    expect(document.activeElement).toBe(tabs[2]!.element);
    await press(2, 'ArrowLeft');
    expect(selectedIds(w)).toEqual(['t-tab-0']);
    expect(document.activeElement).toBe(tabs[0]!.element);
    await press(0, 'End');
    expect(selectedIds(w)).toEqual(['t-tab-3']);
    expect(document.activeElement).toBe(tabs[3]!.element);
    await press(3, 'ArrowRight');
    expect(selectedIds(w)).toEqual(['t-tab-0']);
    await press(0, 'ArrowLeft');
    expect(selectedIds(w)).toEqual(['t-tab-3']);
    await press(3, 'Home');
    expect(selectedIds(w)).toEqual(['t-tab-0']);
    expect(document.activeElement).toBe(tabs[0]!.element);
    expect(w.emitted('update:modelValue')).toEqual([['c'], ['a'], ['d'], ['a'], ['d'], ['a']]);
    w.unmount();
  });

  it('탭 이동 키는 기본 동작을 막고, 다른 키는 무시', () => {
    const w = mount(Tabs, { props: base });
    const tab = w.get('[role="tab"]').element;
    const arrow = new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true });
    tab.dispatchEvent(arrow);
    expect(arrow.defaultPrevented).toBe(true);
    const enter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    tab.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(false);
    expect(w.emitted('update:modelValue')).toEqual([['c']]);
  });

  it('제어 모드: prop이 정본, 클릭해도 prop이 바뀌기 전엔 그대로', async () => {
    const w = mount(Tabs, { props: { ...base, modelValue: 'c' } });
    expect(selectedIds(w)).toEqual(['t-tab-2']);
    await w.findAll('[role="tab"]')[3]!.trigger('click');
    expect(w.emitted('update:modelValue')).toEqual([['d']]);
    expect(selectedIds(w)).toEqual(['t-tab-2']);
    await w.setProps({ modelValue: 'd' });
    expect(selectedIds(w)).toEqual(['t-tab-3']);
    expect(w.findAll('[role="tabpanel"]')[3]!.attributes('hidden')).toBeUndefined();
  });

  it('키에 공백이 있어도 id는 위치로 만들어 연결이 끊기지 않는다', () => {
    const w = mount(Tabs, { props: { items: [{ key: 'my tab', label: 'A' }, { key: 'b', label: 'B' }], label: '탭', id: 't' } });
    expect(w.get('[role="tab"]').attributes('aria-controls')).toBe('t-panel-0');
    expect(w.get('[role="tabpanel"]').attributes('aria-labelledby')).toBe('t-tab-0');
  });

  it('items가 바뀐 뒤에도 화살표가 화면 순서대로 포커스를 옮긴다', async () => {
    const w = mount(Tabs, { props: base, attachTo: document.body });
    await w.setProps({ items: [items[3]!, items[0]!, items[2]!] });
    const tabs = w.findAll('[role="tab"]');
    (tabs[1]!.element as HTMLElement).focus();
    await tabs[1]!.trigger('keydown', { key: 'ArrowRight' });
    expect(document.activeElement).toBe(tabs[2]!.element);
    w.unmount();
  });

  it('모두 막혔으면 선택된 탭·보이는 패널이 없다', () => {
    const w = mount(Tabs, { props: { items: [{ key: 'x', label: 'X', disabled: true }], label: '탭', id: 't' } });
    expect(selectedIds(w)).toEqual([]);
    expect(w.get('[role="tabpanel"]').attributes('hidden')).toBeDefined();
  });
});

