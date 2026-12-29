import { describe, expect, it } from 'vitest';
import { getDisclosureA11y, getDisclosureClassName, getDisclosureHeadingTag, getDisclosurePanelId } from './disclosure';

describe('getDisclosureClassName', () => {
  it('열리면 --open이 붙는다', () => {
    expect(getDisclosureClassName()).toBe('eds-disclosure');
    expect(getDisclosureClassName({ open: true })).toBe('eds-disclosure eds-disclosure--open');
  });
});

describe('getDisclosureHeadingTag', () => {
  it('기본은 h3', () => {
    expect(getDisclosureHeadingTag()).toBe('h3');
  });
  it('2~6은 그대로 쓴다', () => {
    expect(getDisclosureHeadingTag(2)).toBe('h2');
    expect(getDisclosureHeadingTag(6)).toBe('h6');
  });
  it('범위 밖·정수가 아니면 h3', () => {
    expect(getDisclosureHeadingTag(1)).toBe('h3');
    expect(getDisclosureHeadingTag(7)).toBe('h3');
    expect(getDisclosureHeadingTag(2.5)).toBe('h3');
  });
});

describe('getDisclosureA11y', () => {
  it('버튼이 패널을 가리키고 열림 상태를 알린다', () => {
    expect(getDisclosurePanelId('faq')).toBe('faq-panel');
    expect(getDisclosureA11y({ baseId: 'faq', open: false })).toEqual({
      button: { 'aria-expanded': 'false', 'aria-controls': 'faq-panel' },
      panel: { id: 'faq-panel', hidden: true },
    });
    expect(getDisclosureA11y({ baseId: 'faq', open: true }).button['aria-expanded']).toBe('true');
    expect(getDisclosureA11y({ baseId: 'faq', open: true }).panel.hidden).toBe(false);
  });
});
