// ADR-0001: Vue와 React 래퍼가 같은 입력에서 같은 HTML(태그·클래스·속성·텍스트 구조)을 내는지 비교한다.
// 래퍼가 두 벌이라 규칙이 어긋나기 쉬운 곳을 테스트로 묶어 둔다.
import { EdsAlert, EdsApp, EdsBadge, EdsLink, EdsButton, EdsCard, EdsCheckbox, EdsColorModeToggle, EdsIcon, EdsInput, EdsList, EdsListItem, EdsPagination, EdsSelect, EdsSkeleton, EdsSpinner, EdsTextarea, EdsTable, EdsDateInput, EdsDisclosure, EdsTabs, EdsDatePicker, EdsDateRangePicker } from '@ella-ds/vue';
import type { Component } from 'vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from './App';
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
import { Disclosure } from './Disclosure';
import { Tabs } from './Tabs';
import { DatePicker } from './DatePicker';
import { DateRangePicker } from './DateRangePicker';
import { Spinner } from './Spinner';
import { Textarea } from './Textarea';
import { Checkbox } from './Checkbox';
import { Skeleton } from './Skeleton';

// style은 표기만 다르다 (Vue SSR은 값 끝에 ;를 붙이고, 값이 없으면 style=""를 내보낸다). 선언만 뽑아 비교한다
const styleOf = (value: string) =>
  value
    .split(';')
    .map((decl) => decl.replace(/\s*:\s*/, ':').trim())
    .filter(Boolean)
    .join(';');

// 비교용 정규화: 주석 제거, 공백 정리, 속성 정렬, id 계열 값은 등장 순서 번호로 치환(생성 방식이 달라 값이 다르다),
// 빈 value 속성만 뺀다 (Vue는 modelValue 기본값 ''를 항상 내보내고 React는 값을 안 줄 때 내보내지 않는다). 값이 있으면 비교한다
function normalize(html: string): string {
  const root = document.createElement('div');
  root.innerHTML = html;
  const ids = new Map<string, string>();
  const idOf = (value: string) => {
    if (!ids.has(value)) ids.set(value, `#${ids.size + 1}`);
    return ids.get(value)!;
  };
  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? '').trim();
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as Element;
    const attrs = [...el.attributes]
      .filter(
        (attr) => !(attr.name === 'value' && attr.value === '') && !(attr.name === 'style' && attr.value.trim() === ''),
      )
      .map((attr) => {
        const isId = attr.name === 'id' || attr.name === 'for' || attr.name === 'aria-describedby' || attr.name === 'aria-controls' || attr.name === 'aria-labelledby';
        const value =
          attr.name === 'class'
            ? attr.value.split(/\s+/).filter(Boolean).sort().join(' ')
            : attr.name === 'style'
              ? styleOf(attr.value)
              : attr.value;
        return `${attr.name}="${isId ? idOf(value) : value}"`;
      })
      .sort();
    const children = [...el.childNodes].map(walk).filter(Boolean).join('');
    return `<${el.tagName.toLowerCase()} ${attrs.join(' ')}>${children}</${el.tagName.toLowerCase()}>`;
  };
  return [...root.childNodes].map(walk).filter(Boolean).join('');
}

async function vueHtml(component: Component, props: Record<string, unknown>, text?: string, named: Record<string, string> = {}) {
  const slots = Object.fromEntries(Object.entries(named).map(([name, value]) => [name, () => value]));
  if (text) slots.default = () => text;
  const app = createSSRApp({ render: () => h(component, props, Object.keys(slots).length ? slots : undefined) });
  return normalize(await renderToString(app));
}

const reactHtml = (element: ReactElement) => normalize(renderToStaticMarkup(element));

