// react 번들 맨 위에 "use client"가 있는지 검사한다 (react 패키지 빌드 끝에 실행).
// Form의 createContext, useColorMode의 훅 때문에 없으면 Next.js 서버 컴포넌트가 이 패키지에서 Badge 하나만 import해도 깨진다
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = resolve(process.cwd(), 'dist/index.js');
const head = readFileSync(file, 'utf8').slice(0, 40);
if (!head.startsWith('"use client";')) {
  console.error('✗ react 번들 맨 위에 "use client"가 없습니다 (vite.config.ts의 output.banner 확인)');
  process.exit(1);
}
console.log('✓ react: 번들 맨 위에 "use client"가 있습니다');
