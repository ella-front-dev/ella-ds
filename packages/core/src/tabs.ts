export interface TabItem {
  key: string;
  label: string;
  disabled?: boolean;
}

export const TABS_CLASS_NAMES = {
  root: 'eds-tabs',
  list: 'eds-tabs__list',
  tab: 'eds-tabs__tab',
  panel: 'eds-tabs__panel',
} as const;

export function getTabClassName({ selected = false }: { selected?: boolean } = {}): string {
  return selected ? 'eds-tabs__tab eds-tabs__tab--selected' : 'eds-tabs__tab';
}

// 선택값이 없거나 막힌 탭·없는 키를 가리키면 첫 번째 쓸 수 있는 탭을 고른다. 모두 막혔으면 undefined
export function resolveSelectedTab(items: readonly TabItem[], value?: string): string | undefined {
  const usable = items.filter((item) => !item.disabled);
  if (value !== undefined && usable.some((item) => item.key === value)) return value;
  return usable[0]?.key;
}

// 키 하나로 옮겨 갈 탭의 위치. 좌우 화살표는 끝에서 반대쪽으로 돌고, Home·End는 처음·끝. 막힌 탭은 건너뛴다.
// 탭 키가 아니거나 옮길 곳이 없으면 -1
export function getNextTabIndex(items: readonly TabItem[], current: number, key: string): number {
  const count = items.length;
  if (count === 0) return -1;
  const scan = (start: number, step: 1 | -1) => {
    for (let n = 0, i = start; n < count; n++, i = (i + step + count) % count) {
      if (!items[i]?.disabled) return i;
    }
    return -1;
  };
  switch (key) {
    case 'ArrowRight':
      return scan((current + 1) % count, 1);
    case 'ArrowLeft':
      return scan((current - 1 + count) % count, -1);
    case 'Home':
      return scan(0, 1);
    case 'End':
      return scan(count - 1, -1);
    default:
      return -1;
  }
}

// id는 키가 아니라 위치로 만든다 (키에 공백이 있으면 aria-controls·aria-labelledby가 공백으로 나뉘어 연결이 끊긴다)
export function getTabIds(baseId: string, index: number) {
  return { tabId: `${baseId}-tab-${index}`, panelId: `${baseId}-panel-${index}` };
}

// 선택된 탭만 Tab 키로 들어간다(tabIndex 0). 나머지 탭은 화살표로 옮겨 간다
export function getTabA11y({ baseId, index, selected }: { baseId: string; index: number; selected: boolean }) {
  const { tabId, panelId } = getTabIds(baseId, index);
  return {
    role: 'tab' as const,
    id: tabId,
    'aria-selected': selected ? ('true' as const) : ('false' as const),
    'aria-controls': panelId,
    tabIndex: selected ? 0 : -1,
  };
}

// 패널 안에 포커스할 요소가 없어도 Tab 키로 패널에 들어갈 수 있게 tabIndex 0
export function getTabPanelA11y({ baseId, index, selected }: { baseId: string; index: number; selected: boolean }) {
  const { tabId, panelId } = getTabIds(baseId, index);
  return { role: 'tabpanel' as const, id: panelId, 'aria-labelledby': tabId, tabIndex: 0, hidden: !selected };
}
