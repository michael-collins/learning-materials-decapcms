<script setup lang="ts">
/**
 * How to test out of a pathway: ask the instructor, and show work that
 * meets these criteria. (Nothing on the site enforces it.)
 */
import { CircleCheck } from 'lucide-vue-next'

defineProps<{ criteria: string[] }>()
</script>

<template>
  <section v-if="criteria.length" class="rounded-lg border border-dashed p-5">
    <h2 class="font-semibold">Already know this?</h2>
    <p class="mt-1 text-sm text-muted-foreground">
      You can ask your instructor to test out. You'll need to show work that meets these criteria:
    </p>
    <ul class="mt-4 grid gap-2 sm:grid-cols-2">
      <li v-for="c in criteria" :key="c" class="flex items-start gap-2 text-sm">
        <CircleCheck class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span>{{ c }}</span>
      </li>
    </ul>
  </section>
</template>
