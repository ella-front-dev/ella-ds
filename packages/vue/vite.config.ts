import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

// vue는 앱이 이미 갖고 있으므로 번들에서 뺀다. @ella-ds/core는 배포하지 않는 내부 패키지라 번들에 포함한다
export default defineConfig({
  plugins: [vue()],
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index' },
    rollupOptions: { external: [/^vue($|\/)/] },
  },
});
