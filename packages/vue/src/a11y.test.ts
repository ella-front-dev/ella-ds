import axe from 'axe-core';
import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import Alert from './Alert.vue';
import Badge from './Badge.vue';
import Link from './Link.vue';
import Button from './Button.vue';
import Card from './Card.vue';
import ColorModeToggle from './ColorModeToggle.vue';
import Icon from './Icon.vue';
import Input from './Input.vue';
import List from './List.vue';
import ListItem from './ListItem.vue';
import Pagination from './Pagination.vue';
import Select from './Select.vue';
import Table from './Table.vue';
import DateInput from './DateInput.vue';
import Spinner from './Spinner.vue';
import Textarea from './Textarea.vue';
import Checkbox from './Checkbox.vue';
import Skeleton from './Skeleton.vue';
import App from './App.vue';
import Disclosure from './Disclosure.vue';
import Tabs from './Tabs.vue';
import DatePicker from './DatePicker.vue';
import DateRangePicker from './DateRangePicker.vue';
import { nextTick } from 'vue';

// jsdom은 레이아웃·색을 계산하지 못해 color-contrast는 끈다. 대비는 토큰 단계에서 따로 검증한다
async function violations(component: object, options: object) {
  const w = mount(component, { ...options, attachTo: document.body });
  try {
    const result = await axe.run(w.element as HTMLElement, { rules: { 'color-contrast': { enabled: false } } });
    return result.violations.map((v) => `${v.id}: ${v.help}`);
  } finally {
    w.unmount();
  }
}

