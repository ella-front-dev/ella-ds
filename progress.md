# 진행 상황

<!--
막는 실패: 세션이 바뀔 때마다 에이전트가 기억 없이 시작해서, 했던 일을 반복하거나 중간 결정을 잃는 것.
규칙: 세션 시작 시 읽고, 끝날 때 갱신한다. 최신 내용이 위로. 세션당 한 단위 작업.
구조: 세션 시작 훅은 "요약"과 "다음 세션에서 이어갈 것"만 보여준다(긴 줄은 잘린다).
      그래서 두 섹션은 짧게 쓰고, 자세한 내용은 아래 섹션이나 별도 문서에 둔다.
-->

## 요약 (5줄 이내)
- 지금 상태: T1~T69 완료. 0.2.0 npm 배포·적용(연습장 2곳·ELLAFI·커리어 사이트), 2026-12-24 저장소 4개 공개. 컴포넌트 20종, primitive 98·계약 55·테마 2개, 테스트 core 88·vue 175·react 214
- 다음에 할 일: Tabs·Disclosure → DatePicker → 0.2.1 배포 때 release.yml 첫 실행 확인
- 막힌 것·확인할 것: 커리어 사이트 배포가 pnpm 전환 뒤 정상인지(사용자 확인), 로딩 오버레이와 알림창 겹침 순서

## 현재 목표
토큰 + 테마 + 계약 검사 위에 Vue·React 컴포넌트를 쌓고, 실제 앱에 적용해 검증하기

