import { defineConfig } from 'vite';

// react는 앱이 가진 하나를 쓰므로 번들에서 뺀다. @ella-ds/core는 배포하지 않는 내부 패키지라 번들에 포함한다
export default defineConfig({
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index' },
    rollupOptions: { external: [/^react($|\/)/, /^react-dom($|\/)/] },
  },
});
