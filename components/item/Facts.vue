<script setup lang="ts">
/** Key facts about an item (course, time, difficulty…), as a row or a stacked sidebar list. */
import type { ItemFact } from '~/composables/useItemData'

withDefaults(defineProps<{ facts: ItemFact[], layout?: 'row' | 'stack' }>(), { layout: 'row' })
</script>

<template>
  <dl
    v-if="facts.length"
    class="grid gap-x-8 gap-y-4 text-sm"
    :class="layout === 'row' ? 'grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]' : 'grid-cols-1'"
  >
    <div v-for="f in facts" :key="f.label">
      <dt class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{{ f.label }}</dt>
      <dd class="mt-1 font-medium">
        <NuxtLink v-if="f.to" :to="f.to" class="text-primary hover:underline">{{ f.value }}</NuxtLink>
        <template v-else>{{ f.value }}</template>
      </dd>
      <dd v-if="f.hint" class="text-muted-foreground">{{ f.hint }}</dd>
    </div>
  </dl>
</template>
