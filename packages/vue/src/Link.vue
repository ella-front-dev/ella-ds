<script setup lang="ts">
import { computed } from 'vue';
import { EXTERNAL_LINK_HINT, getLinkAttrs, getLinkClassName } from '@ella-ds/core';
import type { LinkTone, LinkUnderline } from './types';

const props = withDefaults(
  defineProps<{
    href: string;
    tone?: LinkTone;
    underline?: LinkUnderline;
    // 현재 페이지면 aria-current="page"
    current?: boolean;
    // 외부 링크: 새 탭으로 열고 rel을 붙이며 "새 탭에서 열림"을 스크린리더에 알린다
    external?: boolean;
    // 새 탭 안내 문구(다국어 서비스용). 기본 "(새 탭에서 열림)"
    externalHint?: string;
  }>(),
  { tone: 'default', underline: 'hover', current: false, external: false, externalHint: EXTERNAL_LINK_HINT },
);

const className = computed(() => getLinkClassName({ tone: props.tone, underline: props.underline, current: props.current }));
const attrs = computed(() => getLinkAttrs({ external: props.external, current: props.current }));
</script>

<template>
  <a v-bind="attrs" :href="href" :class="className"><slot /><template v-if="external">{{ ' ' }}<span class="eds-link__hint">{{ externalHint }}</span></template></a>
</template>
