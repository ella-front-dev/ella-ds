// 배포 패키지(vue·react)의 타입 선언(dist/types)을 설치한 앱이 읽을 수 있게 고친다 (각 패키지 빌드 끝에 실행).
// 1. '@ella-ds/core'를 dist/types/_core 상대 경로로 바꾼다.
//    core는 배포하지 않고 실행 코드는 번들에 포함되지만, tsc가 만든 .d.ts는 '@ella-ds/core'를 그대로 가리켜서
//    설치한 앱에서 타입을 찾지 못한다. 빌드 직전 단계에서 core 타입 선언을 dist/types/_core에 만들어 둔다.
// 2. 상대 경로 import에 확장자를 붙인다 ('./types' → './types.js', './Button.vue' → './Button.vue.js').
//    moduleResolution이 node16·nodenext인 앱은 확장자 없는 경로를 읽지 못하고, skipLibCheck가 켜져 있으면
//    오류 없이 타입이 any가 된다. 소스는 bundler 기준이라 확장자를 쓰지 않으므로 결과물에서 고친다.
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
const files = walk(types);

// 1. '@ella-ds/core' → _core 상대 경로
let coreRewritten = 0;
for (const file of files.filter((path) => !path.startsWith(core + sep))) {
  const code = readFileSync(file, 'utf8');
  if (!code.includes('@ella-ds/core')) continue;
  let target = relative(dirname(file), join(core, 'index.js')).split(sep).join('/');
  if (!target.startsWith('.')) target = `./${target}`;
  writeFileSync(file, code.replace(/(["'])@ella-ds\/core\1/g, (_, quote) => `${quote}${target}${quote}`));
  coreRewritten += 1;
}

// 2. 상대 경로에 확장자 붙이기. from '...', import('...'), import '...' 세 형태와 '.'·'..'(폴더 index)를 다룬다.
//    declare module './x', import x = require('./x')는 tsc가 내보내지 않아 다루지 않는다
const relativeSpecifier = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}(?:\/[^"']*)?)\2/g;
const withExtension = (file, specifier) => {
  if (specifier.endsWith('.js')) return specifier;
  if (specifier.endsWith('.vue')) return existsSync(resolve(dirname(file), `${specifier}.d.ts`)) ? `${specifier}.js` : null;
  const target = resolve(dirname(file), specifier);
  if (existsSync(`${target}.d.ts`)) return `${specifier}.js`;
  if (existsSync(join(target, 'index.d.ts'))) return `${specifier}/index.js`;
  return null;
};
let extensionRewritten = 0;
for (const file of files) {
  const code = readFileSync(file, 'utf8');
  const next = code.replace(relativeSpecifier, (match, prefix, quote, specifier) => {
    const fixed = withExtension(file, specifier);
    if (fixed === null) fail(`${relative(types, file)}의 '${specifier}'가 가리키는 타입 선언이 없습니다`);
    if (fixed === specifier) return match;
    extensionRewritten += 1;
    return `${prefix}${quote}${fixed}${quote}`;
  });
  if (next !== code) writeFileSync(file, next);
}

// 검사: '@ella-ds/core'와 확장자 없는 상대 경로가 남아 있으면 실패
for (const file of files) {
  const code = readFileSync(file, 'utf8');
  if (code.includes('@ella-ds/core')) fail(`${relative(types, file)}에 '@ella-ds/core'가 남아 있습니다`);
  for (const [, , , specifier] of code.matchAll(relativeSpecifier)) {
    if (!specifier.endsWith('.js')) fail(`${relative(types, file)}에 확장자 없는 경로 '${specifier}'가 남아 있습니다`);
  }
}
console.log(`✓ 타입 선언 정리: core 경로 ${coreRewritten}개 파일, 상대 경로 확장자 ${extensionRewritten}곳`);
