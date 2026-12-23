import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Table } from './Table';
import type { TableColumn } from './Table';

type Row = { id: string; name: string; amount: number | null };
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

  it('래퍼는 caption 이름의 포커스 가능한 영역이고 className을 받는다', () => {
    render(<Table columns={columns} rows={rows} caption="주문" className="mine" />);
    const region = screen.getByRole('region', { name: '주문' });
    expect(region.className).toBe('eds-table-wrapper mine');
    expect(region.tabIndex).toBe(0);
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
});
