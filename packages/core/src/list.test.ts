import { describe, expect, it } from 'vitest';
import { getListClassName, getListItemClassName, getListItemLinkAttrs } from './list';

describe('List 규칙', () => {
  it('List: divided 옵션', () => {
    expect(getListClassName()).toBe('eds-list');
    expect(getListClassName({ divided: true })).toBe('eds-list eds-list--divided');
  });
  it('ListItem: 상태 클래스', () => {
    expect(getListItemClassName()).toBe('eds-list-item');
    expect(getListItemClassName({ interactive: true, active: true, disabled: true })).toBe(
      'eds-list-item eds-list-item--interactive eds-list-item--active eds-list-item--disabled',
    );
  });
  it('링크 속성: active는 aria-current, 막힌 링크는 href를 뺀다', () => {
    expect(getListItemLinkAttrs({ href: '/a', active: true })).toMatchObject({ href: '/a', 'aria-current': 'true' });
    expect(getListItemLinkAttrs({ href: '/a' })['aria-current']).toBeUndefined();
    const blocked = getListItemLinkAttrs({ href: '/a', disabled: true });
    expect(blocked.href).toBeUndefined();
    expect(blocked.role).toBe('link');
    expect(blocked['aria-disabled']).toBe('true');
  });
});
