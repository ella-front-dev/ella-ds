import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Spinner from './Spinner.vue';

describe('Spinner', () => {
  it('기본: status 역할, "로딩 중" 이름, md', () => {
    const w = mount(Spinner);
    expect(w.attributes('role')).toBe('status');
    expect(w.attributes('aria-label')).toBe('로딩 중');
    expect(w.classes()).toEqual(['eds-spinner', 'eds-spinner--md']);
  });

  it('label·size·class', () => {
    const w = mount(Spinner, { props: { label: '저장 중', size: 'sm' }, attrs: { class: 'mine' } });
    expect(w.attributes('aria-label')).toBe('저장 중');
    expect(w.classes()).toEqual(expect.arrayContaining(['eds-spinner--sm', 'mine']));
  });
});
