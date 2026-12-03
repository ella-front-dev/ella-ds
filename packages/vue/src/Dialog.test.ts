import axe from 'axe-core';
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import Dialog from './Dialog.vue';

const tick = () => new Promise((resolve) => setTimeout(resolve));
const q = (selector: string) => document.body.querySelector<HTMLElement>(selector)!;
const wrappers: ReturnType<typeof mount>[] = [];
const open = (props: Record<string, unknown>, slots: Record<string, unknown> = {}) => {
  const w = mount(Dialog, { props: props as never, slots: slots as never, attachTo: document.body });
  wrappers.push(w);
  return w;
};

describe('EdsDialog', () => {
  afterEach(() => {
    wrappers.splice(0).forEach((w) => w.unmount());
    document.body.style.overflow = '';
  });

  it('닫혀 있으면 아무것도 그리지 않는다', () => {
    open({ open: false, title: '제목' }, { default: '내용' });
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it('열리면 dialog 역할·aria-modal·이름(제목)·설명을 가진다', async () => {
    open({ open: true, title: '삭제할까요?', description: '되돌릴 수 없습니다' }, { default: '본문', footer: '<button>확인</button>' });
    await tick();
    const dialog = q('[role="dialog"]');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe(q('.eds-dialog__title').id);
    expect(q('.eds-dialog__title').textContent).toBe('삭제할까요?');
    expect(dialog.getAttribute('aria-describedby')).toBe(q('.eds-dialog__description').id);
    expect(dialog.className).toBe('eds-dialog eds-dialog--md');
    expect(dialog.closest('.eds-overlay')?.parentElement).toBe(document.body);
  });

  it('Esc와 scrim 클릭으로 close를 보낸다. persistent면 무시한다', async () => {
    const w = open({ open: true, title: 't' }, { default: 'x' });
    await tick();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    q('.eds-overlay__scrim').click();
    expect(w.emitted('close')).toHaveLength(2);

    await w.setProps({ persistent: true });
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    q('.eds-overlay__scrim').click();
    expect(w.emitted('close')).toHaveLength(2);
  });

  it('열면 첫 포커스 요소로 이동하고, 닫으면 열기 전 요소로 돌아간다', async () => {
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    const w = open({ open: false, title: 't' }, { default: '<input aria-label="이름" />' });
    await w.setProps({ open: true });
    await tick();
    expect(document.activeElement).toBe(q('input'));
    await w.setProps({ open: false });
    await tick();
    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });

  it('Tab은 대화상자 안에서만 돈다', async () => {
    open({ open: true, title: 't' }, { default: '<button id="a">처음</button>', footer: '<button id="b">끝</button>' });
    await tick();
    const dialog = q('[role="dialog"]');
    q('#b').focus();
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(q('#a'));
    q('#a').focus();
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    expect(document.activeElement).toBe(q('#b'));
  });

  it('포커스할 요소가 없으면 대화상자 자체가 포커스를 받는다', async () => {
    open({ open: true, title: 't' }, { default: '텍스트만' });
    await tick();
    expect(document.activeElement).toBe(q('[role="dialog"]'));
  });

  it('열려 있는 동안 뒤 화면 스크롤을 막고, 닫으면 되돌린다', async () => {
    document.body.style.overflow = 'auto';
    const w = open({ open: true, title: 't' }, { default: 'x' });
    await tick();
    expect(document.body.style.overflow).toBe('hidden');
    await w.setProps({ open: false });
    await tick();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('겹쳐 열린 대화상자에서 Esc는 맨 위 것만 닫는다', async () => {
    const outer = open({ open: true, title: '바깥' }, { default: '바깥' });
    await tick();
    const inner = open({ open: true, title: '안쪽' }, { default: '안쪽' });
    await tick();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(inner.emitted('close')).toHaveLength(1);
    expect(outer.emitted('close')).toBeUndefined();
  });

  it('열린 채로 사라져도 열기 전 요소로 포커스를 돌려준다', async () => {
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    const w = open({ open: false, title: 't' }, { default: '<input aria-label="이름" />' });
    await w.setProps({ open: true });
    await tick();
    expect(document.activeElement).toBe(q('input'));
    w.unmount();
    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });

  it('axe 위반이 없다', async () => {
    open({ open: true, title: '제목', description: '설명' }, { default: '<label>이름 <input /></label>', footer: '<button>확인</button>' });
    await tick();
    const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false } } });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });
});
