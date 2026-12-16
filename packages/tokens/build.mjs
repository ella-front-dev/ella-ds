// JSON 토큰 → 테마 CSS. semantic(계약에 있는 이름)만 CSS 변수로 내보낸다.
import { readFileSync, readdirSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import StyleDictionary from 'style-dictionary';

const root = dirname(fileURLToPath(import.meta.url));
const contract = new Set(JSON.parse(readFileSync(join(root, 'contract.json'), 'utf8')));
// 테마는 src/themes 아래 폴더를 자동으로 찾는다 (계약 검사와 같은 기준)
const themes = readdirSync(join(root, 'src/themes'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

// 기본 테마의 light만 :root에도 건다. 다른 테마까지 걸면 두 CSS를 함께 불러올 때 기본 테마가 뒤바뀐다
// :where()는 우선순위가 0이라, 로드 순서와 무관하게 data-theme를 쓴 테마가 항상 이긴다
const defaultTheme = 'ella';
if (!themes.includes(defaultTheme)) {
  console.error(`✗ 기본 테마 "${defaultTheme}" 폴더가 src/themes에 없다 (:root 변수가 사라진다)`);
  process.exit(1);
}

// 하위 다크 선택자는 :where()로 특이도를 (0,1,0)에 맞춘다. 그래서 <html data-mode="dark"> 안의 <App theme="x">는
// (라이트 규칙보다 뒤에 나오므로) 다크가 되고, 같은 요소에 data-mode="light"를 단 영역은 (0,2,0) 라이트 규칙이 이긴다.
// 한계: 라이트 영역은 data-theme과 data-mode="light"를 같은 요소에 달아야 한다 (그 안에 또 테마를 바꾼 영역은 다시 다크가 된다)
const selectors = (theme) => {
  const t = `[data-theme="${theme}"]`;
  const light = `${t}, ${t}[data-mode="light"]`;
  return {
    light: theme === defaultTheme ? `:where(:root), ${light}` : light,
    dark: `${t}[data-mode="dark"], :where([data-mode="dark"]) ${t}`,
  };
};

async function buildMode(theme, mode, selector) {
  const sd = new StyleDictionary({
    source: [
      join(root, 'src/primitive.json'),
      join(root, `src/themes/${theme}/${mode}.json`),
    ],
    // 'default'는 파일마다 "✔︎ ella-light.css" 같은 진행 줄만 더 찍는다. 경고가 생기면 'default'로 바꿔 확인한다
    log: { verbosity: 'silent' },
    platforms: {
      css: {
        transformGroup: 'css',
        prefix: 'eds',
        files: [
          {
            destination: `${theme}-${mode}.css`,
            format: 'css/variables',
            filter: (token) => contract.has(token.path.join('.')),
            options: { selector, outputReferences: false },
          },
        ],
      },
    },
  });
  const [file] = await sd.formatPlatform('css');
  return file.output;
}

// 모든 테마 CSS를 메모리에서 먼저 만든다. 중간에 실패해도 dist가 비거나 일부만 남지 않게 하려는 순서다
const outputs = new Map();
for (const theme of themes) {
  const { light, dark } = selectors(theme);
  // 레이어 밖 스타일은 레이어 안 스타일을 항상 이긴다. 토큰도 레이어에 넣어야 서비스의 레이어 스타일이 덮어쓸 수 있다
  const body = (await buildMode(theme, 'light', light)) + '\n' + (await buildMode(theme, 'dark', dark));
  outputs.set(theme, `@layer eds.tokens {\n${body}}\n`);
}

// 삭제하거나 이름을 바꾼 테마의 이전 산출물이 남아 배포물에 섞이지 않게 쓰기 직전에 비운다
rmSync(join(root, 'dist/themes'), { recursive: true, force: true });
mkdirSync(join(root, 'dist/themes'), { recursive: true });
for (const [theme, css] of outputs) {
  writeFileSync(join(root, `dist/themes/${theme}.css`), css);
  console.log(`built dist/themes/${theme}.css`);
}
