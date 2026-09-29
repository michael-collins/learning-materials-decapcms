<script setup lang="ts">
/** A pathway on the /pathways index. `featured` is the larger "Start here" card. */
import { ArrowRight } from 'lucide-vue-next'
import type { PathwayListItem } from '~/composables/usePathwayData'

defineProps<{ pathway: PathwayListItem, featured?: boolean }>()
</script>

<template>
  <NuxtLink
    :to="`/pathways/${pathway.slug}`"
    class="group flex h-full flex-col rounded-lg border bg-card transition-colors hover:border-primary/50"
    :class="featured ? 'p-6 sm:p-8' : 'p-5'"
  >
    <div class="flex flex-wrap items-center gap-2">
      <h3 class="font-semibold tracking-tight group-hover:text-primary" :class="featured ? 'text-2xl' : 'text-lg'">
        {{ pathway.title }}
      </h3>
      <InDevelopmentBadge v-if="pathway.placeholder" />
    </div>
    <p v-if="pathway.description" class="mt-2 text-sm text-muted-foreground" :class="featured ? 'max-w-2xl text-base' : 'line-clamp-3'">
      {{ pathway.description }}
    </p>
    <div class="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-xs text-muted-foreground">
      <span v-if="pathway.courses.length">{{ pathway.courses.join(' or ') }}</span>
      <span v-if="pathway.levels.length" class="flex flex-wrap gap-1">
        <PathwayLevelChip v-for="l in pathway.levels" :key="l" :level="l" />
      </span>
      <span v-else-if="!pathway.placeholder">One level</span>
      <span v-if="pathway.targetRole">Leads toward {{ pathway.targetRole }}</span>
      <ArrowRight class="ml-auto h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
    </div>
  </NuxtLink>
</template>
