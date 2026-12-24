import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Table } from './Table';
import type { TableColumn } from './Table';

type Row = { id: string; name: string; amount: number | null };
// jsdom은 레이아웃이 없어 scrollWidth·clientWidth가 0이다. 넘침을 흉내 내려면 값을 덮어쓴다
function mockOverflow(scrollWidth: number, clientWidth: number) {
  const s = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(scrollWidth);
  const c = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(clientWidth);
  return () => { s.mockRestore(); c.mockRestore(); };
}

const columns: TableColumn<Row>[] = [
  { key: 'name', header: '이름' },
  { key: 'amount', header: '금액', align: 'end', width: 120 },
];
const rows: Row[] = [
  { id: 'a', name: '사과', amount: 1200 },
  { id: 'b', name: '배', amount: null },
];

describe('Table', () => {
  it('시맨틱 표: caption·thead·th scope=col', () => {
    const { container } = render(<Table columns={columns} rows={rows} caption="주문" />);
    expect(screen.getByRole('table', { name: '주문' })).toBeTruthy();
    const ths = [...container.querySelectorAll('thead th')];
    expect(ths.map((th) => [th.textContent, th.getAttribute('scope')])).toEqual([
      ['이름', 'col'],
      ['금액', 'col'],
    ]);
    expect((ths[1] as HTMLElement).style.width).toBe('120px');
    expect([...container.querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent))).toEqual([
      ['사과', '1200'],
      ['배', ''],
    ]);
  });

  it('숫자 열은 오른쪽 정렬 클래스', () => {
    const { container } = render(<Table columns={columns} rows={rows} caption="주문" />);
    expect(container.querySelectorAll('tbody tr')[0]!.querySelectorAll('td')[1]!.className).toBe('eds-table__cell eds-table__cell--end');
  });

  it('넘치지 않으면 래퍼에 영역·탭 정지가 없고 className을 받는다', () => {
    const { container } = render(<Table columns={columns} rows={rows} caption="주문" className="mine" />);
    const wrap = container.firstElementChild as HTMLElement;
    expect(wrap.className).toBe('eds-table-wrapper mine');
    expect(wrap.getAttribute('role')).toBeNull();
    expect(wrap.getAttribute('tabindex')).toBeNull();
  });

  it('가로로 넘치면 래퍼는 caption 이름의 포커스 가능한 영역', () => {
    const restore = mockOverflow(800, 300);
    try {
      render(<Table columns={columns} rows={rows} caption="주문" />);
      expect(screen.getByRole('region', { name: '주문' }).tabIndex).toBe(0);
    } finally {
      restore();
    }
  });

  it('hideCaption·density', () => {
    const { container } = render(<Table columns={columns} rows={rows} caption="주문" hideCaption density="compact" />);
    expect(container.querySelector('caption')!.className).toContain('eds-table__caption--hidden');
    expect(container.querySelector('table')!.className).toBe('eds-table eds-table--compact');
  });

  it('render로 셀을 바꾼다', () => {
    const custom: TableColumn<Row>[] = [{ key: 'name', header: '이름', render: (row, index) => <strong>{`${index}:${row.id}:${row.name}`}</strong> }];
    const { container } = render(<Table columns={custom} rows={rows} caption="주문" rowKey="id" />);
    expect([...container.querySelectorAll('tbody strong')].map((s) => s.textContent)).toEqual(['0:a:사과', '1:b:배']);
  });

  it('빈 상태: 기본 문구와 emptyText', () => {
    const { container, rerender } = render(<Table columns={columns} rows={[]} caption="주문" />);
    const td = container.querySelector('tbody td')!;
    expect(td.textContent).toBe('표시할 데이터가 없습니다');
    expect(td.getAttribute('colspan')).toBe('2');
    rerender(<Table columns={columns} rows={[]} caption="주문" emptyText={<em>비었음</em>} />);
    expect(container.querySelector('tbody em')!.textContent).toBe('비었음');
  });

  describe('caption 경고', () => {
    afterEach(() => vi.restoreAllMocks());
    it('빈·공백 caption이면 개발 모드에서 경고한다', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(<Table columns={columns} rows={rows} caption="  " />);
      expect(warn).toHaveBeenCalled();
      expect(String(warn.mock.calls[0]?.[0])).toContain('caption');
    });
    it('caption이 있으면 경고하지 않는다', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(<Table columns={columns} rows={rows} caption="주문" />);
      expect(warn).not.toHaveBeenCalled();
    });
  });

  it('interface 행 타입도 받는다', () => {
    interface Item { id: string; label: string }
    const items: Item[] = [{ id: 'x', label: '항목' }];
    const cols: TableColumn<Item>[] = [{ key: 'label', header: '라벨' }];
    const { container } = render(<Table columns={cols} rows={items} caption="항목" rowKey="id" />);
    expect(container.querySelector('tbody td')!.textContent).toBe('항목');
  });
});
