# @ella-ds/vue

ella-ds Vue 3 컴포넌트다. Vue는 `^3.3.4`가 필요하다. 스타일은 이 패키지에 없으니 tokens와 css를 같이 설치한다.

```bash
pnpm add @ella-ds/tokens @ella-ds/css @ella-ds/vue
```
```js
import '@ella-ds/tokens/themes/ella.css';
import '@ella-ds/css/index.css';
import { EdsButton, EdsDateInput, EdsInput, EdsTable } from '@ella-ds/vue';
```
```vue
<eds-input v-model="email" label="이메일" />
<eds-date-input v-model="startDate" label="시작일" min="2026-01-01" />
<eds-button variant="primary" :loading="saving">저장</eds-button>
<eds-table :columns="columns" :rows="orders" caption="주문 목록">
  <template #cell-amount="{ value }">{{ value.toLocaleString() }}원</template>
</eds-table>
```

전체 설명·설계·한계는 [저장소 README](https://github.com/ella-front-dev/ella-ds#readme)에 있다.