## 다음 세션에서 이어갈 것
- 연습장은 ella-vue-lab·ella-react-lab(둘 다 pnpm, npm ^0.2.0, MUI·Vuetify 제거 완료)에서 작업. backup/* 브랜치는 푸시 금지
- 설계 정본은 `.notes/`(git 제외)에 있다
- 테마 구도: ella(기본) 강조색 amber·다크 중심, teal 강조색 청록·라이트 중심(계약 32개 정의)
- 두 번째 테마는 기존 서비스의 이름·변수·값을 복사하지 않고 방향만 참고한다
- 성공 표시(green 스케일)는 계약에 필요해질 때 primitive에 추가
- 커밋 메시지는 `<type>(<scope>): T<번호> 제목` 형식 (예: `feat(tokens): T2 primitive 토큰 추가`)

## 판단 기준
상황마다 무엇을 기준으로 골랐는지 남긴다. 나중에 "왜 그렇게 했는지"를 설명할 근거가 된다.
- CHANGELOG.md 유지 여부 → 삭제 — 작업 상태·결정은 progress.md에 기록하고, 버전별 변경 기록은 패키지 배포 시 Changesets가 생성한다. 훅이 읽는 곳이 없어 이중 기록만 늘어남
- 0.1.0을 스타일 정리보다 먼저 배포(2026-12-11) → 마감 때문에 원래 순서(스타일 정리·T41 → 배포)를 바꿈. 0.x에서 ^0.1.0은 0.2.0으로 자동으로 올라가지 않아 서비스 화면이 몰래 바뀌지 않음. 비용: 정리 전 값이 npm에 남음(72시간 뒤 삭제 불가, 0.2.0 후 deprecate), 서비스를 두 번 옮길 수 있음 → 서비스는 0.1.0으로 옮기지 않고 0.2.0에서 한 번만 전환

## 결정 사항
- T8: `scripts/check-primitive-refs.mjs`는 허용 목록 방식(contract에서 만든 변수 이름만 허용, `--eds-` 없는 변수도 실패)이며 색 리터럴(hex, rgb(, color-mix( 등)도 막는다. css `build`에 연결. 루트 `pnpm build`는 Windows에서 패키지 동시 실행 시 spawn 오류(os error 5)가 나서 `--workspace-concurrency=1`로 순차 실행한다(원인 미확정, 임시방편이며 Linux CI에서는 불필요). vue 코드 검사는 T10 이후 범위 확장 필요, 이름 있는 색(red 등)과 문자열 속 hex 오탐은 미처리
- T7: 계약에 `size.control.{sm,md,lg}.{paddingX,paddingY,fontSize}` 9개 추가(총 32). 토큰 CSS도 `@layer eds.tokens`로 감쌈(레이어 밖 스타일은 레이어 안을 항상 이기므로, 토큰이 밖에 있으면 서비스의 레이어 스타일이 못 덮어씀). 토큰에 없는 `font-weight`·`line-height`·`gap 4px`·테두리 두께는 CSS에 직접 씀. 리뷰 후속: fullWidth·아이콘 슬롯·hideLabel·prefix/suffix·readOnly 클래스, busy 시각 표시·키보드 차단, packages/css의 exports·sideEffects, 대비(text.disabled, border.focus, onAction) axe 확인, help/error 글자 크기가 control-sm 토큰을 재사용하는 점
- `:root`는 기본 테마(ella) light에만 `:where(:root)`로 건다(우선순위 0이라 로드 순서와 무관하게 `data-theme`를 쓴 테마가 이긴다). 기본 테마 폴더가 없으면 빌드 실패. 기본 테마의 dark도 `data-theme="ella"`와 `data-mode="dark"`를 함께 써야 적용된다(의도한 사용법, 필요해지면 재검토)
- 0.1.0(2026-12-11)·0.2.0(2026-12-24)을 npm에 배포했다. 서비스는 0.1.0을 건너뛰고 0.2.0으로 한 번에 옮겼다. 다음 배포부터는 `release.yml`(Trusted Publishing)로 한다
- `build.mjs`와 `check-contract.mjs`는 `src/themes` 아래 폴더를 자동으로 찾는다 (같은 기준을 쓰지 않으면 검사만 통과하고 CSS가 안 나올 수 있음). `build.mjs`의 Style Dictionary 로그는 `silent` 유지(`default`는 진행 줄만 더 찍음, 경고는 아직 없음)
- 계약 검사 기준: 계약에 있는데 테마에 없거나 `$value`가 비어 있으면 실패, 계약에 없는 이름은 경고만, 테마 폴더·light/dark 파일 없음과 계약의 중복·빈 이름도 실패. 참조 대상 존재 확인은 Style Dictionary 빌드에 맡긴다
- 계약에서 `shadow.focus`를 빼고 포커스 링은 `color.border.focus`로 표현한다 (primitive에 포커스용 그림자가 없고 T2 파일 수정을 피하기 위해). 포커스 표현이 부족하면 T7에서 재검토
- `text.onAction`은 두 테마 모두 gray.900, 버튼 hover도 light에서 amber.400(더 밝게)이다. 어두운 글자와의 대비(hover 10.4, pressed 6.4)를 지키기 위함이며, 더 어둡게 하면 대비가 떨어진다. danger 전용 글자색은 필요해질 때 계약에 추가
- dark의 `bg.canvas`/`bg.surface` 명도비가 1.07로 면 구분이 약해 T7에서 gray.800을 #12161F→#1B202B로 조정(1.18, 입력창 테두리 대비 2.65). 화면 확인에서 더 약하면 추가 조정
- primitive 색은 gray(직접 배치), blue·amber·red(500 기준색에 흰색·검정을 섞어 계산) 4개만 둔다(이후 teal 추가). 안 쓰는 스케일은 쌓이지 않게 필요할 때 추가한다
- 테마는 늘리지 않는다. 테마가 늘면 계약·대비·화면 확인 비용이 곱으로 늘기 때문이다
- T2 리뷰 지적 두 건 처리: 값 표기는 Style Dictionary 5.8.0이 문자열 형식을 그대로 받아 변경 불필요(해결). gray 800/900 구분은 위 결정(T7에서 확인)으로 이어짐
- T4는 Style Dictionary 5.8.0(버전 고정)으로 첫 시도에 성공해 자체 스크립트 전환은 하지 않았다. `formatPlatform`으로 light·dark 출력을 받아 `ella.css` 한 파일로 합친다. semantic(계약 이름)만 내보내 primitive는 CSS 변수로 노출되지 않는다. `dist/`는 git 제외
- 템플릿 갱신은 `template` remote로 fetch한 뒤 파일 단위로 가져온다 (히스토리가 이어져 있지 않아 merge 대신 선택 복사)
- `settings.json`, `CLAUDE.md`, `.gitignore`는 덮어쓰지 않고 프로젝트 변경분을 보존하며 합친다
- `.notes/`는 `.gitignore`로 제외한다 (개인 메모. 공개 전환 시 기록 전체가 공개되기 때문)
- 로컬 git 계정은 이 저장소에만 설정한다 (`check-commit` 훅이 로컬 설정을 요구)

## 할 일
- [x] 색 대비 자동 검사: `scripts/check-contrast.mjs`가 tokens 빌드에서 글자 4.5:1·UI 경계/포커스 링 3:1을 4개 테마·모드 조합(76쌍)으로 계산한다. 글자·배경 짝 목록은 스크립트 안에서 관리(컴포넌트가 새 색 짝을 쓰면 추가 필요). 첫 실행에서 목록 항목의 bg.subtle 위 보조 글자(3.77~4.01)·포커스 링(2.9)이 미달이라 list.css를 고침. text.disabled는 기준 제외라 검사하지 않음
- [x] 접근성 수정(T45): iconOnly 버튼에 aria-label·aria-labelledby가 없으면 타입 에러(React 유니온 타입, Vue vue-tsc 템플릿 검사) + 개발 모드 경고(core `hasAccessibleName`, 래퍼 `devWarn`), `href=""`는 링크로 그리고 막히면 href를 뺀다(Vue·React 동일성 테스트). design.md 5장 규칙과 9장 "실제 적용에서 배운 것" 추가. core 65·Vue 138·React 170 통과
- [ ] T41 화면 미리보기와 시각 검토
  - 이유: 대비 수치·테스트는 "기준 통과"만 보장하므로 색감·조화·간격은 눈으로 본다
  - 범위: ella·teal × 라이트·다크 4개 조합을 나란히, 컴포넌트를 상태별로(변형·크기·loading·disabled·오류)
  - 방법: 쇼케이스 페이지(아래)와 함께 정한다. 정적 HTML은 동작(포커스·Esc)을 못 본다
  - 완료 기준: 4개 조합을 직접 보고 어색한 곳을 고치거나 한계로 기록
  - 쌓인 확인 거리: primary hover·pressed가 같은 amber.900(T53), 라이트 테두리·스켈레톤 대비(T51)
- [ ] 스타일 정리 (상세는 T41 화면을 보고 정한다. 테마 값을 바꾸면 새 버전으로 배포)
- [x] DS 배포 방식 결정과 소비 앱 의존성 전환 → npm 배포, ELLAFI·커리어 사이트·연습장 2곳 모두 `^0.2.0`으로 main 반영(2026-12-24)
- 2026-12-04 G·H 점검 결과는 사용자에게 표로 보고했고, 아래 G·H에서 모두 처리했다
- [x] G. 저장소 공개 전 점검 → gitleaks 4개 저장소 0건, 금지어 검사, 하네스 기록 재작성(작성자 noreply), README·LICENSE 정리, CI 녹색 확인 뒤 2026-12-24 공개 전환
- [x] H. npm 배포 전 점검 → T46·T47로 package.json·타입·tarball 확인, 0.1.0·0.2.0 배포 뒤 설치 확인
- [x] Vue 프로젝트 적용 A 단계(ella-vue-lab `ds-trial`, 2026-12-04): Vuetify가 남은 front·mobile·admin 화면에 Form·Input·Select·Textarea·Button·List·Pagination·Dialog·Overlay·Spinner 적용, lint·테스트·build·브라우저 확인·reviewer. 못 본 것: 다크 모드·공고 수정 경로. 단계 상세는 ella-vue-lab `progress.md`
- [x] B. Input·Textarea `trim`·`counter`(+`maxLength`, 카운터는 시각 표시만) 추가: core 형식 함수, css 카운터 줄(오류는 왼쪽·카운터는 오른쪽), vue·react, axe·parity·단위 테스트, design.md·README 갱신. 라우터 링크는 DS 변경 없이 `buttonClassName`+`<router-link>`로 풀고(ella-vue-lab 호출부 교체), 핸들러 주입은 보류, 목록 항목(`JobList`)은 임시 처리 유지([ADR-0009](docs/adr/0009-internal-link-navigation.md), 다시 열 조건 기록). 끝나면 ella-vue-lab의 trim·counter 임시 처리 제거
- [x] C. Checkbox 추가, 아이콘 공급 방식 결정(지금은 mdi 폰트, DS Icon은 svg 틀) → 결정: 아이콘은 슬롯 svg, 앱이 `@mdi/js` 사용(T44, ella-vue-lab AppIcon)
- [x] D. ella-vue-lab에서 `v-app`을 App으로 교체하고 Vuetify 의존성 제거
- [x] E. ella-vue-lab `src/ds/` 중 겹치는 5개(Button·Chip·Dialog·Card·TextField) 교체, Link(4곳)·Menu(3곳) 등 DS 편입 여부 결정(Tabs·Carousel·Tooltip은 소비처 한 곳이라 보류)
- [x] reviewer 검토: T35 App, T36~T39 → T48로 반영. 설명 체크 Q&A는 T36~T40 묶음이 남음
- 시범 적용 중 서비스 코드에서 발견한 것은 각 서비스의 `progress.md`에 적는다 (career-hub: 2026-12-16 새로 만듦)
- [ ] 결정 대기(시범 적용 화면 보고 결정): 입력 hover 테두리가 text.secondary를 빌림(다크 기본 테두리 대비 1.30으로 약함) → color.border.hover 계약 추가 여부, 체크박스 accent가 border.focus를 빌림 → color.control.checked 추가 여부. 2026-12-16 사용자 결정: 지금은 그대로 두고 화면 보며 정함
- [ ] 모든 작업 후 공개용 `docs/design.md` 최종 갱신 (현재 구현 기준 초안은 T37에서 작성함)
- [ ] 컴포넌트 쇼케이스 페이지 (2026-12-23)
  - Storybook 없이 실제 Vue·React 앱으로 테마별·컴포넌트별 화면을 띄우고 Pages에 정적 배포
  - 위치는 ella-ds 안(apps/showcase 등). 데모는 컴포넌트·데이터로 분리해 나중에 Storybook으로 옮기기 쉽게
- [ ] DS 컴포넌트 후보 (지금 연습장의 임시 처리)
  - [x] T68 Alert(2026-12-28 구현, 계획): variant info(기본)·success·danger(기존 feedback 토큰, 계약 변경 없음), title 선택, 본문은 slot·children, role 기본은 danger→alert·나머지→status·`none`으로 끌 수 있음. 제외: 닫기 버튼·아이콘·warning 색. 순서: core·css는 직접 → Vue·React 래퍼는 서브에이전트 2개 병렬 → build·test·reviewer. 문서(CLAUDE.md 19→20종, README) 함께 수정. 연습장 Notice·.lab-demo-alert 교체는 0.2.1 배포 뒤
  - Alert: 두 연습장에 임시 구현(React `Notice.tsx`, Vue `.lab-demo-alert`) → 옮기기 쉬워 1순위
  - Tabs·Disclosure(접기): React 연습장에 임시 구현(`FormSampleTabs`, `Disclosure`)
  - Toast: React 연습장은 `react-hot-toast`, ELLAFI는 shadcn. 급하지 않음
  - DatePicker: 지금은 DateInput(브라우저 date)으로 충분. 범위 선택·"무기한" 처리가 필요해질 때
- [ ] ADR: 배포 방식(npm 배포, Trusted Publishing) 결정 기록

- [x] npm 배포를 Trusted Publishing으로 전환(T66): `release.yml`, npmjs.com 4개 패키지 등록(staged). 이유: npm 2FA가 보안키뿐이라 직접 배포는 패키지마다 브라우저 승인이 필요해서, 태그 푸시 때 OIDC(`id-token: write`)로 배포
- [ ] 0.2.1 배포 때 `release.yml` 첫 실행 확인(staged 승인, provenance, 건너뛰기) → 확인 뒤 npm "토큰 배포 금지" 켜기
- [ ] 0.1.0 deprecate
- [ ] ELLAFI 공개(2027-01~02) 때 README 링크 추가, ELLAFI CI를 pnpm 11·Node 22로 맞추기

## 완료
- T69 CI 액션 버전 올림(2026-12-29): GitHub이 Node 20 액션을 Node 24로 강제 실행한다는 경고 때문에 checkout v4→v7, setup-node v4→v7, pnpm/action-setup v4→v6(셋 다 node24). release.yml은 package-manager-cache: false(setup-node v5부터 자동 캐시, 배포에 캐시를 쓰지 않으려고). 디자인 시스템 Node는 원래 .nvmrc 24라 변화 없음. 확인할 것: release.yml은 0.2.1 태그 때 처음 검증됨(setup-node v7이 NODE_AUTH_TOKEN 더미 export를 없앤 것이 OIDC 배포에 영향 없는지)
- T68 Alert(2026-12-28): core getAlertClassName·getAlertAttrs, alert.css(feedback 토큰, 계약 변경 없음), Vue EdsAlert·React Alert(title 선택, 본문 slot·children, role 기본 danger→alert·나머지→status, none이면 속성 없음). Vue·React는 서브에이전트 2개 병렬. 테스트 core 88·vue 175·react 214, axe 0, parity 4건. reviewer 반영: live region은 처음 렌더 때 role이 있으면 안 읽힐 수 있어 core 주석·design.md에 사용법 추가, parity에 role 직접 지정 추가. 남은 것(낮음): 정적 안내가 기본 status라 live region이 됨(정책 유지), axe에 role 지정 경우 없음, gap 4px·line-height 1.5 고정값. 연습장 Notice·.lab-demo-alert 교체는 0.2.1 배포 뒤
- 2026-12-28 세션: Vue 연습장 실험 기록에 고민 과정 칸 추가(배너만, 나머지는 선택, ella-vue-lab `b389e8b`). 하네스 check-setup.mjs lint 경고 12개는 출처를 찾지 못하고 재현도 안 돼 할 일에서 뺌
- T67 progress 공개용 정리(2026-12-28): 끝난 할 일 체크(배포 방식·G·H·Trusted Publishing), 오래된 문장 수정, 할 일 줄 나눔, DS 컴포넌트 후보 추가, ADR 0006 항목 삭제(0009까지 작성)
- T58 DateInput: 브라우저 input type=date를 Input으로 감쌈(Vue는 EdsInput, React는 Input 재사용, core getDateInputClassName·DATE_INPUT_CLASS_NAME), label·helperText·errorMessage·hideLabel·size·rules·min·max, 값은 YYYY-MM-DD 문자열(Vue v-model, React value·onChange 이벤트). date-input.css는 조상 data-mode=dark면 color-scheme dark(달력 아이콘). 토큰 추가 없음. 테스트 core 79·vue 161·react 200. 미해결: 달력 팝업 모양·언어는 브라우저 몫, React onChange는 문자열이 아니라 이벤트(Input과 같게), color-scheme은 테마 CSS와 달리 다크 안 라이트 안 다크(3중 중첩)는 처리 안 함, 실제 브라우저에서 아이콘 대비 미확인
- T57 Table: 시맨틱 table(caption·thead·th scope=col), columns(key·header·align start|center|end·width)·rows, 셀 커스텀(Vue cell-<key> 슬롯 {row,value,index}·React column.render), caption 필수·hideCaption, emptyText(+Vue empty 슬롯), density default|compact, 데이터 행 hover(bg.subtle), end 열 고정폭 숫자, 가로 넘침은 래퍼 스크롤(role=region·tabindex=0·aria-label=caption). 토큰 추가 없음. 테스트 core 78·vue 155·react 193. 미해결: 래퍼가 넘치지 않아도 항상 탭 정지, 정렬·선택·페이지네이션 없음, 화면 확인 안 함
- T56 teal 라이트 흰 카드: ella-vue-lab 로그인 전 화면에서 "카드가 바탕과 구분이 안 된다"(bg.surface gray.50 #f4f5f7 vs canvas #e8eaed) → 사용자가 테마 수정 선택. teal 라이트 bg.surface·action.secondary.bg를 color.white로(T53 ella와 같은 방식). 다크는 그대로. teal 쓰는 화면 전체에 반영됨
- T54·T55 pack:local: react-lab 추가, ella-vue-lab 경로를 저장소 루트로
- T53 ella 라이트 대비·장식색: ELLAFI 라이트가 "아무것도 눈에 안 들어온다"(회색 위 회색, 포인트 색 부족) → 실제 화면 미리보기로 사용자 결정. 라이트 bg.surface·action.secondary.bg를 새 primitive color.white로, action.primary amber.500→800(hover·pressed 900)·text.onAction white, 그 때문에 danger 흰 글자 대비 미달(3.42) → danger red.700/800(teal과 같게). 계약 color.accent.decorative 추가(53→54, 장식 전용이라 대비 검사 제외, ella amber.500·teal teal.700/400), link.css 밑줄이 사용. 대비 104쌍 통과. reviewer 반영: secondary.bg 흰색, design.md 개수·decorative 설명. 남은 것: primary hover와 pressed가 같은 amber.900(더 진한 단계 없음) → T41
- T52 색 모드 기본값(defaultMode): career-hub가 저장값이 없을 때 시스템 대신 다크로 시작하도록. 우선순위 저장값 > defaultMode > system. core parseColorMode(raw, fallback)·getColorModeInitScript(defaultMode), React·Vue useColorMode({ defaultMode })·ColorModeToggle defaultMode·createColorModeInitScript(React는 /server에도). reviewer 반영: 초기화 스크립트에 들어가는 defaultMode를 세 값으로 검사(타입 없는 호출의 스크립트 주입 방지)·테스트. 남은 것(낮음): Vue는 모듈 공유 상태라 첫 호출의 defaultMode만 반영, SSR·parity 테스트에 defaultMode 경우 없음
- T51 ella 회색을 stone으로: career-hub 화면에서 "전체 톤이 차갑다"(푸른 회색 + 호박색 강조가 안 맞음) → 비교 화면(지금·중립·stone·sand)에서 사용자가 stone 선택. primitive color.stone 10단계(gray와 HSL 밝기 같게, 색상 30°·채도 10%)와 shadow.smStone·mdStone(stone.900 알파) 추가(86→98), ella light·dark의 gray 참조 14개씩 교체, teal은 gray 유지. 대비 104쌍 통과. reviewer: 라이트 그림자가 gray hex라 푸른 기가 남던 것 반영. 남은 것(검사 밖 짝, 원래부터 3:1 미만): 라이트 테두리 1.94·스켈레톤 1.25~1.38로 약간 낮아짐 → 스타일 정리(T41) 때 화면으로 확인. 이제 ella의 text.onAction은 stone.900
- T50 pack-local 스크립트(`pnpm pack:local <career-hub|ellafi|ella-vue-lab|all> [--install]`): 빌드 → 버전을 잠시 0.2.0-dev로 pack → 서비스 .ds-packs에 고정 이름(ella-ds-<pkg>.tgz)으로 복사, 서비스 package.json의 file: 경로를 고정 이름으로. --install은 lock 파일로 npm/pnpm을 고르고 tarball 경로를 직접 지정(같은 이름·버전이면 npm이 lock의 옛 해시로 캐시를 써서 새 tarball을 안 읽음). 처음에 npm 서비스(career-hub)에 pnpm install을 돌려 pnpm-lock이 생겼던 것을 지우고 고침. 개발 서버 실행 중 재설치하면 Next가 빈 패키지를 읽어 오류가 나므로 서버를 다시 켤 것
- T49 Link: 계약 color.text.link(52→53, ella amber.800/amber.400, teal teal.700/teal.400, 대비 쌍 104), core getLinkClassName·getLinkAttrs, link.css(tone default·muted·accent, underline hover·always·none, current는 muted에서만 진하게, accent는 굵게, 밑줄 1px은 action.primary.bg 빌림), React Link·linkClassName(/server에도), Vue EdsLink·linkClassName, external(새 탭·rel·숨긴 안내, externalHint로 문구 변경). 색은 비교 화면으로 사용자 결정(라이트에서 밝은 강조색 글자는 대비 불가 → 진한 강조색+굵게+얇은 밑줄). reviewer 반영: current가 accent에 묻히던 것, 안내 문구 다국어, Vue가 props 전체를 core에 넘기던 것, 임시 폴더 정리. 남은 것: default는 본문 링크로 쓰면 색으로 구분 안 됨(주석으로 용도 명시), radius·gap 하드코딩. career-hub에 적용(사이드바·메뉴·연락처·푸터·블로그 Read more), 서버 컴포넌트는 linkClassName을 /server에서 가져와야 함(T39와 같은 오류를 다시 겪음)
- T48 T35~T39 리뷰 반영: 대비 미달 수정(라이트 입력 테두리 gray.300→border.strong, 오류 테두리 red.500→600, 포커스 ella amber.800·teal teal.700, 체크박스 accent를 border.focus로), 대비 검사 96쌍(오류선·입력 테두리·회색 배경 위 포커스 추가, 제외 항목 주석), 테마 선택자 개선(다크 html 안의 [data-theme] 영역도 다크, 같은 요소에 data-mode="light"를 주면 라이트, :where()로 특이도 맞춤), App 다크 상속 테스트·axe 테스트, README /server 안내, design.md 갱신. 색은 비교 화면으로 사용자 확인
- 0.1.0 npm 배포(2026-12-11): @ella-ds org 생성, pnpm publish -r(core는 private라 제외). 2FA가 패스키 방식이라 `!` 명령(비대화형)에서는 실패, 일반 터미널에서 패키지마다 브라우저 승인. react는 승인 대기 중 0.0.0-stage 임시 버전이 latest로 보였다가 승인 뒤 0.1.0. npmjs.com 검색 반영은 늦지만 설치는 바로 됨. README에 0.x 안내 추가
- T47 nodenext 앱 타입 지원: 앱이 moduleResolution node16·nodenext이면 dist/types의 확장자 없는 상대 경로를 못 읽고, skipLibCheck가 켜져 있으면 조용히 any가 됨(T46 이전부터 있던 문제). 소스는 bundler 기준이라 그대로 두고, `scripts/fix-dist-types.mjs`(T46 스크립트 이름 변경)가 빌드 결과물의 상대 경로에 .js·/index.js·.vue.js를 붙이고 가리키는 선언이 없거나 확장자 없는 경로가 남으면 빌드 실패. 방법 B(소스 210곳에 .js)는 변경이 크고 .vue import에 못 써서 제외. 검증: pnpm pack tarball을 빈 앱에 풀어 nodenext·bundler 모두 core 타입(rules 등) 확인, libcheck 켠 nodenext에서 @ella-ds 경로 오류 0. reviewer: 중간 1건('.'·'..' 경로 누락) 반영, 나머지 낮음(declare module·require 형태 미지원, 주석 안 예시도 검사, .json import 시 빌드 실패)은 주석·현행 유지
- T46 npm 배포 준비(H 정리): css·tokens·vue·react 0.1.0, private 제거, repository(directory)·publishConfig public, react에 react-dom peer, 패키지별 README·LICENSE(MIT). core는 비공개 유지 결정(방법 (나)): 배포 .d.ts가 '@ella-ds/core'를 가리켜 설치한 앱에서 타입이 깨지므로, 빌드 끝에 core 선언을 dist/types/_core에 만들고 경로를 바꿈(`packages/core/tsconfig.types.json`). (가) core 공개는 core 빌드 추가·external 전환·버전 묶음·공개 API 부담이 있고, 나중에 (나)→(가)는 앱 영향이 작지만 (가)→(나)는 core를 직접 쓰는 앱이 깨져서 (나)로 시작. README 문제 정의·알려진 한계 문장 정리
- T36 색 대비 검사(check-contrast.mjs, 76쌍), T37 docs/design.md, T38 README 갱신. 목록 hover의 대비 미달을 고침
- T39 @ella-ds/react/server 진입점: buttonClassName·colorModeInitScript·rules를 "use client" 없이 제공. 이유: career-hub 적용 중 서버 컴포넌트(Hero)에서 buttonClassName을 호출하면 "client function을 서버에서 호출" 오류가 났음(ELLAFI는 클라이언트 컴포넌트에서만 써서 안 드러남). check-use-client가 server·공유 chunk의 지시어·react import 없음을 검사
- T40 소비 앱 적용: ELLAFI(feat/ella-ds, push됨, 6커밋)·ella-yoon-career-hub(feat/ella-ds, 로컬 3커밋, 빌드·화면 확인). 둘 다 로컬 tarball(file:.ds-packs) 의존이라 **병합 전에 배포 방식 전환 필요**(git 의존성/레지스트리). career-hub는 다크 고정(data-mode="dark"), 색 변수는 DS 토큰에 연결, 테스트 없음. 미확인: 한국어 페이지·블로그 화면, 색이 DS 값으로 달라진 정도(signal·up·down은 옅은 색으로 바뀜). ELLAFI의 .ds-packs는 T39 이전 tarball → 2026-12-24 두 앱 모두 npm ^0.2.0으로 바꿔 main에 병합
- T35 App(v-app 대체): 화면 전체 높이·배경(canvas)·글자색·글꼴을 토큰으로 정하는 루트 틀, theme prop은 data-theme로 전달. 라이트·다크는 html data-mode가 정함. 미해결: Vuetify의 레이아웃 기능(v-main·v-app-bar의 padding 계산, 스크롤 영역)은 대체하지 않음, 소비 Vue 앱에서 v-app을 실제로 걷어낸 시험은 안 함
- T34 Select: 브라우저 select 기반(키보드·모바일·스크린리더 동작을 브라우저가 맡음). options 배열·placeholder(값 빈 문자열의 비활성 옵션)·hideLabel·rules·Input과 같은 크기·오류 표시. 옵션 마크업 꾸미기·다중 선택 칩·검색은 지원 안 함(Vuetify v-select와 다른 점). Vue는 선택을 option selected로 그려 서버 렌더링 결과에도 선택이 남고 React와 출력이 같음. 미해결: placeholder 없이 modelValue가 ''이면 브라우저는 첫 옵션을 보여 주지만 값은 ''(placeholder를 쓰길 권장), 화살표는 CSS 선 두 개(아이콘 아님)
- T33 Form·rules: core Rule(true|메시지)·runRules·rules.required·minLength·maxLength·pattern(메시지는 호출하는 쪽이 정함, 빈 값은 required만 막음), Input·Textarea·Select에 rules(blur에서 검사, 한 번 검사한 뒤엔 입력마다 재검사, errorMessage 직접 지정이 우선), Form(noValidate, 제출 때 전부 검사해 오류를 한 번에 보여 주고 첫 실패 입력란에 포커스, 하나라도 실패하면 제출 막음, Vue는 validate() 노출). 미해결: v-form의 v-model(실시간 valid) 미지원, React에는 Form의 validate()를 부르는 방법이 없음(requestSubmit 사용), 필드 여러 개의 교차 검증 없음
- T32 Pagination: core getPaginationItems(첫·끝·현재 주변, 사이가 한 쪽이면 줄임표 대신 그 쪽)·clampPage, nav 이름 "페이지 이동", 현재 쪽 aria-current=page, 이전·다음은 아이콘 버튼(처음·끝에서 막힘), 줄임표는 aria-hidden, Vue v-model:page. 미해결: 항목 수가 일정하지 않아 끝에서 너비가 달라 보일 수 있음, 페이지 크기 선택은 없음
- T31 Overlay·Dialog: 포털로 body 끝에 그림(Vue Teleport·React createPortal), Esc·scrim 클릭으로 닫기 요청(persistent면 무시), 맨 위 층만 Esc 처리, 열린 동안 뒤 화면 스크롤 잠금(겹쳐도 마지막 층이 닫힐 때 복원), Dialog는 role=dialog·aria-modal·제목(필수)으로 이름·설명 연결, 열면 첫 포커스 요소로 이동(없으면 패널 자체), Tab 가두기, 닫으면 열기 전 위치로 포커스 복원, 계약 color.bg.scrim 추가(51→52). 리뷰 반영: Overlay 리스너가 부모 렌더링마다 다시 걸리던 것을 ref로 해결, Vue 다크 모드 watch가 첫 컴포넌트와 함께 멈추던 것을 effectScope로 분리, Vue Dialog 언마운트 포커스 복원. 미해결: 포커스가 body에 있을 때(요소 제거 후)는 Tab이 안 가둠, Vue title은 문자열만(슬롯 없음), 키보드로 닫은 뒤 포커스 복원은 jsdom 시뮬레이션으로만 확인, 실제 브라우저·스크린리더 확인은 안 함
- T28 보강(ELLAFI 2차): 같은 새 브랜치에서 Select 2곳(거래 쌍 선택·보유 토큰 정렬)을 DS Select로, 직접 만든 스왑 확인 모달을 DS Dialog로 교체(진행 중에는 persistent), 쓰지 않는 shadcn button·input·skeleton·select 삭제. 이 과정에서 DS 문제를 발견해 고침: React 번들에 Form(createContext)이 들어가면서 Next 서버 컴포넌트가 Badge만 import해도 "createContext only works in Client Components"로 500이 남 → 번들 맨 위에 "use client" 배너를 넣고 빌드가 확인(scripts/check-use-client.mjs). 화면 확인: 거래 페이지 Select, 대시보드 렌더링. 못 본 것: 스왑 모달(지갑 연결이 있어야 열림), 지갑 페이지, 다크 모드의 Select/Dialog
- T30 Icon·Spinner·Textarea·List(ListItem): Icon은 svg를 감싸는 틀(label 있으면 role=img, 없으면 aria-hidden, 아이콘 세트는 DS가 정하지 않음), Spinner는 role=status+aria-label(기본 "로딩 중"), reduced-motion이면 4배 느리게(완전 정지 안 함), 계약 motion.duration.spinner 추가(50→51, primitive motion.duration.spin 800ms), Textarea는 Input 클래스·a11y 재사용(label·helper·error·hideLabel), List는 ul·li, ListItem은 subtitle·prefix·suffix·active(aria-current)·disabled·href(항목 전체가 링크, 막힌 링크는 Button 규칙으로 href 제거). Vue·React axe·parity·단위 테스트 추가. 미해결: 눈으로 확인하지 않음(소비 앱에 아직 안 씀), List 키보드 탐색(화살표) 없음
- T29 다크 모드: core mode.ts(ColorMode light|dark|system, resolveColorMode, toggleColorMode, getColorModeInitScript — document·localStorage 없음), Vue·React useColorMode(저장·시스템 설정 구독·다른 탭 동기화, 저장소 막혀도 메모리로 동작, data-mode를 html에 씀)와 ColorModeToggle(Button 기반, aria-pressed), 첫 페인트 깜빡임용 colorModeInitScript. 다크 카드 그림자(primitive shadow.smDark·mdDark, 검정 알파 40%·60%)는 값만 정했고 화면으로 비교하지 않음. ELLAFI는 next-themes를 그대로 둠. 미해결: ColorModeToggle을 실제 화면에서 눈으로 확인하지 않음, SSR 첫 렌더는 항상 light(init 스크립트가 data-mode를 먼저 정하므로 화면은 맞지만 aria-pressed는 하이드레이션 뒤 맞춰짐)
- T28 소비 앱(ELLAFI) 적용 1차: ELLAFI 저장소(`../ellafi`, 새 브랜치 `feat/ella-ds`, 커밋·push 안 함, 변경은 작업 트리에 둠)에서 Button·Input·Card·Skeleton·Badge 교체. DS 쪽 추가: `buttonClassName` export(Link 같은 태그에 버튼 모양, core 규칙 공유, Vue·React), success 색(green 스케일 10단계, 계약 3개 47→50, light 700은 대비 5.13으로 직접 조정)과 Badge success, Input `hideLabel`(검색창 등 라벨을 시각적으로만 숨김). 연결: `pnpm pack` tarball(`.ds-packs/`, .git/info/exclude로 제외), globals.css에 레이어 순서·DS import, ELLAFI 기존 색 변수(--bg·--surface·--accent·--gain 등)를 DS 토큰(--eds-*)으로 연결, next-themes를 attribute ["class","data-mode"]로 두고 html에 data-theme=ella. 검증: ELLAFI lint(경고 2개는 기존)·tsc·vitest 35개·next build(WalletConnect projectId는 더미 값 필요, 기존 요구) 통과, 개발 서버에서 라이트·다크 전환과 레이아웃을 화면으로 확인, Skeleton shimmer(1.5s 무한)·aria-hidden·prefers-reduced-motion 규칙 적용을 계산된 스타일로 확인. 미해결: 목록·표처럼 가장자리까지 채우는 카드(최근 활동·보유 토큰·잔고·호가창)는 Card 본문 패딩 때문에 못 써서 기존 래퍼 유지(Card에 패딩 없는 옵션 필요), Select(pair-selector·보유 토큰 필터)와 직접 만든 모달(tx-confirm-modal)은 DS에 Dialog·Select가 생긴 뒤 교체(T28b), Toast는 로드맵에 없어 shadcn 유지, 네비게이션 Link는 그대로(Button href는 외부 링크에만), ELLAFI의 pnpm-lock이 pnpm 버전 차이로 크게 바뀜(커밋 전 확인), 로그인 필요 화면과 지갑 연결 후 화면은 보지 못함, ReducedMotion 실제 동작은 눈으로 못 봄
- T27 Skeleton(text·rect·circle, shimmer): 계약 3개 추가(color.bg.skeleton, color.bg.skeletonHighlight, motion.duration.skeleton) 44→47, primitive motion.duration.slow(1500ms) 추가 71→72. 장식이라 aria-hidden=true, 로딩 상태는 감싸는 영역에 앱이 aria-busy로 알림. animated 기본 true(Vue는 불리언 prop 기본이 false라 withDefaults로 명시), prefers-reduced-motion에서 정지, circle만 border-radius 50%(도형 정의라 토큰 없음). core getSkeletonStyle이 숫자→px 변환을 Vue·React에 공유, 직접 준 style이 크기보다 우선. parity normalize에 style 정규화 추가(Vue SSR은 style=""·끝 ; 출력). reviewer 반영: flex-shrink:0, parity에 className·style 케이스. 테스트 core 28·vue 52·react 73. 미해결: shimmer 애니메이션·reduced-motion은 jsdom에서 검증 불가라 T28 실제 화면에서 눈으로 확인할 것, skeleton/배경 대비가 낮음(라이트 1.27~1.40, 다크 1.45~1.72, 하이라이트/바탕 라이트 1.27)이라 화면 보고 조정, color.bg.skeleton이 bg.subtle과 같은 값이라 subtle 배경 위에서는 안 보임(의도 확인 필요), styleOf는 url(...)처럼 ; : 가 든 값은 못 다룸
- T26 Card: 계약 4개 추가(radius.card, size.card.padding, shadow.card.sm/md) 40→44. shadow는 기본 sm이고 none·md로 바꾸거나 끌 수 있음, divided(기본 꺼짐)로 header·footer 구분선, 영역마다 padding을 줘서 구분선이 가장자리까지 닿음. core getCardClassName, css card.css, Vue EdsCard(header·footer 슬롯)·React Card(header·footer props, false·null이면 영역 생략해 Vue와 맞춤). 대비: text.primary/bg.surface 라이트 17.71·다크 13.53, 테두리/배경은 2.02·2.65(3:1 미만, 글자 아님). reviewer 반영: React header=false 불일치, title Omit 제거, README·progress 갱신. 테스트 core 21·vue 45·react 63. 미해결: 다크에서 shadow가 라이트와 같은 값이라 거의 안 보임(다크용 shadow 값은 다크 모드 토글(T29) 때 화면으로 보면서 정하기로 함), header·footer에 배경을 주면 모서리가 border-radius 밖으로 나올 수 있음(overflow 미지정, 부작용이 있어 일부러 그대로 둠), CLAUDE.md 구조 설명이 Badge·Card를 반영하지 않음(사용자 결정 대기)
- T25 Badge(neutral·info·danger, 크기 하나): 계약 8개 추가(feedback.danger.bg, feedback.info.bg/text/border, radius.badge, size.badge.*) 32→40, success는 제외. core getBadgeClassName, css badge.css, Vue EdsBadge·React Badge. 대비는 axe가 jsdom에서 못 보므로 토큰 값으로 직접 계산: neutral은 text.secondary가 AA 미달(4.01·3.77)이라 text.primary로 변경(12.61·9.33), info 5.01+, danger 5.16+. 테스트 core 18·vue 39·react 54. 미해결: 대비를 빌드에서 자동 검사하는 스크립트 없음, Vue Badge는 BadgeProps를 export하지 않음, Badge 숫자 카운트 용도 미지원
- T24 CI 확인: ci.yml 주석에 react 반영, push 후 Actions 초록 체크 확인. 이후 push 뒤에는 gh로 결과까지 확인(gh 로그인 필요: `! gh auth login`)
- T23 Button 확장: `href`를 주면 `<a>`로 렌더링(링크 CTA용), `iconOnly`로 정사각 아이콘 버튼. 규칙은 core `getButtonLinkAttrs`에 두고 Vue·React가 공유. 막힌 링크는 href를 뺀다(`<a>`엔 disabled가 없고, href가 있으면 가운데 클릭·새 탭 열기를 click 핸들러로 못 막음) + role=link. disabled는 aria-disabled·포커스 없음, loading은 aria-busy·tabindex=0(loading 버튼처럼 포커스 유지). 링크는 `type`을 받지 않음(Vue·React 통일). reviewer 지적 반영(포커스, type 불일치, LinkButtonProps export, parity 공백). 테스트 core 16·vue 34·react 48. 미해결: iconOnly의 aria-label 강제 없음(주석 안내만), 정사각형은 패딩 근사(aspect-ratio 없음), `<Link>` 같은 다른 컴포넌트로 그리기(as/render)는 지원하지 않음, `href=""` 경계 테스트 없음
- T22 소비 앱 UI 조사(읽기 전용, Next 앱 두 개): 한 앱은 UI 라이브러리 없이 Tailwind 클래스만 쓰고 버튼처럼 보이는 것은 링크(`<a>`)뿐, 태그·배지 패턴이 반복됨. 다른 앱은 shadcn 컴포넌트 5종(Button은 ghost만, size sm·icon, Input, Skeleton, Select, Toast), 다크 모드는 `.dark` 클래스+next-themes라 DS의 `data-mode`와 연동 단계 필요. 결론: 실제 필요한 것은 Button 확장(href→`<a>`, 정사각 icon), Badge, Card, Skeleton, Input이고 Select·Dialog·Form은 Vuetify 대체용으로만 필요
- Vuetify 대체 로드맵: 소비 Vue 앱들에서 쓰는 Vuetify 컴포넌트(v-btn·v-icon·v-text-field·v-form·v-select·v-app, textarea·pagination·overlay·progress·list-item, dialog·card 등)를 집계. 1순위 Button·Input(완료), 2순위 Icon·Form·Textarea·Select, 3순위 Dialog·Overlay·Spinner·Pagination·Card, v-app(레이아웃 루트) 제거는 별도. 목표는 DS 번들에 Vuetify를 넣지 않고 대체 컴포넌트 전체를 DS로 만드는 것. 어림 소요(Vue 기준): Icon·Textarea·Spinner·Card·List item 각 0.5h, Overlay 1h, Pagination 1.5h, Form 1.5~2h(rules 대체 설계 결정 필요), Dialog 2~3h(포커스 트랩·ESC·aria-modal), Select 3~4h(listbox/combobox), v-app 제거 1~2h. 합계 약 12~16h, React 래퍼 포함 시 더 걸림
- T21 공존 가이드: docs/coexistence.md 추가. Tailwind 4.3.5를 임시 환경(저장소 밖)에 설치해 같은 페이지를 import 순서 3가지로 컴파일하고 Chrome 계산된 스타일로 비교. DS 먼저 → Tailwind base(preflight)가 DS를 덮어 버튼 배경 투명·입력창 스타일 사라짐, Tailwind 먼저 → 유틸리티(p-8)가 DS보다 약해 무시됨, 맨 위에서 `@layer theme, base, eds.reset, eds.tokens, eds.components, components, utilities;`로 순서를 명시하면 둘 다 정상. Vuetify 3은 `vuetify/styles`를 eds.reset 레이어로 import. Tailwind 토큰 어댑터는 호스트 교체 가능성을 해쳐 만들지 않기로 함(ADR 0008). Vuetify 앱에서 레이어 이동 전후 화면 3곳의 계산된 스타일(12개 선택자·15개 속성)을 해시로 비교해 전부 동일함을 확인. 미확인: 로그인이 필요한 화면, 다른 상태(hover·열린 select·다이얼로그), Next.js 앱 실제 적용, Tailwind 3
- T20 중립 테마: 기존 서비스용으로 만든 임시 테마를 공개 패키지에서 제거하고 teal(청록 #2A9D8F 기준, 라이트 중심, 둥글기 radius.base 8px)로 대체. primitive에 teal 10단계와 radius.base 추가(ella 출력은 바이트 동일). teal 스케일은 blue의 단계별 혼합 비율을 따라 계산(반올림 차이로 채널당 ±2). 대비는 직접 계산해 기준 이상(light 버튼 글자 5.78, dark 7.48, 포커스링 3.7 이상). 계약 32/32. build.mjs는 모든 테마를 메모리에서 먼저 만든 뒤 dist/themes를 비우고 쓴다(삭제한 테마의 낡은 산출물이 배포물에 섞이는 것 방지, 실패 시 dist가 비는 것도 방지)
- T19 타입 선언: vue는 vue-tsc, react는 tsc로 dist/types 생성, exports에 types 조건. core는 배포하지 않아 .d.ts가 core를 가리키면 앱에서 못 찾으므로 ButtonVariant·ControlSize를 vue·react에 각각 선언하고 types.test.ts(expectTypeOf)가 core와 같은지 컴파일 단계에서 검사(일부러 어긋나게 해서 실패 확인). vue-tsc가 TypeScript 7과 호환되지 않아 packages/vue에만 typescript 5.9를 둠(루트·react는 7). 복사본이 세 곳이라 네 번째 패키지가 생기면 공유 방식 재검토. Vite 8은 esbuild.jsx 옵션이 없고 tsconfig jsx를 읽음. 패키징 미리보기: tokens(dist/themes), css(src), vue·react(dist), core는 번들 포함이라 비배포(files에서 테스트 파일은 제외됨), vue dist/types에 내부 uid.d.ts 포함
- T18 React: packages/react(React 19 peer, Vite 라이브러리 빌드). core 함수로 Vue와 같은 규칙, ref는 props로(19), 사용자 aria-*를 덮지 않음(undefined 제거), 빈 prefix는 래퍼 미렌더. parity.test.tsx가 Vue·React를 서버 렌더링해 정규화(id는 등장 순서 번호, 빈 value만 제외) 후 비교(기본·variant·loading·에러·값·사용자 속성 포함). 18 지원은 검증하지 않아 peer를 ^19로 좁힘. 대상 앱 조사: Next 16·React 19·Tailwind 4 기반 앱 두 개(한쪽은 next-themes·zustand·shadcn 사용). Tailwind base 레이어의 reset이 eds 레이어를 덮을 수 있어 레이어 순서 명시 필요(T21에서 검증), 토큰 어댑터는 만들지 않기로 함
- T17 문서: README(문제 정의→구조→사용→결정→측정값→한계→개발→AI 활용)와 ADR 0001·0007·0008. 측정값은 직접 측정. 미검증: 한 화면 두 테마, Next RSC, 색 대비, CI 실행. ADR 번호 0002~0006은 기능 구현 때 작성
- T13 CI: .github/workflows/ci.yml(push·PR main, ubuntu, .nvmrc 24, pnpm install --frozen-lockfile → build → test, permissions contents: read, timeout 15분). GitHub에서 실제로 돌려 보지 않아 초록불은 미확인. 액션은 major 태그 고정(SHA 고정·concurrency는 후속)
- T14~T16 소비 Vue 앱(Vuetify 기반)에 시험 적용: 로그인 화면 한 곳의 Button·Input을 교체하고 앞뒤 화면을 비교. 변경량은 추가 10줄·삭제 7줄(+ Vuetify 공존용 CSS 8줄), 기존 테스트 227개·린트·빌드 통과. 발견: Vuetify의 레이어 밖 리셋(`* {padding:0}`, `button {background:transparent}`)이 `@layer` 안 DS를 덮어 `vuetify/styles`를 `layer(eds.reset)`로 옮겨 해결(공존용 임시 처방, 앱 CSS는 여전히 레이어 밖이라 넓은 선택자가 DS를 덮을 수 있음). EdsInput은 `v-model.trim` 수식어를 지원하지 않아 호출부에서 처리. 로컬 연결은 pnpm pack tarball 설치 방식이라 패키지 배포 전에는 앱의 package.json에 의존성을 선언할 수 없음(병합 전 해결 필요). 교훈: 다른 저장소는 상태를 확인하고, 동시 작업 가능성이 있으면 브랜치를 바꾸기 전에 물어볼 것
- T12 빌드: vue/dist/index.js(ESM). vue는 external(정규식), core는 번들 포함이라 devDependencies. CSS는 JS에 넣지 않고 @ella-ds/css/index.css, @ella-ds/tokens/themes/*.css로 따로 소비. exports는 import 조건, private 유지·publish 안 함
- T11 Vue Input: id는 uid 카운터(useId는 Vue 3.5+라 미사용, SSR 시 서버·클라이언트 id 불일치 가능). inheritAttrs:false로 $attrs를 input에 전달하되 a11y 값이 undefined이면 사용자의 aria-*를 덮지 않음. axe는 color-contrast 제외(jsdom 한계, 대비는 별도 검증 필요). 에러에 role=alert·aria-live는 미적용(동적 안내가 필요하면 후속). wrapper에는 class를 줄 수 없음
- T10 Vue Button: core 함수로 클래스·속성을 만들고 click을 emit 전에 차단(submit은 preventDefault). peer vue ^3.3.4(3.5에서만 테스트됨, 3.3 실검증 필요), jsdom은 Enter→click 변환을 안 해서 click으로 대신 검증. shims.d.ts는 props 타입을 잃으므로 vue-tsc 도입 때 교체. .eds-button:has() 아이콘 gap 8px은 하드코딩
- T9 core: 타입 검사에서 DOM을 막으려고 core tsconfig는 lib ES2022만 사용. loading은 aria-busy로 표현하고 클릭 차단은 isButtonBlocked로 프레임워크 핸들러가 판단(Enter·Space도 click을 만든다). 에러가 있으면 helperText를 대체. 루트 typescript 7·vitest 5 추가, 루트 test도 순차 실행. 아이콘 슬롯 CSS는 T10에서
- T8 primitive 참조 검사: `scripts/check-primitive-refs.mjs`, css build 연결, 루트 build 순차 실행. primitive·줄바꿈 var·접두사 없는 var·color-mix·hex 위반을 각각 넣어 실패 확인 후 원복. reviewer 지적 중 줄바꿈·접두사·색 함수 미탐 반영
- T7 css: `packages/css`(button.css variant 4×size 3, input.css, index.css 레이어 순서), tokens build 레이어 적용, 크기 토큰 9개. primitive·hex 직접 사용 0, 사용 변수 31개 모두 정의 확인. reviewer 지적 중 input disabled hover·busy 커서 반영, 나머지는 결정 사항에 기록. 화면 확인 미실시
- T6 두 번째 테마(당시 임시 테마): `themes/<이름>/{light,dark}.json`, build.mjs의 `:root` 처리(기본 테마만, `:where`)와 기본 테마 존재 검사. 대비 계산(글자 4.5 이상, 포커스 3 이상), reviewer 검토 후 지적 2건 반영·1건 기록. 이 테마는 T20에서 teal로 대체됨
- T5 계약 검사: `scripts/check-contract.mjs`(Node 기본 모듈만), tokens `build`에 연결, CLAUDE.md `scripts/` 목록에 추가. 토큰 삭제·빈 값·계약 중복·테마 폴더 없음은 실패, 오타 이름은 경고로 확인. reviewer 지적 반영(중복·빈 값·폴더 없음·경로 표시·자동 탐색), 나머지는 범위 밖으로 보류
- T4 테마 CSS 빌드: `packages/tokens/build.mjs`, build 스크립트 교체, style-dictionary 5.8.0 devDependency, `dist/` git 제외. 결과 `ella.css`는 light(`:root`)·dark(`[data-mode="dark"]`) 각 23개 변수(이후 계약 32개로 증가). reviewer 검토 통과
- T3 계약 + ella 테마: `contract.json`, `themes/ella/{light,dark}.json`. reviewer 검토 후 dark의 `border.default`를 gray.700→600으로 수정(`bg.subtle`과 같은 값이라 묻혔음). 계약 대조는 수동 확인이라 T5 전까지 빌드로 강제되지 않음
- T2 primitive 토큰: `packages/tokens/src/primitive.json` (color 40, space 9, radius 5, font 14, shadow 2, motion 3 = 71개). reviewer 검토 통과(지적 2건은 위 결정 사항에 보류로 기록)
- reviewer.md "볼 것"에 DS 규칙 추가 (primitive 직접 참조, core 금지 API, `eds-` 접두사, 계약 누락, CSS-in-JS·`@layer`, 테스트·axe)
- T1 저장소 뼈대: pnpm workspace, 루트 package.json(pnpm 버전 고정), tokens 패키지(빈 build), tsconfig.base.json, .nvmrc, docs/design.md 뼈대, CLAUDE.md·README.md 채움
- 저장소 clone, `.notes/` 제외, 템플릿 최신본 반영, `init-project --apply`, CHANGELOG.md 삭제, 로컬 git 계정 설정
