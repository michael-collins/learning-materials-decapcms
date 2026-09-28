<script setup lang="ts">
/** Pathway title block: what it is, who it's for, and whether it's ready. */
import type { PathwayData } from '~/composables/usePathwayData'

defineProps<{ pathway: PathwayData, eyebrow?: string }>()
</script>

<template>
  <header>
    <p class="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{{ eyebrow ?? 'Pathway' }}</p>
    <h1 class="mt-2 flex flex-wrap items-center gap-3 text-4xl font-bold tracking-tight">
      {{ pathway.title }}
      <InDevelopmentBadge v-if="pathway.placeholder" size="md" />
    </h1>
    <p v-if="pathway.description" class="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">{{ pathway.description }}</p>
    <p v-if="pathway.targetRole" class="mt-3 text-sm">
      <span class="text-muted-foreground">Leads toward:</span> <span class="font-medium">{{ pathway.targetRole }}</span>
    </p>
  </header>
</template>
