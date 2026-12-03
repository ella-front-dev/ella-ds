// 테마 토큰 값으로 글자·배경 색 대비(WCAG 2.x)를 계산해 기준 미달이면 빌드를 실패시킨다.
// jsdom 기반 axe 테스트는 색을 계산하지 못해 color-contrast를 끄고 있으므로, 이 스크립트가 그 자리를 맡는다.
// 글자 4.5:1(AA), 글자가 아닌 UI 경계·포커스 링 3:1(AA 1.4.11). text.disabled는 기준 제외 대상이라 검사하지 않는다.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const tokensDir = join(dirname(fileURLToPath(import.meta.url)), '../packages/tokens/src');
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

const primitive = readJson(join(tokensDir, 'primitive.json'));
const themes = readdirSync(join(tokensDir, 'themes'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const lookup = (obj, path) => path.split('.').reduce((node, key) => node?.[key], obj);

// "{color.gray.100}" 같은 참조를 primitive를 거쳐 #RRGGBB 값으로 푼다
function resolve(theme, name) {
  let value = lookup(theme, name)?.$value;
  for (let depth = 0; typeof value === 'string' && value.startsWith('{') && depth < 5; depth += 1) {
    value = lookup(primitive, value.slice(1, -1))?.$value;
  }
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : null;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = 4.5;
const UI = 3;
// [앞(글자·선), 뒤(배경), 기준, 쓰이는 곳]
const pairs = [
  ['color.text.primary', 'color.bg.canvas', TEXT, '본문'],
  ['color.text.primary', 'color.bg.surface', TEXT, '카드·입력창·대화상자'],
  ['color.text.primary', 'color.bg.subtle', TEXT, 'neutral 배지·ghost 버튼 hover·목록 hover/활성 항목'],
  ['color.text.primary', 'color.action.secondary.bg', TEXT, 'secondary 버튼'],
  ['color.text.primary', 'color.action.secondary.bgHover', TEXT, 'secondary 버튼 hover'],
  ['color.text.secondary', 'color.bg.canvas', TEXT, '보조 글자'],
  ['color.text.secondary', 'color.bg.surface', TEXT, '보조 글자·도움말·placeholder'],
  ['color.text.onAction', 'color.action.primary.bg', TEXT, 'primary 버튼'],
  ['color.text.onAction', 'color.action.primary.bgHover', TEXT, 'primary 버튼 hover'],
  ['color.text.onAction', 'color.action.primary.bgPressed', TEXT, 'primary 버튼 pressed'],
  ['color.text.onAction', 'color.action.danger.bg', TEXT, 'danger 버튼'],
  ['color.text.onAction', 'color.action.danger.bgHover', TEXT, 'danger 버튼 hover'],
  ['color.feedback.info.text', 'color.feedback.info.bg', TEXT, 'info 배지'],
  ['color.feedback.success.text', 'color.feedback.success.bg', TEXT, 'success 배지'],
  ['color.feedback.danger.text', 'color.feedback.danger.bg', TEXT, 'danger 배지'],
  ['color.feedback.danger.text', 'color.bg.surface', TEXT, '입력 오류 문구'],
  ['color.border.focus', 'color.bg.canvas', UI, '포커스 링'],
  ['color.border.focus', 'color.bg.surface', UI, '포커스 링(입력창·카드 안)'],
  ['color.feedback.danger.border', 'color.bg.surface', UI, '오류 입력창 테두리'],
];

const modes = ['light', 'dark'];
let failed = 0;
let checked = 0;
for (const name of themes) {
  for (const mode of modes) {
    const theme = readJson(join(tokensDir, 'themes', name, `${mode}.json`));
    for (const [fg, bg, min, where] of pairs) {
      const a = resolve(theme, fg);
      const b = resolve(theme, bg);
      if (!a || !b) {
        console.error(`✗ ${name}/${mode}: ${fg} 또는 ${bg} 값을 #RRGGBB로 풀 수 없음`);
        failed += 1;
        continue;
      }
      checked += 1;
      const ratio = contrastRatio(a, b);
      if (ratio < min) {
        console.error(`✗ ${name}/${mode}: ${fg} ${a} / ${bg} ${b} = ${ratio.toFixed(2)} (기준 ${min}) — ${where}`);
        failed += 1;
      }
    }
  }
}

if (failed > 0) {
  console.error(`\n색 대비 검사 실패 ${failed}건`);
  process.exit(1);
}
console.log(`✓ 색 대비 ${checked}쌍 통과 (${themes.length}개 테마 × ${modes.length}개 모드)`);
