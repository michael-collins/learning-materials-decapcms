<script setup lang="ts">
/** The pathway's markdown body (who it's for, career outcomes…), styled like other content pages. */
import { themes } from '~/composables/useBookTheme'

defineProps<{ doc: any }>()

const proseClass = themes.default.content.proseClass
</script>

<template>
  <ContentRenderer v-if="doc?.body" :value="doc" :class="proseClass" class="max-w-none" />
</template>
