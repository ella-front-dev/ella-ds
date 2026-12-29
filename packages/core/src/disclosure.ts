export type DisclosureHeadingLevel = 2 | 3 | 4 | 5 | 6;

export const DISCLOSURE_CLASS_NAMES = {
  heading: 'eds-disclosure__heading',
  button: 'eds-disclosure__button',
  title: 'eds-disclosure__title',
  icon: 'eds-disclosure__icon',
  panel: 'eds-disclosure__panel',
} as const;

export function getDisclosureClassName({ open = false }: { open?: boolean } = {}): string {
  return open ? 'eds-disclosure eds-disclosure--open' : 'eds-disclosure';
}

// 제목 단계는 2~6만 쓴다 (h1은 페이지 제목 몫). 범위 밖·정수가 아닌 값은 기본값 3
export function getDisclosureHeadingTag(level?: number): `h${DisclosureHeadingLevel}` {
  const valid = typeof level === 'number' && Number.isInteger(level) && level >= 2 && level <= 6;
  return `h${(valid ? level : 3) as DisclosureHeadingLevel}`;
}

export function getDisclosurePanelId(baseId: string): string {
  return `${baseId}-panel`;
}

// 버튼은 열림 상태와 패널을 알리고, 접힌 패널은 hidden으로 화면·스크린리더 모두에서 숨긴다
export function getDisclosureA11y({ baseId, open }: { baseId: string; open: boolean }) {
  const panelId = getDisclosurePanelId(baseId);
  return {
    button: { 'aria-expanded': open ? ('true' as const) : ('false' as const), 'aria-controls': panelId },
    panel: { id: panelId, hidden: !open },
  };
}
