// useId는 Vue 3.5부터라 3.3을 지원하려고 카운터를 쓴다. SSR에서는 서버·클라이언트 id가 어긋날 수 있다 (Next/Nuxt 대응 시 재검토)
let counter = 0;
export const nextUid = (prefix: string) => `${prefix}-${++counter}`;
