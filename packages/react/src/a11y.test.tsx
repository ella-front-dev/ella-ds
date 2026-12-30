import { fireEvent, render } from '@testing-library/react';
import axe from 'axe-core';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { Alert } from './Alert';
import { Badge } from './Badge';
import { Link } from './Link';
import { Button } from './Button';
import { Card } from './Card';
import { ColorModeToggle } from './ColorModeToggle';
import { Icon } from './Icon';
import { Input } from './Input';
import { List, ListItem } from './List';
import { Pagination } from './Pagination';
import { Select } from './Select';
import { Table } from './Table';
import { DateInput } from './DateInput';
import { Spinner } from './Spinner';
import { Textarea } from './Textarea';
import { Checkbox } from './Checkbox';
import { Skeleton } from './Skeleton';
import { App } from './App';
import { Disclosure } from './Disclosure';
import { Tabs } from './Tabs';
import { DatePicker } from './DatePicker';
import { DateRangePicker } from './DateRangePicker';

// jsdom은 레이아웃·색을 계산하지 못해 color-contrast는 끈다. 대비는 토큰 단계에서 따로 검증한다
async function violations(ui: ReactElement) {
  const { container, unmount } = render(ui);
  try {
    const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    return result.violations.map((v) => `${v.id}: ${v.help}`);
  } finally {
    unmount();
  }
}

