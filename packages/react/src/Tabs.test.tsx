import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Tabs } from './Tabs';
import type { TabsItem } from './Tabs';

const items: TabsItem[] = [
  { key: 'a', label: '첫째', content: 'A 내용' },
  { key: 'b', label: '둘째', content: 'B 내용', disabled: true },
  { key: 'c', label: '셋째', content: 'C 내용' },
  { key: 'd', label: '넷째', content: 'D 내용' },
];
const tab = (name: string) => screen.getByRole('tab', { name });
const selectedKey = (container: HTMLElement) =>
  [...container.querySelectorAll('[role="tab"]')].find((el) => el.getAttribute('aria-selected') === 'true')?.textContent;
const panels = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>('.eds-tabs__panel')];

describe('Tabs', () => {
  it('기본은 첫 쓸 수 있는 탭이 선택되고 마크업 구조가 맞다', () => {
    const { container } = render(<Tabs items={items} label="탭 목록" />);
    const root = container.firstElementChild!;
    expect(root.className).toBe('eds-tabs');
    const list = screen.getByRole('tablist');
    expect(list.className).toBe('eds-tabs__list');
    expect(list.getAttribute('aria-label')).toBe('탭 목록');
    expect(tab('첫째').getAttribute('type')).toBe('button');
    expect(tab('첫째').className).toBe('eds-tabs__tab eds-tabs__tab--selected');
    expect(tab('셋째').className).toBe('eds-tabs__tab');
    expect(selectedKey(container)).toBe('첫째');
  });

  it('defaultValue로 처음 선택을 정한다', () => {
    const { container } = render(<Tabs items={items} label="탭" defaultValue="c" />);
    expect(selectedKey(container)).toBe('셋째');
  });

  it('클릭하면 선택되고 onValueChange를 부른다', () => {
    const onValueChange = vi.fn();
    const { container } = render(<Tabs items={items} label="탭" onValueChange={onValueChange} />);
    fireEvent.click(tab('넷째'));
    expect(selectedKey(container)).toBe('넷째');
    expect(onValueChange).toHaveBeenCalledWith('d');
  });

  it('막힌 탭은 disabled이고 클릭해도 무시된다', () => {
    const onValueChange = vi.fn();
    const { container } = render(<Tabs items={items} label="탭" onValueChange={onValueChange} />);
    expect((tab('둘째') as HTMLButtonElement).disabled).toBe(true);
    expect(tab('첫째').hasAttribute('disabled')).toBe(false);
    fireEvent.click(tab('둘째'));
    expect(selectedKey(container)).toBe('첫째');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('화살표·Home·End로 옮기며 선택·포커스하고 막힌 탭은 건너뛴다', () => {
    const onValueChange = vi.fn();
    const { container } = render(<Tabs items={items} label="탭" onValueChange={onValueChange} />);
    tab('첫째').focus();
    fireEvent.keyDown(tab('첫째'), { key: 'ArrowRight' });
    expect(selectedKey(container)).toBe('셋째');
    expect(document.activeElement).toBe(tab('셋째'));
    expect(onValueChange).toHaveBeenLastCalledWith('c');
    fireEvent.keyDown(tab('셋째'), { key: 'End' });
    expect(document.activeElement).toBe(tab('넷째'));
    fireEvent.keyDown(tab('넷째'), { key: 'ArrowRight' });
    expect(selectedKey(container)).toBe('첫째');
    fireEvent.keyDown(tab('첫째'), { key: 'ArrowLeft' });
    expect(selectedKey(container)).toBe('넷째');
    fireEvent.keyDown(tab('넷째'), { key: 'Home' });
    expect(selectedKey(container)).toBe('첫째');
    expect(document.activeElement).toBe(tab('첫째'));
  });

  it('탭 키가 아니면 기본 동작을 막지 않고, 옮기면 막는다', () => {
    render(<Tabs items={items} label="탭" />);
    expect(fireEvent.keyDown(tab('첫째'), { key: 'a' })).toBe(true);
    expect(fireEvent.keyDown(tab('첫째'), { key: 'ArrowRight' })).toBe(false);
  });

  it('제어 모드는 value를 따르고 rerender를 반영한다', () => {
    const onValueChange = vi.fn();
    const { container, rerender } = render(<Tabs items={items} label="탭" value="c" onValueChange={onValueChange} />);
    expect(selectedKey(container)).toBe('셋째');
    fireEvent.click(tab('넷째'));
    expect(selectedKey(container)).toBe('셋째');
    expect(onValueChange).toHaveBeenCalledWith('d');
    fireEvent.keyDown(tab('셋째'), { key: 'ArrowLeft' });
    expect(selectedKey(container)).toBe('셋째');
    expect(onValueChange).toHaveBeenLastCalledWith('a');
    rerender(<Tabs items={items} label="탭" value="d" onValueChange={onValueChange} />);
    expect(selectedKey(container)).toBe('넷째');
  });

  it('선택된 탭만 tabindex 0이다', () => {
    render(<Tabs items={items} label="탭" defaultValue="c" />);
    expect(tab('셋째').tabIndex).toBe(0);
    expect(tab('첫째').tabIndex).toBe(-1);
    expect(tab('넷째').tabIndex).toBe(-1);
  });

  it('패널은 모두 렌더되고 선택된 것만 보이며 aria가 연결된다', () => {
    const { container } = render(<Tabs items={items} label="탭" id="t" />);
    const all = panels(container);
    expect(all).toHaveLength(4);
    expect(all.map((p) => p.hidden)).toEqual([false, true, true, true]);
    expect(all.map((p) => p.textContent)).toEqual(['A 내용', 'B 내용', 'C 내용', 'D 내용']);
    expect(all[0]!.getAttribute('role')).toBe('tabpanel');
    expect(all[0]!.id).toBe('t-panel-0');
    expect(all[0]!.getAttribute('aria-labelledby')).toBe('t-tab-0');
    expect(all[0]!.tabIndex).toBe(0);
    expect(tab('첫째').id).toBe('t-tab-0');
    expect(tab('첫째').getAttribute('aria-controls')).toBe('t-panel-0');
  });

  it('id가 없으면 자동 id로 탭과 패널을 잇는다', () => {
    const { container } = render(<Tabs items={items} label="탭" />);
    const panel = panels(container)[0]!;
    expect(panel.id).toBeTruthy();
    expect(tab('첫째').getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.getAttribute('aria-labelledby')).toBe(tab('첫째').id);
  });

  it('className은 바깥 div에 붙고 나머지 속성도 전달된다', () => {
    const { container } = render(<Tabs items={items} label="탭" className="extra" data-x="1" />);
    const root = container.firstElementChild!;
    expect(root.className).toBe('eds-tabs extra');
    expect(root.getAttribute('data-x')).toBe('1');
  });

  it('키에 공백이 있어도 id는 위치로 만들어 연결이 끊기지 않는다', () => {
    render(<Tabs id="t" label="탭" items={[{ key: 'my tab', label: 'A', content: 'a' }, { key: 'b', label: 'B', content: 'b' }]} />);
    expect(tab('A').getAttribute('aria-controls')).toBe('t-panel-0');
    expect(tab('A').id).toBe('t-tab-0');
  });

  it('items가 바뀐 뒤에도 화살표가 화면 순서대로 포커스를 옮긴다', () => {
    const { rerender } = render(<Tabs items={items} label="탭" />);
    rerender(<Tabs items={[items[3]!, items[0]!, items[2]!]} label="탭" />);
    tab('첫째').focus();
    fireEvent.keyDown(tab('첫째'), { key: 'ArrowRight' });
    expect(document.activeElement).toBe(tab('셋째'));
  });

  it('모두 막혔으면 선택된 탭·보이는 패널이 없다', () => {
    const { container } = render(<Tabs label="탭" items={[{ key: 'x', label: 'X', content: 'x', disabled: true }]} />);
    expect(selectedKey(container)).toBeUndefined();
    expect(panels(container)[0]!.hidden).toBe(true);
  });
});

