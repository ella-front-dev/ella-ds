import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Ref } from 'react';
import { runRules } from '@ella-ds/core';
import { FormContext } from './FormContext';
import type { Rule } from './types';

// Input·Textarea가 같이 쓰는 검증 로직. 입력란이 떠날 때(blur) 검사하고, 한 번 검사한 뒤에는 입력할 때마다 다시 검사한다.
// <Form> 안에 있으면 제출할 때 함께 검사된다. errorMessage를 직접 주면 그것이 우선한다
export function useFieldValidation<T extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>({
  rules,
  errorMessage,
  userRef,
}: {
  rules?: readonly Rule[];
  errorMessage?: string;
  userRef?: Ref<T>;
}) {
  const form = useContext(FormContext);
  const elementRef = useRef<T | null>(null);
  const rulesRef = useRef(rules);
  rulesRef.current = rules;
  const touchedRef = useRef(false);
  const [ruleError, setRuleError] = useState<string | undefined>();

  const validate = useCallback(() => {
    touchedRef.current = true;
    const message = runRules(elementRef.current?.value ?? '', rulesRef.current);
    setRuleError(message);
    return message === undefined;
  }, []);

  useEffect(() => form?.register({ validate, focus: () => elementRef.current?.focus() }), [form, validate]);

  const setRef = useCallback(
    (node: T | null) => {
      elementRef.current = node;
      if (typeof userRef === 'function') userRef(node);
      else if (userRef) (userRef as { current: T | null }).current = node;
    },
    [userRef],
  );

  return {
    setRef,
    error: errorMessage ?? ruleError,
    onBlur: () => {
      if (rulesRef.current?.length) validate();
    },
    onChange: () => {
      if (touchedRef.current) validate();
    },
  };
}