describe('axe 위반 0', () => {
  it('Button 기본·loading·disabled·아이콘', async () => {
    expect(await violations(<Button>저장</Button>)).toEqual([]);
    expect(await violations(<Button loading>저장 중</Button>)).toEqual([]);
    expect(await violations(<Button disabled>저장</Button>)).toEqual([]);
    expect(await violations(<Button prefix={<svg aria-hidden="true" />}>확인</Button>)).toEqual([]);
  });

  it('Button iconOnly(aria-label)와 링크 기본·disabled·loading', async () => {
    expect(await violations(<Button iconOnly aria-label="닫기"><svg aria-hidden="true" /></Button>)).toEqual([]);
    expect(await violations(<Button href="/a">이동</Button>)).toEqual([]);
    expect(await violations(<Button href="/a" disabled>이동</Button>)).toEqual([]);
    expect(await violations(<Button href="/a" loading>이동 중</Button>)).toEqual([]);
  });

  it('Link 기본·외부·current·tone', async () => {
    expect(await violations(<Link href="/a">이동</Link>)).toEqual([]);
    expect(await violations(<Link href="https://example.com" external tone="accent">GitHub</Link>)).toEqual([]);
    expect(await violations(<Link href="/" current tone="muted" underline="always">홈</Link>)).toEqual([]);
  });

  it('Tabs (막힌 탭 포함)', async () => {
    const items = [
      { key: 'a', label: '첫째', content: 'A' },
      { key: 'b', label: '둘째', content: 'B', disabled: true },
      { key: 'c', label: '셋째', content: 'C' },
    ];
    expect(await violations(<Tabs items={items} label="탭" />)).toEqual([]);
    expect(await violations(<Tabs items={items} label="탭" defaultValue="c" />)).toEqual([]);
  });

  it('Disclosure 닫힘·열림', async () => {
    expect(await violations(<Disclosure title="자세히">본문</Disclosure>)).toEqual([]);
    expect(await violations(<Disclosure title="자세히" defaultOpen>본문</Disclosure>)).toEqual([]);
  });

  it('Alert 모든 variant (title 있음·없음)', async () => {
    for (const variant of ['info', 'success', 'danger'] as const) {
      expect(await violations(<Alert variant={variant}>본문</Alert>)).toEqual([]);
      expect(await violations(<Alert variant={variant} title="제목">본문</Alert>)).toEqual([]);
    }
  });

  it('Badge 모든 variant', async () => {
    for (const variant of ['neutral', 'info', 'danger'] as const) {
      expect(await violations(<Badge variant={variant}>라벨</Badge>)).toEqual([]);
    }
  });

  it('Card 기본·header·footer·shadow·divided', async () => {
    expect(await violations(<Card>내용</Card>)).toEqual([]);
    expect(await violations(<Card shadow="none" divided header="제목" footer="버튼">내용</Card>)).toEqual([]);
    expect(await violations(<Card shadow="md">내용</Card>)).toEqual([]);
  });

  it('Skeleton 모든 variant와 정지 상태', async () => {
    for (const variant of ['text', 'rect', 'circle'] as const) {
      expect(await violations(<Skeleton variant={variant} />)).toEqual([]);
    }
    expect(await violations(<Skeleton animated={false} width={100} height={20} />)).toEqual([]);
  });

  it('Icon·Spinner·Textarea·List', async () => {
    expect(await violations(<Checkbox label="동의" helperText="도움말" />)).toEqual([]);
    expect(await violations(<Checkbox label="동의" errorMessage="오류" />)).toEqual([]);
    expect(await violations(<Icon><svg /></Icon>)).toEqual([]);
    expect(await violations(<Icon label="닫기"><svg /></Icon>)).toEqual([]);
    expect(await violations(<Spinner />)).toEqual([]);
    expect(await violations(<Textarea label="메모" />)).toEqual([]);
    expect(await violations(<Textarea label="메모" hideLabel helperText="도움말" />)).toEqual([]);
    expect(await violations(<Textarea label="메모" errorMessage="오류" />)).toEqual([]);
    expect(await violations(<Textarea label="메모" counter maxLength={200} helperText="도움말" />)).toEqual([]);
    expect(
      await violations(
        <List divided aria-label="목록">
          <ListItem>하나</ListItem>
          <ListItem href="/a" active subtitle="설명">링크</ListItem>
          <ListItem href="/b" disabled>막힘</ListItem>
        </List>,
      ),
    ).toEqual([]);
  });

  it('Pagination', async () => {
    expect(await violations(<Pagination page={5} pageCount={10} />)).toEqual([]);
    expect(await violations(<Pagination page={1} pageCount={1} />)).toEqual([]);
  });

  it('Select', async () => {
    const options = [{ value: 'a', label: '가' }, { value: 'b', label: '나' }];
    expect(await violations(<Select label="정렬" options={options} />)).toEqual([]);
    expect(await violations(<Select label="정렬" options={options} placeholder="선택" helperText="도움말" />)).toEqual([]);
    expect(await violations(<Select label="정렬" options={options} errorMessage="오류" hideLabel />)).toEqual([]);
  });

  it('ColorModeToggle', async () => {
    expect(await violations(<ColorModeToggle />)).toEqual([]);
  });

  it('Input 기본·도움말·에러·disabled', async () => {
    expect(await violations(<Input label="이메일" />)).toEqual([]);
    expect(await violations(<Input label="제목" counter maxLength={100} trim />)).toEqual([]);
    expect(await violations(<Input label="이메일" helperText="회사 메일" />)).toEqual([]);
    expect(await violations(<Input label="이메일" errorMessage="형식이 올바르지 않습니다" />)).toEqual([]);
    expect(await violations(<Input label="이메일" disabled />)).toEqual([]);
    expect(await violations(<Input label="검색" hideLabel />)).toEqual([]);
  });

  it('axe가 실제로 위반을 잡는지: label 없는 input은 걸린다', async () => {
    const { container, unmount } = render(<input type="text" />);
    const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    unmount();
    expect(result.violations.length).toBeGreaterThan(0);
  });

  it('App 기본·theme', async () => {
    expect(await violations(<App><Button>저장</Button></App>)).toEqual([]);
    expect(await violations(<App theme="teal"><Button>저장</Button></App>)).toEqual([]);
  });

  it('Table 기본·숨긴 caption·빈 상태', async () => {
    const columns = [{ key: 'name', header: '이름' }, { key: 'amount', header: '금액', align: 'end' as const }];
    const rows = [{ name: '사과', amount: 1200 }];
    expect(await violations(<Table columns={columns} rows={rows} caption="주문" />)).toEqual([]);
    expect(await violations(<Table columns={columns} rows={rows} caption="주문" hideCaption density="compact" />)).toEqual([]);
    expect(await violations(<Table columns={columns} rows={[]} caption="주문" />)).toEqual([]);
  });

  it('DateInput 기본·도움말·에러·disabled', async () => {
    expect(await violations(<DateInput label="시작일" />)).toEqual([]);
    expect(await violations(<DateInput label="시작일" helperText="오늘 이후" min="2026-01-01" />)).toEqual([]);
    expect(await violations(<DateInput label="시작일" errorMessage="오류" hideLabel />)).toEqual([]);
    expect(await violations(<DateInput label="시작일" disabled />)).toEqual([]);
  });

  it('DatePicker 닫힘·열림·도움말·에러', async () => {
    expect(await violations(<DatePicker label="시작일" />)).toEqual([]);
    expect(await violations(<DatePicker label="시작일" helperText="도움말" errorMessage="오류" hideLabel disabled />)).toEqual([]);
    const { container, unmount } = render(<DatePicker label="시작일" defaultValue="2026-12-10" min="2026-12-05" />);
    try {
      fireEvent.click(container.querySelector('button')!);
      const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
      expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    } finally {
      unmount();
    }
  });

  it('DateRangePicker 닫힘(무기한·오류)·열림(시작일 고른 뒤)', async () => {
    expect(await violations(<DateRangePicker label="기간" />)).toEqual([]);
    expect(await violations(<DateRangePicker label="기간" allowIndefinite helperText="도움말" defaultValue={{ start: '2026-12-01', end: null }} />)).toEqual([]);
    expect(await violations(<DateRangePicker label="기간" errorMessage="오류" hideLabel disabled allowIndefinite />)).toEqual([]);
    const { container, unmount } = render(<DateRangePicker label="기간" defaultValue={{ start: '2026-12-10', end: '' }} min="2026-12-05" />);
    try {
      fireEvent.click(container.querySelector('.eds-date-range__toggle')!);
      fireEvent.click(container.querySelector('[data-date="2026-12-10"]')!);
      const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
      expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    } finally {
      unmount();
    }
  });
});
