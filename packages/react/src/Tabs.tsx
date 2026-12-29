import { useId, useRef, useState } from 'react';
import type { ComponentPropsWithRef, KeyboardEvent, ReactNode } from 'react';
import { TABS_CLASS_NAMES, getNextTabIndex, getTabA11y, getTabClassName, getTabPanelA11y, resolveSelectedTab } from '@ella-ds/core';
import type { TabItem } from './types';

export interface TabsItem extends TabItem {
  content: ReactNode;
}

export interface TabsProps extends Omit<ComponentPropsWithRef<'div'>, 'id' | 'children' | 'defaultValue'> {
  items: TabsItem[];
  // tablist의 aria-label
  label: string;
  // 주면 제어 모드: 선택은 prop을 따르고 바뀔 때는 onValueChange로만 알린다
  value?: string;
  onValueChange?: (key: string) => void;
  defaultValue?: string;
  // 탭 id는 `${id}-tab-${위치}`, 패널 id는 `${id}-panel-${위치}`. 없으면 useId로 만든다
  id?: string;
}

export function Tabs({ items, label, value, onValueChange, defaultValue, id, className, ...rest }: TabsProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const [innerValue, setInnerValue] = useState(defaultValue);
  const controlled = value !== undefined;
  const selected = resolveSelectedTab(items, controlled ? value : innerValue);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const classes = [TABS_CLASS_NAMES.root, className].filter(Boolean).join(' ');

  const select = (key: string) => {
    if (!controlled) setInnerValue(key);
    onValueChange?.(key);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = getNextTabIndex(items, index, event.key);
    if (next === -1 || next === index) return;
    event.preventDefault();
    select(items[next]!.key);
    tabRefs.current[next]?.focus();
  };

  return (
    <div {...rest} className={classes}>
      <div className={TABS_CLASS_NAMES.list} role="tablist" aria-label={label}>
        {items.map((item, index) => {
          const isSelected = item.key === selected;
          return (
            <button
              key={item.key}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              className={getTabClassName({ selected: isSelected })}
              {...getTabA11y({ baseId, index, selected: isSelected })}
              disabled={item.disabled || undefined}
              onClick={() => {
                if (!item.disabled) select(item.key);
              }}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item, index) => (
        <div key={item.key} className={TABS_CLASS_NAMES.panel} {...getTabPanelA11y({ baseId, index, selected: item.key === selected })}>
          {item.content}
        </div>
      ))}
    </div>
  );
}
