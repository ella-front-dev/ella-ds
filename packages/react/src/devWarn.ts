declare const process: { env: { NODE_ENV?: string } };

// 개발 모드에서만 경고한다. 앱 번들러가 process.env.NODE_ENV를 "production"으로 치환하면 아래 조건이 상수가 되어 사라진다
// 치환되지 않았고 process도 없으면(브라우저 직접 로드) ReferenceError가 나므로 잡고 경고한다
export function devWarn(message: string): void {
  try {
    if (process.env.NODE_ENV === 'production') return;
  } catch {
    // process가 없는 환경: 개발 모드로 본다
  }
  console.warn(message);
}
