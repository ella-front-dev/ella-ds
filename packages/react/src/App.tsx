import type { ComponentPropsWithRef } from 'react';
import { getAppClassName } from '@ella-ds/core';

export interface AppProps extends ComponentPropsWithRef<'div'> {
  // 이 영역에 적용할 테마 이름 (data-theme). 안 주면 문서 전체의 테마를 따른다
  theme?: string;
}

// 앱 맨 바깥에 한 번 둔다 (Vuetify의 v-app을 대신한다). 라이트·다크는 <html data-mode>가 정한다
// data-theme 속성을 직접 넘기면 rest가 뒤에 펼쳐져 theme prop보다 우선한다
export function App({ theme, className, ...rest }: AppProps) {
  return <div data-theme={theme} {...rest} className={[getAppClassName(), className].filter(Boolean).join(' ')} />;
}
