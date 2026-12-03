import { defineConfig } from 'vite';

// react는 앱이 가진 하나를 쓰므로 번들에서 뺀다. @ella-ds/core는 배포하지 않는 내부 패키지라 번들에 포함한다
// index 맨 위에 "use client"를 넣는다: Form(createContext)·useColorMode(훅) 같은 클라이언트 전용 코드가 한 파일에 있어서,
// 없으면 Next.js 서버 컴포넌트가 이 패키지에서 Badge 하나만 import해도 createContext 오류로 깨진다
// server는 "use client" 없이 둔다: 서버 컴포넌트에서 buttonClassName 같은 순수 함수를 호출할 수 있게 (클라이언트 파일의 함수는 서버에서 호출할 수 없다)
export default defineConfig({
  build: {
    lib: {
      entry: { index: 'src/index.ts', server: 'src/server.ts' },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/],
      output: { banner: (chunk) => (chunk.name === 'index' ? '"use client";' : '') },
    },
  },
});