describe('Vue·React 출력 동일성', () => {
  it('ColorModeToggle 첫 렌더 (서버·저장값 없음: 라이트, 안 눌림)', async () => {
    expect(reactHtml(<ColorModeToggle />)).toBe(await vueHtml(EdsColorModeToggle, {}));
    expect(reactHtml(<ColorModeToggle label="테마" />)).toBe(await vueHtml(EdsColorModeToggle, { label: '테마' }));
  });

  it('Icon 장식·label·size', async () => {
    expect(reactHtml(<Icon>가</Icon>)).toBe(await vueHtml(EdsIcon, {}, '가'));
    expect(reactHtml(<Icon label="닫기" size="lg">가</Icon>)).toBe(await vueHtml(EdsIcon, { label: '닫기', size: 'lg' }, '가'));
  });

  it('Spinner 기본·label·size', async () => {
    expect(reactHtml(<Spinner />)).toBe(await vueHtml(EdsSpinner, {}));
    expect(reactHtml(<Spinner label="저장 중" size="sm" />)).toBe(await vueHtml(EdsSpinner, { label: '저장 중', size: 'sm' }));
  });

  it('Textarea 기본·도움말·에러·hideLabel·rows', async () => {
    expect(reactHtml(<Textarea label="메모" />)).toBe(await vueHtml(EdsTextarea, { label: '메모' }));
    expect(reactHtml(<Textarea label="메모" helperText="도움말" hideLabel rows={5} />)).toBe(
      await vueHtml(EdsTextarea, { label: '메모', helperText: '도움말', hideLabel: true, rows: 5 }),
    );
    expect(reactHtml(<Textarea label="메모" helperText="도움말" errorMessage="오류" size="sm" />)).toBe(
      await vueHtml(EdsTextarea, { label: '메모', helperText: '도움말', errorMessage: '오류', size: 'sm' }),
    );
  });

  it('ListItem 기본·prefix·suffix·subtitle', async () => {
    expect(reactHtml(<ListItem>본문</ListItem>)).toBe(await vueHtml(EdsListItem, {}, '본문'));
    expect(reactHtml(<ListItem subtitle="설명" prefix="P" suffix="S">본문</ListItem>)).toBe(
      await vueHtml(EdsListItem, { subtitle: '설명' }, '본문', { prefix: 'P', suffix: 'S' }),
    );
  });

  it('ListItem 링크·active·disabled', async () => {
    expect(reactHtml(<ListItem href="/a" active>이동</ListItem>)).toBe(await vueHtml(EdsListItem, { href: '/a', active: true }, '이동'));
    expect(reactHtml(<ListItem href="/a" disabled>이동</ListItem>)).toBe(await vueHtml(EdsListItem, { href: '/a', disabled: true }, '이동'));
    expect(reactHtml(<ListItem active>현재</ListItem>)).toBe(await vueHtml(EdsListItem, { active: true }, '현재'));
  });

  it('List divided', async () => {
    expect(reactHtml(<List divided />)).toBe(await vueHtml(EdsList, { divided: true }));
    expect(reactHtml(<List />)).toBe(await vueHtml(EdsList, {}));
  });

  it('Pagination 처음·가운데·끝·size', async () => {
    for (const [page, pageCount] of [[1, 10], [5, 10], [10, 10], [1, 1]] as const) {
      expect(reactHtml(<Pagination page={page} pageCount={pageCount} />)).toBe(await vueHtml(EdsPagination, { page, pageCount }));
    }
    expect(reactHtml(<Pagination page={2} pageCount={4} size="sm" aria-label="목록" />)).toBe(
      await vueHtml(EdsPagination, { page: 2, pageCount: 4, size: 'sm', label: '목록' }),
    );
  });

  it('Select 기본·placeholder·값·에러', async () => {
    const options = [{ value: 'a', label: '가' }, { value: 'b', label: '나', disabled: true }];
    expect(reactHtml(<Select label="정렬" options={options} />)).toBe(await vueHtml(EdsSelect, { label: '정렬', options }));
    expect(reactHtml(<Select label="정렬" options={options} placeholder="선택" hideLabel />)).toBe(
      await vueHtml(EdsSelect, { label: '정렬', options, placeholder: '선택', hideLabel: true }),
    );
    expect(reactHtml(<Select label="정렬" options={options} value="a" onChange={() => {}} helperText="도움말" size="sm" />)).toBe(
      await vueHtml(EdsSelect, { label: '정렬', options, modelValue: 'a', helperText: '도움말', size: 'sm' }),
    );
    expect(reactHtml(<Select label="정렬" options={options} errorMessage="오류" />)).toBe(
      await vueHtml(EdsSelect, { label: '정렬', options, errorMessage: '오류' }),
    );
  });

  it('App 기본·theme', async () => {
    expect(reactHtml(<App>내용</App>)).toBe(await vueHtml(EdsApp, {}, '내용'));
    expect(reactHtml(<App theme="teal">내용</App>)).toBe(await vueHtml(EdsApp, { theme: 'teal' }, '내용'));
  });

  it('Link 기본·외부·current·tone', async () => {
    expect(reactHtml(<Link href="/a">이동</Link>)).toBe(await vueHtml(EdsLink, { href: '/a' }, '이동'));
    expect(reactHtml(<Link href="https://example.com" external tone="accent">GitHub</Link>)).toBe(
      await vueHtml(EdsLink, { href: 'https://example.com', external: true, tone: 'accent' }, 'GitHub'),
    );
    expect(reactHtml(<Link href="/" current tone="muted" underline="none">홈</Link>)).toBe(
      await vueHtml(EdsLink, { href: '/', current: true, tone: 'muted', underline: 'none' }, '홈'),
    );
  });

  it('Link externalHint', async () => {
    expect(reactHtml(<Link href="https://e.com" external externalHint="(new tab)">E</Link>)).toBe(
      await vueHtml(EdsLink, { href: 'https://e.com', external: true, externalHint: '(new tab)' }, 'E'),
    );
  });

  it('Alert 기본·title·role none', async () => {
    expect(reactHtml(<Alert>안내</Alert>)).toBe(await vueHtml(EdsAlert, {}, '안내'));
    expect(reactHtml(<Alert variant="danger" title="오류">실패했습니다</Alert>)).toBe(await vueHtml(EdsAlert, { variant: 'danger', title: '오류' }, '실패했습니다'));
    expect(reactHtml(<Alert variant="success" role="none">완료</Alert>)).toBe(await vueHtml(EdsAlert, { variant: 'success', role: 'none' }, '완료'));
    expect(reactHtml(<Alert variant="danger" role="status">저장 실패</Alert>)).toBe(await vueHtml(EdsAlert, { variant: 'danger', role: 'status' }, '저장 실패'));
  });

  it('Badge 기본·variant', async () => {
    expect(reactHtml(<Badge>신규</Badge>)).toBe(await vueHtml(EdsBadge, {}, '신규'));
    expect(reactHtml(<Badge variant="info">정보</Badge>)).toBe(await vueHtml(EdsBadge, { variant: 'info' }, '정보'));
    expect(reactHtml(<Badge variant="success">완료</Badge>)).toBe(await vueHtml(EdsBadge, { variant: 'success' }, '완료'));
    expect(reactHtml(<Badge variant="danger">오류</Badge>)).toBe(await vueHtml(EdsBadge, { variant: 'danger' }, '오류'));
    expect(reactHtml(<Badge variant="accent">추천</Badge>)).toBe(await vueHtml(EdsBadge, { variant: 'accent' }, '추천'));
  });

  it('Card 기본·shadow·divided', async () => {
    expect(reactHtml(<Card>내용</Card>)).toBe(await vueHtml(EdsCard, {}, '내용'));
    expect(reactHtml(<Card shadow="none">내용</Card>)).toBe(await vueHtml(EdsCard, { shadow: 'none' }, '내용'));
    expect(reactHtml(<Card shadow="md" divided>내용</Card>)).toBe(await vueHtml(EdsCard, { shadow: 'md', divided: true }, '내용'));
  });

  it('Card header·footer', async () => {
    expect(
      reactHtml(
        <Card header="제목" footer="버튼">
          내용
        </Card>,
      ),
    ).toBe(await vueHtml(EdsCard, {}, '내용', { header: '제목', footer: '버튼' }));
  });

  it('Skeleton 기본·variant·animated', async () => {
    expect(reactHtml(<Skeleton />)).toBe(await vueHtml(EdsSkeleton, {}));
    expect(reactHtml(<Skeleton variant="circle" />)).toBe(await vueHtml(EdsSkeleton, { variant: 'circle' }));
    expect(reactHtml(<Skeleton variant="rect" animated={false} />)).toBe(await vueHtml(EdsSkeleton, { variant: 'rect', animated: false }));
  });

  it('Skeleton className·style 전달 (직접 준 style이 크기보다 우선)', async () => {
    expect(reactHtml(<Skeleton className="extra" width={10} style={{ width: 50, margin: 4 }} />)).toBe(
      await vueHtml(EdsSkeleton, { class: 'extra', width: 10, style: { width: '50px', margin: '4px' } }),
    );
  });

  it('Skeleton width·height', async () => {
    expect(reactHtml(<Skeleton width={120} height="2rem" />)).toBe(await vueHtml(EdsSkeleton, { width: 120, height: '2rem' }));
    expect(reactHtml(<Skeleton height={40} />)).toBe(await vueHtml(EdsSkeleton, { height: 40 }));
  });

  it('Button 기본', async () => {
    expect(reactHtml(<Button>저장</Button>)).toBe(await vueHtml(EdsButton, {}, '저장'));
  });

  it('Button variant·size·fullWidth', async () => {
    expect(
      reactHtml(
        <Button variant="danger" size="lg" fullWidth>
          삭제
        </Button>,
      ),
    ).toBe(await vueHtml(EdsButton, { variant: 'danger', size: 'lg', fullWidth: true }, '삭제'));
  });

  it('Button loading·disabled·type', async () => {
    expect(
      reactHtml(
        <Button loading type="submit">
          저장
        </Button>,
      ),
    ).toBe(await vueHtml(EdsButton, { loading: true, type: 'submit' }, '저장'));
    expect(reactHtml(<Button disabled>저장</Button>)).toBe(await vueHtml(EdsButton, { disabled: true }, '저장'));
  });

  it('Button iconOnly', async () => {
    expect(reactHtml(<Button iconOnly size="sm" aria-label="닫기" />)).toBe(
      await vueHtml(EdsButton, { iconOnly: true, size: 'sm', 'aria-label': '닫기' }),
    );
  });

  it('Button href는 <a>로 같게 그린다 (평소·disabled·loading)', async () => {
    expect(reactHtml(<Button href="/a" target="_blank">이동</Button>)).toBe(
      await vueHtml(EdsButton, { href: '/a', target: '_blank' }, '이동'),
    );
    expect(reactHtml(<Button href="/a" disabled>이동</Button>)).toBe(
      await vueHtml(EdsButton, { href: '/a', disabled: true }, '이동'),
    );
    expect(reactHtml(<Button href="/a" loading>이동</Button>)).toBe(
      await vueHtml(EdsButton, { href: '/a', loading: true }, '이동'),
    );
  });

  it('Button 링크 조합: disabled+loading, iconOnly', async () => {
    expect(reactHtml(<Button href="/a" disabled loading>이동</Button>)).toBe(
      await vueHtml(EdsButton, { href: '/a', disabled: true, loading: true }, '이동'),
    );
    expect(reactHtml(<Button href="/a" iconOnly size="lg" aria-label="홈" />)).toBe(
      await vueHtml(EdsButton, { href: '/a', iconOnly: true, size: 'lg', 'aria-label': '홈' }),
    );
  });

  it("Button href=''(빈 문자열)도 링크로 그리고, 막히면 href를 뺀다", async () => {
    expect(reactHtml(<Button href="">홈</Button>)).toBe(await vueHtml(EdsButton, { href: '' }, '홈'));
    expect(reactHtml(<Button href="" loading>홈</Button>)).toBe(await vueHtml(EdsButton, { href: '', loading: true }, '홈'));
    expect(reactHtml(<Button href="" disabled>홈</Button>)).toBe(await vueHtml(EdsButton, { href: '', disabled: true }, '홈'));
  });

  it('Button type=submit', async () => {
    expect(reactHtml(<Button type="submit">저장</Button>)).toBe(await vueHtml(EdsButton, { type: 'submit' }, '저장'));
  });

  it('Input 기본', async () => {
    expect(reactHtml(<Input label="이메일" />)).toBe(await vueHtml(EdsInput, { label: '이메일' }));
  });

  it('Input hideLabel', async () => {
    expect(reactHtml(<Input label="검색" hideLabel />)).toBe(await vueHtml(EdsInput, { label: '검색', hideLabel: true }));
  });

  it('Input 도움말', async () => {
    expect(reactHtml(<Input label="이메일" helperText="회사 메일" />)).toBe(
      await vueHtml(EdsInput, { label: '이메일', helperText: '회사 메일' }),
    );
  });

  it('Input 에러는 도움말을 대체한다', async () => {
    expect(reactHtml(<Input label="이메일" helperText="회사 메일" errorMessage="형식 오류" />)).toBe(
      await vueHtml(EdsInput, { label: '이메일', helperText: '회사 메일', errorMessage: '형식 오류' }),
    );
  });

  it('Input size', async () => {
    expect(reactHtml(<Input label="이름" size="sm" />)).toBe(await vueHtml(EdsInput, { label: '이름', size: 'sm' }));
  });

  it('Input 값을 주면 value도 같다', async () => {
    expect(reactHtml(<Input label="이름" value="홍길동" readOnly />)).toBe(
      await vueHtml(EdsInput, { label: '이름', modelValue: '홍길동', readonly: true }),
    );
  });

  it('Input 사용자 속성(type·placeholder·disabled·class·aria-describedby)이 같게 전달된다', async () => {
    expect(
      reactHtml(
        <Input label="이메일" type="email" placeholder="a@b.c" disabled className="mine" aria-describedby="outer" />,
      ),
    ).toBe(
      await vueHtml(EdsInput, {
        label: '이메일',
        type: 'email',
        placeholder: 'a@b.c',
        disabled: true,
        class: 'mine',
        'aria-describedby': 'outer',
      }),
    );
  });

  it('Button 사용자 속성(class·aria-label·data-*)이 같게 전달된다', async () => {
    expect(reactHtml(<Button className="mine" aria-label="닫기" data-x="1">x</Button>)).toBe(
      await vueHtml(EdsButton, { class: 'mine', 'aria-label': '닫기', 'data-x': '1' }, 'x'),
    );
  });

  it('비교 방식이 실제로 차이를 잡는지: 다른 variant는 다르게 나온다', async () => {
    expect(reactHtml(<Button variant="ghost">저장</Button>)).not.toBe(await vueHtml(EdsButton, {}, '저장'));
  });

  it('Input counter·도움말·maxLength', async () => {
    expect(reactHtml(<Input label="제목" helperText="도움말" counter maxLength={100} value="" onChange={() => {}} />)).toBe(
      await vueHtml(EdsInput, { label: '제목', helperText: '도움말', counter: true, maxLength: 100 }),
    );
  });

  it('Textarea counter만', async () => {
    expect(reactHtml(<Textarea label="내용" counter value="" onChange={() => {}} />)).toBe(
      await vueHtml(EdsTextarea, { label: '내용', counter: true }),
    );
  });

  it('Checkbox 기본·도움말', async () => {
    expect(reactHtml(<Checkbox label="동의" />)).toBe(await vueHtml(EdsCheckbox, { label: '동의' }));
    expect(reactHtml(<Checkbox label="동의" helperText="필수" />)).toBe(await vueHtml(EdsCheckbox, { label: '동의', helperText: '필수' }));
  });

  it('Table 기본·정렬·너비·숨긴 caption·compact·빈 상태·셀 커스텀', async () => {
    const columns = [
      { key: 'name', header: '이름' },
      { key: 'amount', header: '금액', align: 'end' as const, width: 120 },
      { key: 'memo', header: '메모', align: 'center' as const, width: '20%' },
    ];
    const rows = [
      { id: 'a', name: '사과', amount: 1200, memo: null },
      { id: 'b', name: '배', amount: 0, memo: '메모' },
    ];
    expect(reactHtml(<Table columns={columns} rows={rows} caption="주문" />)).toBe(await vueHtml(EdsTable, { columns, rows, caption: '주문' }));
    expect(reactHtml(<Table columns={columns} rows={rows} caption="주문" hideCaption density="compact" rowKey="id" className="mine" />)).toBe(
      await vueHtml(EdsTable, { columns, rows, caption: '주문', hideCaption: true, density: 'compact', rowKey: 'id', class: 'mine' }),
    );
    expect(reactHtml(<Table columns={columns} rows={[]} caption="주문" />)).toBe(await vueHtml(EdsTable, { columns, rows: [], caption: '주문' }));
    expect(reactHtml(<Table columns={columns} rows={[]} caption="주문" emptyText="없음" />)).toBe(
      await vueHtml(EdsTable, { columns, rows: [], caption: '주문', emptyText: '없음' }),
    );
    const custom = [{ ...columns[0]!, render: () => '바꿈' }, columns[1]!];
    expect(reactHtml(<Table columns={custom} rows={rows} caption="주문" />)).toBe(
      await vueHtml(EdsTable, { columns: columns.slice(0, 2), rows, caption: '주문' }, undefined, { 'cell-name': '바꿈' }),
    );
  });

  it('DateInput 기본·값·min/max·에러·크기', async () => {
    expect(reactHtml(<DateInput label="시작일" />)).toBe(await vueHtml(EdsDateInput, { label: '시작일' }));
    expect(reactHtml(<DateInput label="시작일" value="2026-12-23" onChange={() => {}} min="2026-01-01" max="2026-12-31" size="lg" />)).toBe(
      await vueHtml(EdsDateInput, { label: '시작일', modelValue: '2026-12-23', min: '2026-01-01', max: '2026-12-31', size: 'lg' }),
    );
    expect(reactHtml(<DateInput label="시작일" helperText="오늘 이후" hideLabel disabled />)).toBe(
      await vueHtml(EdsDateInput, { label: '시작일', helperText: '오늘 이후', hideLabel: true, disabled: true }),
    );
    expect(reactHtml(<DateInput label="시작일" errorMessage="오류" />)).toBe(await vueHtml(EdsDateInput, { label: '시작일', errorMessage: '오류' }));
  });

  it('Disclosure 기본·defaultOpen·headingLevel 2', async () => {
    expect(reactHtml(<Disclosure title="자세히">본문</Disclosure>)).toBe(await vueHtml(EdsDisclosure, { title: '자세히' }, '본문'));
    expect(reactHtml(<Disclosure title="자세히" defaultOpen>본문</Disclosure>)).toBe(
      await vueHtml(EdsDisclosure, { title: '자세히', defaultOpen: true }, '본문'),
    );
    expect(reactHtml(<Disclosure title="자세히" headingLevel={2}>본문</Disclosure>)).toBe(
      await vueHtml(EdsDisclosure, { title: '자세히', headingLevel: 2 }, '본문'),
    );
  });

  it('DatePicker 기본·값·hideLabel·disabled·에러·크기·labels', async () => {
    expect(reactHtml(<DatePicker label="마감일" />)).toBe(await vueHtml(EdsDatePicker, { label: '마감일' }));
    expect(reactHtml(<DatePicker label="마감일" value="2026-12-29" size="lg" name="close" />)).toBe(
      await vueHtml(EdsDatePicker, { label: '마감일', modelValue: '2026-12-29', size: 'lg', name: 'close' }),
    );
    expect(reactHtml(<DatePicker label="마감일" defaultValue="2026-01-05" helperText="오늘 이후" hideLabel disabled />)).toBe(
      await vueHtml(EdsDatePicker, { label: '마감일', defaultValue: '2026-01-05', helperText: '오늘 이후', hideLabel: true, disabled: true }),
    );
    expect(reactHtml(<DatePicker label="마감일" errorMessage="오류" labels={{ openCalendar: 'Open', placeholder: 'yyyy-mm-dd' }} />)).toBe(
      await vueHtml(EdsDatePicker, { label: '마감일', errorMessage: '오류', labels: { openCalendar: 'Open', placeholder: 'yyyy-mm-dd' } }),
    );
  });

  it('DateRangePicker 기본·값·무기한·hideLabel·disabled·에러·labels', async () => {
    expect(reactHtml(<DateRangePicker label="기간" />)).toBe(await vueHtml(EdsDateRangePicker, { label: '기간' }));
    expect(reactHtml(<DateRangePicker label="기간" value={{ start: '2026-12-10', end: '2026-12-20' }} size="lg" startName="from" endName="to" allowIndefinite />)).toBe(
      await vueHtml(EdsDateRangePicker, { label: '기간', modelValue: { start: '2026-12-10', end: '2026-12-20' }, size: 'lg', startName: 'from', endName: 'to', allowIndefinite: true }),
    );
    expect(reactHtml(<DateRangePicker label="기간" defaultValue={{ start: '2026-12-10', end: null }} allowIndefinite required helperText="도움말" />)).toBe(
      await vueHtml(EdsDateRangePicker, { label: '기간', defaultValue: { start: '2026-12-10', end: null }, allowIndefinite: true, required: true, helperText: '도움말' }),
    );
    expect(reactHtml(<DateRangePicker label="기간" hideLabel disabled errorMessage="오류" labels={{ start: 'From', openCalendar: 'Open' }} />)).toBe(
      await vueHtml(EdsDateRangePicker, { label: '기간', hideLabel: true, disabled: true, errorMessage: '오류', labels: { start: 'From', openCalendar: 'Open' } }),
    );
  });

  it('Tabs 기본·defaultValue·막힌 탭', async () => {
    const base = [
      { key: 'a', label: '첫째' },
      { key: 'b', label: '둘째' },
      { key: 'c', label: '셋째' },
    ];
    const items = base.map((item) => ({ ...item, content: `${item.key} 내용` }));
    const slots = { a: 'a 내용', b: 'b 내용', c: 'c 내용' };
    expect(reactHtml(<Tabs items={items} label="탭" />)).toBe(await vueHtml(EdsTabs, { items: base, label: '탭' }, undefined, slots));
    expect(reactHtml(<Tabs items={items} label="탭" defaultValue="b" />)).toBe(
      await vueHtml(EdsTabs, { items: base, label: '탭', defaultValue: 'b' }, undefined, slots),
    );
    const blocked = base.map((item, i) => (i === 0 ? { ...item, disabled: true } : item));
    expect(reactHtml(<Tabs items={items.map((item, i) => (i === 0 ? { ...item, disabled: true } : item))} label="탭" />)).toBe(
      await vueHtml(EdsTabs, { items: blocked, label: '탭' }, undefined, slots),
    );
  });
});
