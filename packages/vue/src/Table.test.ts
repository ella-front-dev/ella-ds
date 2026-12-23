import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import Table from './Table.vue';

const columns = [
  { key: 'name', header: '이름' },
  { key: 'amount', header: '금액', align: 'end' as const, width: 120 },
];
const rows = [
  { id: 'a', name: '사과', amount: 1200 },
  { id: 'b', name: '배', amount: null },
];

describe('EdsTable', () => {
  it('시맨틱 표: caption·thead·th scope=col', () => {
    const w = mount(Table, { props: { columns, rows, caption: '주문' } });
    expect(w.get('caption').text()).toBe('주문');
    const ths = w.findAll('thead th');
    expect(ths.map((th) => [th.text(), th.attributes('scope')])).toEqual([
      ['이름', 'col'],
      ['금액', 'col'],
    ]);
    expect(ths[1]!.attributes('style')).toContain('width: 120px');
    expect(w.findAll('tbody tr').map((tr) => tr.findAll('td').map((td) => td.text()))).toEqual([
      ['사과', '1200'],
      ['배', ''],
    ]);
  });

  it('숫자 열은 오른쪽 정렬 클래스', () => {
    const w = mount(Table, { props: { columns, rows, caption: '주문' } });
    expect(w.findAll('tbody tr')[0]!.findAll('td')[1]!.classes()).toEqual(['eds-table__cell', 'eds-table__cell--end']);
    expect(w.findAll('thead th')[1]!.classes()).toContain('eds-table__cell--end');
  });

  it('래퍼는 caption 이름의 포커스 가능한 영역이고 class를 받는다', () => {
    const w = mount(Table, { props: { columns, rows, caption: '주문' }, attrs: { class: 'mine' } });
    const wrap = w.get('div');
    expect(wrap.classes()).toEqual(['eds-table-wrapper', 'mine']);
    expect(wrap.attributes()).toMatchObject({ role: 'region', 'aria-label': '주문', tabindex: '0' });
  });

  it('hideCaption·density', () => {
    const w = mount(Table, { props: { columns, rows, caption: '주문', hideCaption: true, density: 'compact' } });
    expect(w.get('caption').classes()).toContain('eds-table__caption--hidden');
    expect(w.get('table').classes()).toEqual(['eds-table', 'eds-table--compact']);
  });

  it('cell-<key> 슬롯으로 셀을 바꾼다', () => {
    const w = mount(Table, {
      props: { columns, rows, caption: '주문', rowKey: 'id' },
      slots: { 'cell-name': (p: { row: Record<string, unknown>; value: unknown; index: number }) => h('strong', `${p.index}:${String(p.row.id)}:${String(p.value)}`) },
    });
    expect(w.findAll('tbody strong').map((s) => s.text())).toEqual(['0:a:사과', '1:b:배']);
  });

  it('빈 상태: emptyText와 empty 슬롯', () => {
    const w = mount(Table, { props: { columns, rows: [], caption: '주문' } });
    const td = w.get('tbody td');
    expect(td.text()).toBe('표시할 데이터가 없습니다');
    expect(td.attributes('colspan')).toBe('2');
    const w2 = mount(Table, { props: { columns, rows: [], caption: '주문', emptyText: '없음' } });
    expect(w2.get('tbody td').text()).toBe('없음');
    const w3 = mount(Table, { props: { columns, rows: [], caption: '주문' }, slots: { empty: () => h('em', '비었음') } });
    expect(w3.get('tbody em').text()).toBe('비었음');
  });
});
