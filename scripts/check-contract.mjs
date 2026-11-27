// 테마가 계약(packages/tokens/contract.json)의 이름을 전부 정의하는지 검사한다.
// 누락 → 이름을 출력하고 exit 1 (빌드 실패). 계약에 없는 이름 → 경고만 (오타 가능성).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const tokensDir = join(dirname(fileURLToPath(import.meta.url)), '../packages/tokens');
const themesDir = join(tokensDir, 'src/themes');
const modes = ['light', 'dark'];

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    console.error(`✗ ${file}: JSON을 읽을 수 없음 (${e.message})`);
    process.exit(1);
  }
};

// { a: { b: { $value } } } → ['a.b'] ($value가 null이거나 빈 문자열이면 정의하지 않은 것으로 본다)
const names = (obj, path = []) =>
  Object.entries(obj).flatMap(([key, val]) => {
    if (key.startsWith('$') || val === null || typeof val !== 'object') return [];
    if (!('$value' in val)) return names(val, [...path, key]);
    const empty = val.$value === null || val.$value === '';
    return empty ? [] : [[...path, key].join('.')];
  });

const contract = readJson(join(tokensDir, 'contract.json'));
if (!Array.isArray(contract) || contract.length === 0) {
  console.error('✗ contract.json: 이름 배열이어야 하고 비어 있으면 안 된다');
  process.exit(1);
}
const required = new Set(contract);
const invalid = contract.filter((name) => typeof name !== 'string' || name === '');
if (invalid.length > 0 || required.size !== contract.length) {
  console.error('✗ contract.json: 이름은 비어 있지 않은 문자열이어야 하고 중복이 없어야 한다');
  process.exit(1);
}

if (!existsSync(themesDir)) {
  console.error(`✗ 테마 폴더가 없다 (${themesDir})`);
  process.exit(1);
}
const themes = readdirSync(themesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

let failed = false;
for (const theme of themes) {
  for (const mode of modes) {
    const label = `${theme}/${mode}`;
    const file = join(themesDir, theme, `${mode}.json`);
    if (!existsSync(file)) {
      console.error(`✗ ${label}: 파일 없음 (${file})`);
      failed = true;
      continue;
    }
    const defined = new Set(names(readJson(file)));
    const missing = contract.filter((name) => !defined.has(name));
    const unknown = [...defined].filter((name) => !required.has(name));

    if (missing.length > 0) {
      failed = true;
      console.error(`✗ ${label}: 계약 토큰 ${missing.length}개 누락 (${file})`);
      missing.forEach((name) => console.error(`  - ${name}`));
    } else {
      console.log(`✓ ${label}: ${contract.length}/${contract.length}`);
    }
    if (unknown.length > 0) {
      console.warn(`! ${label}: 계약에 없는 이름 ${unknown.length}개 (오타 확인)`);
      unknown.forEach((name) => console.warn(`  - ${name}`));
    }
  }
}

if (themes.length === 0) {
  console.error('✗ src/themes 아래에 테마 폴더가 없다');
  failed = true;
}
process.exit(failed ? 1 : 0);
