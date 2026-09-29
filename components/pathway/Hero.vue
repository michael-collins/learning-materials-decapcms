<script setup lang="ts">
/**
 * Pathway title block: what it is, who it's for, whether it's ready, and
 * (for an archived snapshot) which version you're looking at.
 */
import type { PathwayData } from '~/composables/usePathwayData'

defineProps<{ pathway: PathwayData, eyebrow?: string }>()

// The same page without ?version=, so an embed stays an embed
const route = useRoute()
</script>

<template>
  <header>
    <p class="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{{ eyebrow ?? 'Pathway' }}</p>
    <h1 class="mt-2 flex flex-wrap items-center gap-3 text-4xl font-bold tracking-tight">
      {{ pathway.title }}
      <InDevelopmentBadge v-if="pathway.placeholder" size="md" />
    </h1>
    <p
      v-if="pathway.archivedVersion"
      class="mt-3 inline-flex flex-wrap items-center gap-x-2 rounded-md border border-border bg-muted/50 px-3 py-1.5 text-sm"
    >
      <span>You're viewing archived version {{ pathway.archivedVersion }}.</span>
      <NuxtLink :to="route.path" class="font-medium text-primary hover:underline">See the latest version</NuxtLink>
    </p>
    <p v-if="pathway.description" class="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">{{ pathway.description }}</p>
    <p v-if="pathway.targetRole" class="mt-3 text-sm">
      <span class="text-muted-foreground">Leads toward:</span> <span class="font-medium">{{ pathway.targetRole }}</span>
    </p>
  </header>
</template>
