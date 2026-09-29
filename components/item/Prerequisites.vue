<script setup lang="ts">
/** What to do first: an item's typed prerequisites, linked (missing ones as plain text). */
import type { ResolvedPrerequisite } from '~/composables/useOutlineResolver'

defineProps<{ prerequisites: ResolvedPrerequisite[] }>()
</script>

<template>
  <div v-if="prerequisites.length" class="text-sm">
    <p class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Before you start</p>
    <ul class="mt-2 space-y-1">
      <li v-for="p in prerequisites" :key="p.url">
        <NuxtLink v-if="!p.missing" :to="p.url" class="font-medium text-primary hover:underline">{{ p.title }}</NuxtLink>
        <span v-else class="font-medium">{{ p.title }}</span>
        <span class="text-muted-foreground"> · {{ p.type }}</span>
      </li>
    </ul>
  </div>
</template>
