<script setup lang="ts">
/**
 * Where an item sits: the lessons and pathways that include it (with the
 * module it's filed under and its place in the order), or a lesson's place
 * in its course.
 */
import { BookOpen, GraduationCap, Route } from 'lucide-vue-next'
import type { ItemContext } from '~/composables/useItemData'

defineProps<{ contexts: ItemContext[] }>()

const icons = { lesson: BookOpen, course: GraduationCap, pathway: Route }

const where = (c: ItemContext) =>
  c.kind === 'course'
    ? `Lesson ${c.position} of ${c.total}`
    : [c.group, `${c.position} of ${c.total}`].filter(Boolean).join(' · ')
</script>

<template>
  <div v-if="contexts.length" class="text-sm">
    <p class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Part of</p>
    <ul class="mt-2 space-y-1.5">
      <li v-for="c in contexts" :key="`${c.kind}-${c.title}`" class="flex items-start gap-2">
        <component :is="icons[c.kind]" class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span class="min-w-0">
          <NuxtLink v-if="c.url" :to="c.url" class="font-medium text-primary hover:underline">{{ c.title }}</NuxtLink>
          <span v-else class="font-medium">{{ c.title }}</span>
          <span class="text-muted-foreground"> · {{ where(c) }}</span>
        </span>
      </li>
    </ul>
  </div>
</template>
