import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Pagination from './Pagination.vue';

const labels = (w: ReturnType<typeof mount>) => w.findAll('button').map((b) => b.attributes('aria-label'));

describe('EdsPagination', () => {
  it('nav 이름, 현재 쪽 aria-current, 이전·다음 버튼', () => {
    const w = mount(Pagination, { props: { page: 5, pageCount: 10 } });
    expect(w.get('nav').attributes('aria-label')).toBe('페이지 이동');
    expect(labels(w)).toEqual(['이전 페이지', '1 페이지', '4 페이지', '5 페이지', '6 페이지', '10 페이지', '다음 페이지']);
    expect(w.get('[aria-label="5 페이지"]').attributes('aria-current')).toBe('page');
    expect(w.get('[aria-label="4 페이지"]').attributes('aria-current')).toBeUndefined();
  });

  it('쪽을 누르면 update:page, 이전·다음은 한 쪽씩', async () => {
    const w = mount(Pagination, { props: { page: 5, pageCount: 10 } });
    await w.get('[aria-label="10 페이지"]').trigger('click');
    await w.get('[aria-label="이전 페이지"]').trigger('click');
    await w.get('[aria-label="다음 페이지"]').trigger('click');
    expect(w.emitted('update:page')?.map((e) => e[0])).toEqual([10, 4, 6]);
  });

  it('처음·끝에서는 이전·다음이 막힌다', async () => {
    const w = mount(Pagination, { props: { page: 1, pageCount: 3 } });
    expect(w.get('[aria-label="이전 페이지"]').attributes('disabled')).toBeDefined();
    await w.setProps({ page: 3 });
    expect(w.get('[aria-label="다음 페이지"]').attributes('disabled')).toBeDefined();
  });

  it('줄임표는 스크린리더에서 숨긴다', () => {
    const w = mount(Pagination, { props: { page: 5, pageCount: 10 } });
    const ellipses = w.findAll('.eds-pagination__ellipsis');
    expect(ellipses).toHaveLength(2);
    ellipses.forEach((el) => expect(el.attributes('aria-hidden')).toBe('true'));
  });

  it('쪽이 없으면 아무것도 그리지 않고, 범위 밖 page는 맞춘다', async () => {
    const w = mount(Pagination, { props: { page: 1, pageCount: 0 } });
    expect(w.find('nav').exists()).toBe(false);
    await w.setProps({ page: 99, pageCount: 3 });
    expect(w.get('[aria-label="3 페이지"]').attributes('aria-current')).toBe('page');
  });

  it('이름·라벨을 바꿀 수 있다', () => {
    const w = mount(Pagination, { props: { page: 2, pageCount: 3, label: '목록', prevLabel: 'Prev', nextLabel: 'Next', pageLabel: (p: number) => `Page ${p}` } });
    expect(w.get('nav').attributes('aria-label')).toBe('목록');
    expect(labels(w)).toEqual(['Prev', 'Page 1', 'Page 2', 'Page 3', 'Next']);
  });
});
