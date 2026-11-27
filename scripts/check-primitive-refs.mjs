// packages/css가 계약(semantic) 변수만 참조하는지 검사한다. 위반이 있으면 exit 1.
// 허용 목록 방식: var(--eds-*)의 이름이 contract.json에서 만든 변수 이름에 없으면 실패한다.
// (primitive 참조, 오타, 정의되지 않은 변수를 한 번에 잡는다.) 색 리터럴 직접 사용도 막는다.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname, relative } from 'node:path';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const cssDir = join(rootDir, 'packages/css/src');
const contract = JSON.parse(readFileSync(join(rootDir, 'packages/tokens/contract.json'), 'utf8'));

// color.action.primary.bgHover → --eds-color-action-primary-bg-hover (Style Dictionary의 css 변환과 같은 규칙)
const toVar = (name) =>
  '--eds-' + name.split('.').map((part) => part.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())).join('-');
const allowed = new Set(contract.map(toVar));

const colorLiteral = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i;
// 줄바꿈된 var(\n --x)도 잡도록 파일 전체에 적용한다. --eds- 접두사가 없는 변수도 허용 목록 밖이므로 실패한다
const varRef = /var\(\s*(--[\w-]+)/gi;

const cssFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? cssFiles(join(dir, entry.name))
      : entry.name.endsWith('.css')
        ? [join(dir, entry.name)]
        : [],
  );

const files = cssFiles(cssDir);
if (files.length === 0) {
  console.error(`✗ ${cssDir}: CSS 파일이 없다`);
  process.exit(1);
}

let violations = 0;
for (const file of files) {
  // 주석은 줄 수를 유지한 채 비운다 (주석 속 예시가 걸리지 않게)
  const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const lineOf = (index) => text.slice(0, index).split('\n').length;
  const rel = relative(rootDir, file);
  for (const match of text.matchAll(varRef)) {
    if (!allowed.has(match[1])) {
      violations++;
      console.error(`✗ ${rel}:${lineOf(match.index)}: 계약에 없는 변수 ${match[1]} (primitive 참조이거나 오타)`);
    }
  }
  text.split('\n').forEach((line, i) => {
    if (colorLiteral.test(line)) {
      violations++;
      console.error(`✗ ${rel}:${i + 1}: 색 값을 직접 썼다 → semantic 변수를 쓸 것 (${line.trim()})`);
    }
  });
}

if (violations > 0) process.exit(1);
console.log(`✓ css: ${files.length}개 파일, 계약 변수만 참조 (${allowed.size}개 허용)`);
