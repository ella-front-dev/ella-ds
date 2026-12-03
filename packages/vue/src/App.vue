<script setup lang="ts">
import { getAppClassName } from '@ella-ds/core';

// 이 영역에 적용할 테마 이름 (data-theme). 안 주면 문서 전체의 테마를 따른다
defineProps<{ theme?: string }>();
// 앱 맨 바깥에 한 번 둔다 (Vuetify의 v-app을 대신한다). 라이트·다크는 <html data-mode>가 정한다
const className = getAppClassName();
</script>

<template>
  <div :class="className" :data-theme="theme"><slot /></div>
</template>
