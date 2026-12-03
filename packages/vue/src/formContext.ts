import type { InjectionKey } from 'vue';

export interface FieldRegistration {
  // 규칙을 실행해 오류 표시를 갱신하고 통과 여부를 돌려준다
  validate: () => boolean;
  focus: () => void;
}

export interface FormContext {
  register: (field: FieldRegistration) => () => void;
}

export const formKey: InjectionKey<FormContext> = Symbol('eds-form');
