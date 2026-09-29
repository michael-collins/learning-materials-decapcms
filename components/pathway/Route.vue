<script setup lang="ts">
/**
 * The route through a pathway, whatever state it's in: modules (with a
 * level switcher for multi-level pathways, as a list or a level matrix),
 * the legacy specializations of a pathway without an outline (including
 * archived snapshots from before outlines), or a note that it hasn't been
 * written yet.
 */
import type { Level } from '~/composables/useOutlineResolver'
import type { PathwayData } from '~/composables/usePathwayData'

const props = withDefaults(defineProps<{
  pathway: PathwayData
  display?: 'list' | 'matrix'
}>(), { display: 'list' })

// Filtering happens after mount: prerendered pages can't vary by query string
const level = ref<Level | null>(null)
const multiLevel = computed(() => props.pathway.levels.length > 1)
</script>

<template>
  <div>
    <template v-if="pathway.modules.length">
      <PathwayLevelMatrix v-if="display === 'matrix' && multiLevel" :modules="pathway.modules" :levels="pathway.levels" />
      <template v-else>
        <div v-if="multiLevel" class="mb-4 flex flex-wrap items-center gap-3">
          <PathwayLevelSwitcher v-model="level" :levels="pathway.levels" />
          <p class="text-sm text-muted-foreground">Items without a level are part of every level.</p>
        </div>
        <PathwayModuleOutline :modules="pathway.modules" :level="level" />
      </template>
    </template>

    <div v-else class="rounded-lg border border-dashed p-5">
      <!-- An archived snapshot from before the pathway had an outline -->
      <template v-if="pathway.archivedVersion">
        <p class="font-medium">This version has no modules.</p>
        <p v-if="pathway.specializations.length" class="mt-1 text-sm text-muted-foreground">It was organized by specialization:</p>
      </template>
      <template v-else>
        <p class="font-medium">This pathway is still being planned.</p>
        <p class="mt-1 text-sm text-muted-foreground">
          Its modules haven't been written yet.
          <template v-if="pathway.specializations.length">These specializations show the areas it will cover:</template>
        </p>
      </template>
      <ul v-if="pathway.specializations.length" class="mt-3 space-y-1.5">
        <li v-for="s in pathway.specializations" :key="s.slug" class="text-sm">
          <NuxtLink :to="`/specializations/${s.slug}`" class="font-medium text-primary hover:underline">{{ s.title || s.slug }}</NuxtLink>
        </li>
      </ul>
    </div>
  </div>
</template>
