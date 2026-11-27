import type { ButtonVariant as CoreButtonVariant, ControlSize as CoreControlSize } from '@ella-ds/core';
import { describe, expectTypeOf, it } from 'vitest';
import type { ButtonVariant, ControlSize } from './types';

// 타입 검사(vue-tsc --noEmit)가 이 파일에서 두 타입이 같은지 확인한다. core가 바뀌면 빌드가 실패한다
describe('공개 타입이 core와 같다', () => {
  it('ButtonVariant', () => {
    expectTypeOf<ButtonVariant>().toEqualTypeOf<CoreButtonVariant>();
  });
  it('ControlSize', () => {
    expectTypeOf<ControlSize>().toEqualTypeOf<CoreControlSize>();
  });
});
