import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// 동일성 테스트가 Vue 구현을 소스 그대로 쓰도록 dist가 아니라 src를 가리킨다
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@ella-ds/vue': fileURLToPath(new URL('../vue/src/index.ts', import.meta.url)) },
  },
  test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'] },
});
