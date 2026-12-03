import { useMemo, useRef } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { FormContext } from './FormContext';
import type { FieldRegistration } from './FormContext';

export type FormProps = ComponentPropsWithRef<'form'>;
type SubmitEvent = Parameters<NonNullable<FormProps['onSubmit']>>[0];

// 제출할 때 안에 있는 Input·Textarea의 rules를 모두 검사한다. 하나라도 실패하면 제출을 막고 첫 실패 입력란으로 포커스를 옮긴다.
// 브라우저 기본 검증은 끄고(noValidate) rules가 대신한다
export function Form({ onSubmit, ...rest }: FormProps) {
  const fields = useRef(new Set<FieldRegistration>());
  const context = useMemo(
    () => ({
      register: (field: FieldRegistration) => {
        fields.current.add(field);
        return () => {
          fields.current.delete(field);
        };
      },
    }),
    [],
  );

  const handleSubmit = (event: SubmitEvent) => {
    // 실패해도 모든 입력란의 오류를 한 번에 보여 주려고 전부 실행한다
    const results = [...fields.current].map((field) => ({ field, valid: field.validate() }));
    const firstInvalid = results.find((r) => !r.valid);
    if (firstInvalid) {
      event.preventDefault();
      firstInvalid.field.focus();
      return;
    }
    onSubmit?.(event);
  };

  return (
    <FormContext.Provider value={context}>
      <form noValidate {...rest} onSubmit={handleSubmit} />
    </FormContext.Provider>
  );
}
