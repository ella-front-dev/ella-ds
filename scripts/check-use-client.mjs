// react 번들의 "use client" 위치를 검사한다 (react 패키지 빌드 끝에 실행).
// - index: Form의 createContext, useColorMode의 훅 때문에 맨 위에 있어야 한다. 없으면 Next.js 서버 컴포넌트가 Badge 하나만 import해도 깨진다
// - server와 공유 chunk: 서버 컴포넌트에서 호출하는 순수 함수라 "use client"가 없어야 하고 react를 import하면 안 된다
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dist = resolve(process.cwd(), 'dist');
const fail = (message) => {
  console.error(`✗ ${message}`);
  process.exit(1);
};

if (!readFileSync(resolve(dist, 'index.js'), 'utf8').startsWith('"use client";')) {
  fail('react 번들(index.js) 맨 위에 "use client"가 없습니다 (vite.config.ts의 output.banner 확인)');
}

const reactImport = /from\s*["']react(-dom)?(\/[^"']*)?["']/;
for (const name of readdirSync(dist).filter((file) => file.endsWith('.js') && file !== 'index.js')) {
  const code = readFileSync(resolve(dist, name), 'utf8');
  if (code.includes('use client')) fail(`${name}에 "use client"가 있으면 서버 컴포넌트에서 함수를 호출할 수 없습니다`);
  if (reactImport.test(code)) fail(`${name}가 react를 import합니다 (서버 진입점과 공유 chunk는 react 없이 순수 함수만 둔다)`);
}
console.log('✓ react: index는 "use client", server·공유 chunk는 지시어·react 없음');
