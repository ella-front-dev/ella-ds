<script setup lang="ts">
import { provide } from 'vue';
import { formKey } from './formContext';
import type { FieldRegistration } from './formContext';

// 제출할 때 안에 있는 EdsInput·EdsTextarea의 rules를 모두 검사한다. 하나라도 실패하면 submit을 보내지 않고 첫 실패 입력란으로 포커스를 옮긴다.
// 브라우저 기본 검증은 끄고(novalidate) rules가 대신한다
const emit = defineEmits<{ submit: [event: SubmitEvent] }>();

const fields = new Set<FieldRegistration>();
provide(formKey, {
  register(field) {
    fields.add(field);
    return () => fields.delete(field);
  },
});

// 모든 입력란을 검사하고 통과 여부를 돌려준다 (ref로 직접 부를 수 있다)
function validate(): boolean {
  // 실패해도 모든 입력란의 오류를 한 번에 보여 주려고 전부 실행한다
  const results = [...fields].map((field) => ({ field, valid: field.validate() }));
  const firstInvalid = results.find((r) => !r.valid);
  firstInvalid?.field.focus();
  return !firstInvalid;
}

function onSubmit(event: SubmitEvent) {
  if (!validate()) {
    event.preventDefault();
    return;
  }
  emit('submit', event);
}

defineExpose({ validate });
</script>

<template>
  <form novalidate @submit="onSubmit"><slot /></form>
</template>
