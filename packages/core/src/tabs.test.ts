import { describe, expect, it } from 'vitest';
import { getNextTabIndex, getTabA11y, getTabClassName, getTabPanelA11y, resolveSelectedTab } from './tabs';

const items = [
  { key: 'a', label: 'A' },
  { key: 'b', label: 'B', disabled: true },
  { key: 'c', label: 'C' },
  { key: 'd', label: 'D' },
];

describe('getTabClassName', () => {
  it('선택되면 --selected가 붙는다', () => {
    expect(getTabClassName()).toBe('eds-tabs__tab');
    expect(getTabClassName({ selected: true })).toBe('eds-tabs__tab eds-tabs__tab--selected');
  });
});

describe('resolveSelectedTab', () => {
  it('쓸 수 있는 값이면 그대로', () => {
    expect(resolveSelectedTab(items, 'c')).toBe('c');
  });
  it('없거나 막힌 값이면 첫 번째 쓸 수 있는 탭', () => {
    expect(resolveSelectedTab(items)).toBe('a');
    expect(resolveSelectedTab(items, 'b')).toBe('a');
    expect(resolveSelectedTab(items, 'zz')).toBe('a');
    expect(resolveSelectedTab([{ key: 'x', label: 'X', disabled: true }, { key: 'y', label: 'Y' }])).toBe('y');
  });
  it('모두 막혔으면 undefined', () => {
    expect(resolveSelectedTab([{ key: 'x', label: 'X', disabled: true }])).toBeUndefined();
    expect(resolveSelectedTab([])).toBeUndefined();
  });
});

describe('getNextTabIndex', () => {
  it('좌우 화살표는 막힌 탭을 건너뛰고 끝에서 돈다', () => {
    expect(getNextTabIndex(items, 0, 'ArrowRight')).toBe(2);
    expect(getNextTabIndex(items, 3, 'ArrowRight')).toBe(0);
    expect(getNextTabIndex(items, 2, 'ArrowLeft')).toBe(0);
    expect(getNextTabIndex(items, 0, 'ArrowLeft')).toBe(3);
  });
  it('Home·End는 처음·끝의 쓸 수 있는 탭', () => {
    expect(getNextTabIndex(items, 2, 'Home')).toBe(0);
    expect(getNextTabIndex(items, 0, 'End')).toBe(3);
    expect(getNextTabIndex([{ key: 'x', label: 'X', disabled: true }, ...items.slice(2)], 2, 'Home')).toBe(1);
  });
  it('탭 키가 아니거나 옮길 곳이 없으면 -1', () => {
    expect(getNextTabIndex(items, 0, 'Enter')).toBe(-1);
    expect(getNextTabIndex([], 0, 'ArrowRight')).toBe(-1);
    expect(getNextTabIndex([{ key: 'x', label: 'X', disabled: true }], 0, 'End')).toBe(-1);
  });
});

describe('getTabA11y·getTabPanelA11y', () => {
  it('탭과 패널이 서로를 가리키고, 선택된 탭만 tabIndex 0', () => {
    expect(getTabA11y({ baseId: 't', index: 0, selected: true })).toEqual({
      role: 'tab',
      id: 't-tab-0',
      'aria-selected': 'true',
      'aria-controls': 't-panel-0',
      tabIndex: 0,
    });
    expect(getTabA11y({ baseId: 't', index: 2, selected: false })).toMatchObject({ 'aria-selected': 'false', tabIndex: -1 });
    expect(getTabPanelA11y({ baseId: 't', index: 0, selected: false })).toEqual({
      role: 'tabpanel',
      id: 't-panel-0',
      'aria-labelledby': 't-tab-0',
      tabIndex: 0,
      hidden: true,
    });
  });
});
