// 시범 적용용 로컬 tarball 갱신: 빌드 → 0.2.0-dev로 pack → 서비스의 .ds-packs에 복사.
// 사용: pnpm pack:local <서비스...|all> [--install]
// 파일 이름에 버전을 넣지 않아(ella-ds-react.tgz) 다시 만들어도 서비스 package.json이 바뀌지 않는다.
// 서비스 저장소의 커밋·브랜치는 건드리지 않는다. 서비스 경로는 이 저장소 옆에 둔 시범 적용 서비스 기준이다.
// pack 도중 Ctrl+C로 멈추면 packages/*/package.json 버전이 0.2.0-dev로 남을 수 있다(git diff로 확인).
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const DEV_VERSION = '0.2.0-dev';
const services = {
  'career-hub': { dir: '../ella-yoon-career-hub', packages: ['tokens', 'css', 'react'] },
  ellafi: { dir: '../ellafi', packages: ['tokens', 'css', 'react'] },
  'ella-vue-lab': { dir: '../ella-vue-lab/apps/front', packages: ['tokens', 'css', 'vue'] },
  'react-lab': { dir: '../ella-react-lab', packages: ['tokens', 'css', 'react'] },
};

const args = process.argv.slice(2);
const install = args.includes('--install');
const names = args.filter((a) => !a.startsWith('--'));
const targets = names.includes('all') ? Object.keys(services) : names;
const unknown = targets.filter((n) => !services[n]);
if (targets.length === 0 || unknown.length > 0) {
  console.error(`사용: pnpm pack:local <${Object.keys(services).join('|')}|all> [--install]`);
  if (unknown.length) console.error(`모르는 서비스: ${unknown.join(', ')}`);
  process.exit(1);
}

const run = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: 'inherit' });
run('pnpm build');

const needed = [...new Set(targets.flatMap((n) => services[n].packages))];
const out = mkdtempSync(join(tmpdir(), 'eds-pack-'));
process.on('exit', () => rmSync(out, { recursive: true, force: true }));
const packed = {};
for (const pkg of needed) {
  const dir = join(root, 'packages', pkg);
  const file = join(dir, 'package.json');
  const original = readFileSync(file, 'utf8');
  const before = new Set(readdirSync(out));
  try {
    // 버전은 pack 동안만 바꾸고 반드시 되돌린다.
    writeFileSync(file, original.replace(/"version":\s*"[^"]+"/, `"version": "${DEV_VERSION}"`));
    execSync(`pnpm pack --pack-destination "${out}"`, { cwd: dir, stdio: 'ignore' });
  } finally {
    writeFileSync(file, original);
  }
  const made = readdirSync(out).find((f) => !before.has(f));
  if (!made) throw new Error(`${pkg} tarball이 만들어지지 않았습니다`);
  packed[pkg] = join(out, made);
}

for (const name of targets) {
  const { dir, packages } = services[name];
  const serviceDir = resolve(root, dir);
  const packsDir = join(serviceDir, '.ds-packs');
  mkdirSync(packsDir, { recursive: true });
  const pkgJsonPath = join(serviceDir, 'package.json');
  let pkgJson = readFileSync(pkgJsonPath, 'utf8');
  for (const pkg of packages) {
    const fileName = `ella-ds-${pkg}.tgz`;
    copyFileSync(packed[pkg], join(packsDir, fileName));
    // 예전 버전 이름(ella-ds-react-0.0.0.tgz)을 가리키던 의존성은 고정 이름으로 한 번만 바꾼다.
    pkgJson = pkgJson.replace(
      new RegExp(`("@ella-ds/${pkg}":\\s*")file:\\.ds-packs/[^"]+(")`),
      `$1file:.ds-packs/${fileName}$2`,
    );
  }
  writeFileSync(pkgJsonPath, pkgJson);
  console.log(`${name}: ${packages.map((p) => `ella-ds-${p}.tgz`).join(', ')} (${DEV_VERSION}) → ${packsDir}`);
  if (install) {
    // 파일 이름·버전이 같으면 lock의 예전 해시로 캐시를 쓰므로 tarball 경로를 직접 지정해 다시 읽게 한다.
    // 서비스마다 패키지 매니저가 달라 lock 파일로 고른다(다른 매니저의 lock을 만들지 않기 위해).
    const tarballs = packages.map((p) => `./.ds-packs/ella-ds-${p}.tgz`).join(' ');
    run(existsSync(join(serviceDir, 'package-lock.json')) ? `npm install ${tarballs}` : `pnpm add ${tarballs}`, serviceDir);
  }
}
