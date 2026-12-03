import { createContext } from 'react';

export interface FieldRegistration {
  // 규칙을 실행해 오류 표시를 갱신하고 통과 여부를 돌려준다
  validate: () => boolean;
  focus: () => void;
}

export interface FormContextValue {
  register: (field: FieldRegistration) => () => void;
}

export const FormContext = createContext<FormContextValue | null>(null);