describe('axe 위반 0', () => {
  it('Button 기본·loading·disabled·아이콘 슬롯', async () => {
    expect(await violations(Button, { slots: { default: '저장' } })).toEqual([]);
    expect(await violations(Button, { props: { loading: true }, slots: { default: '저장 중' } })).toEqual([]);
    expect(await violations(Button, { props: { disabled: true }, slots: { default: '저장' } })).toEqual([]);
    expect(await violations(Button, { slots: { default: '확인', prefix: '<svg aria-hidden="true"></svg>' } })).toEqual([]);
  });

  it('Button iconOnly(aria-label)와 링크 기본·disabled·loading', async () => {
    expect(await violations(Button, { props: { iconOnly: true }, attrs: { 'aria-label': '닫기' }, slots: { default: '<svg aria-hidden="true"></svg>' } })).toEqual([]);
    expect(await violations(Button, { props: { href: '/a' }, slots: { default: '이동' } })).toEqual([]);
    expect(await violations(Button, { props: { href: '/a', disabled: true }, slots: { default: '이동' } })).toEqual([]);
    expect(await violations(Button, { props: { href: '/a', loading: true }, slots: { default: '이동 중' } })).toEqual([]);
  });

  it('Link 기본·외부·current·tone', async () => {
    expect(await violations(Link, { props: { href: '/a' }, slots: { default: '이동' } })).toEqual([]);
    expect(await violations(Link, { props: { href: 'https://example.com', external: true, tone: 'accent' }, slots: { default: 'GitHub' } })).toEqual([]);
    expect(await violations(Link, { props: { href: '/', current: true, tone: 'muted', underline: 'always' }, slots: { default: '홈' } })).toEqual([]);
  });

  it('Badge 모든 variant', async () => {
    for (const variant of ['neutral', 'info', 'danger']) {
      expect(await violations(Badge, { props: { variant }, slots: { default: '라벨' } })).toEqual([]);
    }
  });

  it('Alert 모든 variant (title 있음·없음)', async () => {
    for (const variant of ['info', 'success', 'danger']) {
      expect(await violations(Alert, { props: { variant }, slots: { default: '내용' } })).toEqual([]);
      expect(await violations(Alert, { props: { variant, title: '제목' }, slots: { default: '내용' } })).toEqual([]);
    }
  });

  it('Disclosure 열림·닫힘', async () => {
    expect(await violations(Disclosure, { props: { title: '제목' }, slots: { default: '내용' } })).toEqual([]);
    expect(await violations(Disclosure, { props: { title: '제목', defaultOpen: true, headingLevel: 2 }, slots: { default: '내용' } })).toEqual([]);
  });

  it('Tabs 기본·막힌 탭·defaultValue', async () => {
    const items = [{ key: 'a', label: '첫째' }, { key: 'b', label: '둘째', disabled: true }, { key: 'c', label: '셋째' }];
    const slots = { a: '내용A', b: '내용B', c: '내용C' };
    expect(await violations(Tabs, { props: { items, label: '설정' }, slots })).toEqual([]);
    expect(await violations(Tabs, { props: { items, label: '설정', defaultValue: 'c' }, slots })).toEqual([]);
  });

  it('Card 기본·header·footer·shadow·divided', async () => {
    expect(await violations(Card, { slots: { default: '내용' } })).toEqual([]);
    expect(await violations(Card, { props: { shadow: 'none', divided: true }, slots: { default: '내용', header: '제목', footer: '버튼' } })).toEqual([]);
    expect(await violations(Card, { props: { shadow: 'md' }, slots: { default: '내용' } })).toEqual([]);
  });

  it('Skeleton 모든 variant와 정지 상태', async () => {
    for (const variant of ['text', 'rect', 'circle']) {
      expect(await violations(Skeleton, { props: { variant } })).toEqual([]);
    }
    expect(await violations(Skeleton, { props: { animated: false, width: 100, height: 20 } })).toEqual([]);
  });

  it('Icon·Spinner·Textarea·List', async () => {
    expect(await violations(Checkbox, { props: { label: '동의', helperText: '도움말' } })).toEqual([]);
    expect(await violations(Checkbox, { props: { label: '동의', errorMessage: '오류' } })).toEqual([]);
    expect(await violations(Icon, { slots: { default: '<svg />' } })).toEqual([]);
    expect(await violations(Icon, { props: { label: '닫기' }, slots: { default: '<svg />' } })).toEqual([]);
    expect(await violations(Spinner, {})).toEqual([]);
    expect(await violations(Textarea, { props: { label: '메모' } })).toEqual([]);
    expect(await violations(Textarea, { props: { label: '메모', hideLabel: true, helperText: '도움말' } })).toEqual([]);
    expect(await violations(Textarea, { props: { label: '메모', errorMessage: '오류' } })).toEqual([]);
    expect(await violations(Textarea, { props: { label: '메모', counter: true, maxLength: 200, helperText: '도움말' } })).toEqual([]);
    expect(
      await violations(List, {
        attrs: { 'aria-label': '목록' },
        props: { divided: true },
        slots: {
          default: () => [
            h(ListItem, null, () => '하나'),
            h(ListItem, { href: '/a', active: true, subtitle: '설명' }, () => '링크'),
            h(ListItem, { href: '/b', disabled: true }, () => '막힘'),
          ],
        },
      }),
    ).toEqual([]);
  });

  it('Pagination', async () => {
    expect(await violations(Pagination, { props: { page: 5, pageCount: 10 } })).toEqual([]);
    expect(await violations(Pagination, { props: { page: 1, pageCount: 1 } })).toEqual([]);
  });

  it('Select', async () => {
    const options = [{ value: 'a', label: '가' }, { value: 'b', label: '나' }];
    expect(await violations(Select, { props: { label: '정렬', options } })).toEqual([]);
    expect(await violations(Select, { props: { label: '정렬', options, placeholder: '선택', helperText: '도움말' } })).toEqual([]);
    expect(await violations(Select, { props: { label: '정렬', options, errorMessage: '오류', hideLabel: true } })).toEqual([]);
  });

  it('ColorModeToggle', async () => {
    expect(await violations(ColorModeToggle, {})).toEqual([]);
  });

  it('Input 기본·도움말·에러·disabled', async () => {
    expect(await violations(Input, { props: { label: '검색', hideLabel: true } })).toEqual([]);
    expect(await violations(Input, { props: { label: '제목', counter: true, maxLength: 100, trim: true } })).toEqual([]);
    expect(await violations(Input, { props: { label: '이메일' } })).toEqual([]);
    expect(await violations(Input, { props: { label: '이메일', helperText: '회사 메일' } })).toEqual([]);
    expect(await violations(Input, { props: { label: '이메일', errorMessage: '형식이 올바르지 않습니다' } })).toEqual([]);
    expect(await violations(Input, { props: { label: '이메일' }, attrs: { disabled: true } })).toEqual([]);
  });

  it('axe가 실제로 위반을 잡는지: label 없는 input은 걸린다', async () => {
    const el = document.createElement('div');
    el.innerHTML = '<input type="text">';
    document.body.append(el);
    const result = await axe.run(el, { rules: { 'color-contrast': { enabled: false } } });
    el.remove();
    expect(result.violations.length).toBeGreaterThan(0);
  });

  it('App 기본·theme', async () => {
    expect(await violations(App, { slots: { default: () => h(Button, null, () => '저장') } })).toEqual([]);
    expect(await violations(App, { props: { theme: 'teal' }, slots: { default: () => h(Button, null, () => '저장') } })).toEqual([]);
  });

  it('Table 기본·숨긴 caption·빈 상태', async () => {
    const columns = [{ key: 'name', header: '이름' }, { key: 'amount', header: '금액', align: 'end' }];
    const rows = [{ name: '사과', amount: 1200 }];
    expect(await violations(Table, { props: { columns, rows, caption: '주문' } })).toEqual([]);
    expect(await violations(Table, { props: { columns, rows, caption: '주문', hideCaption: true, density: 'compact' } })).toEqual([]);
    expect(await violations(Table, { props: { columns, rows: [], caption: '주문' } })).toEqual([]);
  });

  it('DateInput 기본·도움말·에러·disabled', async () => {
    expect(await violations(DateInput, { props: { label: '시작일' } })).toEqual([]);
    expect(await violations(DateInput, { props: { label: '시작일', helperText: '오늘 이후', min: '2026-01-01' } })).toEqual([]);
    expect(await violations(DateInput, { props: { label: '시작일', errorMessage: '오류', hideLabel: true } })).toEqual([]);
    expect(await violations(DateInput, { props: { label: '시작일' }, attrs: { disabled: true } })).toEqual([]);
  });

  it('DatePicker 닫힌 상태·열린 상태', async () => {
    expect(await violations(DatePicker, { props: { label: '시작일', helperText: '오늘 이후' } })).toEqual([]);
    expect(await violations(DatePicker, { props: { label: '시작일', errorMessage: '오류', disabled: true } })).toEqual([]);
    const w = mount(DatePicker, { props: { label: '시작일', modelValue: '2026-12-10', min: '2026-12-05' }, attachTo: document.body });
    try {
      await w.get('.eds-date-picker__toggle').trigger('click');
      await nextTick();
      expect(w.find('[role="dialog"]').exists()).toBe(true);
      const result = await axe.run(w.element as HTMLElement, { rules: { 'color-contrast': { enabled: false } } });
      expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    } finally {
      w.unmount();
    }
  });

  it('DateRangePicker 닫힌 상태(무기한·오류)·열린 상태(시작일 고른 뒤)', async () => {
    expect(await violations(DateRangePicker, { props: { label: '기간', helperText: '도움말', allowIndefinite: true } })).toEqual([]);
    expect(await violations(DateRangePicker, { props: { label: '기간', errorMessage: '오류', allowIndefinite: true, modelValue: { start: '2026-12-10', end: null } } })).toEqual([]);
    expect(await violations(DateRangePicker, { props: { label: '기간', hideLabel: true, disabled: true } })).toEqual([]);
    const w = mount(DateRangePicker, { props: { label: '기간', modelValue: { start: '', end: '' }, min: '2026-12-05' }, attachTo: document.body });
    try {
      await w.get('.eds-date-range__toggle').trigger('click');
      await nextTick();
      await w.get('[data-date="2026-12-12"]').trigger('click');
      expect(w.find('[role="dialog"]').exists()).toBe(true);
      const result = await axe.run(w.element as HTMLElement, { rules: { 'color-contrast': { enabled: false } } });
      expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    } finally {
      w.unmount();
    }
  });
});
