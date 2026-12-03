import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue';
import type { Ref } from 'vue';
import { runRules } from '@ella-ds/core';
import { formKey } from './formContext';
import type { Rule } from './types';

// Input·Textarea가 같이 쓰는 검증 로직. 입력란을 떠날 때(blur) 검사하고, 한 번 검사한 뒤에는 입력할 때마다 다시 검사한다.
// <EdsForm> 안에 있으면 제출할 때 함께 검사된다. errorMessage를 직접 주면 그것이 우선한다
export function useFieldValidation({
  rules,
  errorMessage,
  element,
  getValue,
}: {
  rules: () => readonly Rule[] | undefined;
  errorMessage: () => string | undefined;
  element: Ref<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null>;
  getValue: () => string;
}) {
  const form = inject(formKey, null);
  const ruleError = ref<string | undefined>();
  let touched = false;

  function validate() {
    touched = true;
    const message = runRules(getValue(), rules());
    ruleError.value = message;
    return message === undefined;
  }

  let unregister: (() => void) | undefined;
  onMounted(() => {
    unregister = form?.register({ validate, focus: () => element.value?.focus() });
  });
  onBeforeUnmount(() => unregister?.());

  return {
    error: computed(() => errorMessage() ?? ruleError.value),
    onBlur: () => {
      if (rules()?.length) validate();
    },
    onInput: () => {
      if (touched) validate();
    },
    validate,
  };
}
