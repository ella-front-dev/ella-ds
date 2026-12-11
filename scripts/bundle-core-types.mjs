// 배포 패키지(vue·react)의 타입 선언에서 '@ella-ds/core'를 dist/types/_core 상대 경로로 바꾼다 (각 패키지 빌드 끝에 실행).
// core는 배포하지 않고 실행 코드는 번들에 포함되지만, tsc가 만든 .d.ts는 '@ella-ds/core'를 그대로 가리켜서
// 설치한 앱에서 타입을 찾지 못한다. 빌드 직전 단계에서 core 타입 선언을 dist/types/_core에 만들어 둔다.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

const types = resolve(process.cwd(), 'dist/types');
const core = join(types, '_core');
const fail = (message) => {
  console.error(`✗ ${message}`);
  process.exit(1);
};

if (!existsSync(join(core, 'index.d.ts'))) fail('dist/types/_core/index.d.ts가 없습니다 (core 타입 선언 생성 단계 확인)');

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : path.endsWith('.d.ts') ? [path] : [];
  });

const specifier = /(["'])@ella-ds\/core\1/g;
let rewritten = 0;
for (const file of walk(types).filter((path) => !path.startsWith(core + sep))) {
  const code = readFileSync(file, 'utf8');
  if (!code.includes('@ella-ds/core')) continue;
  let target = relative(dirname(file), join(core, 'index.js')).split(sep).join('/');
  if (!target.startsWith('.')) target = `./${target}`;
  writeFileSync(file, code.replace(specifier, (_, quote) => `${quote}${target}${quote}`));
  rewritten += 1;
}

const left = walk(types).filter((path) => readFileSync(path, 'utf8').includes('@ella-ds/core'));
if (left.length > 0) fail(`타입 선언에 '@ella-ds/core'가 남아 있습니다: ${left.map((path) => relative(types, path)).join(', ')}`);
console.log(`✓ core 타입 선언 포함: ${rewritten}개 파일의 '@ella-ds/core'를 _core 경로로 바꿈`);
