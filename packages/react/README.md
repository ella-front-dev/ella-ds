# @ella-ds/react

ella-ds React 19 컴포넌트다. React와 React DOM은 `^19`가 필요하다. 스타일은 이 패키지에 없으니 tokens와 css를 같이 설치한다.

```bash
pnpm add @ella-ds/tokens @ella-ds/css @ella-ds/react
```
```tsx
import '@ella-ds/tokens/themes/ella.css';
import '@ella-ds/css/index.css';
import { Button, DateInput, Input, Table } from '@ella-ds/react';

<Input label="이메일" />
<DateInput label="시작일" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
<Button variant="primary" loading={saving}>저장</Button>
<Table columns={[{ key: 'name', header: '상품' }, { key: 'amount', header: '금액', align: 'end' }]} rows={orders} caption="주문 목록" />
```

번들 맨 위에 `"use client"`가 있다. Next.js 서버 컴포넌트에서는 `@ella-ds/react/server`의 `buttonClassName`·`colorModeInitScript`·`rules`를 쓴다.

전체 설명·설계·한계는 [저장소 README](https://github.com/ella-front-dev/ella-ds#readme)에 있다.
