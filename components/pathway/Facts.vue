<script setup lang="ts">
/**
 * The practical facts a student needs before choosing a pathway: which
 * course it runs in, how long, at what levels, and what comes first.
 */
import { FOUNDATIONS_SLUG, type PathwayData } from '~/composables/usePathwayData'

const props = withDefaults(defineProps<{ pathway: PathwayData, layout?: 'row' | 'stack' }>(), { layout: 'row' })

// No levels means one level, unless the pathway is still being planned
const levelsText = computed(() => {
  if (props.pathway.levels.length) return null
  return props.pathway.placeholder && !props.pathway.modules.length ? 'To be decided' : 'One level'
})

const hasPrerequisites = computed(() => props.pathway.prerequisites.length > 0 || props.pathway.prerequisiteNotes.length > 0)
const requiresFoundations = computed(() => props.pathway.prerequisites.some(p => p.url === `/pathways/${FOUNDATIONS_SLUG}`))
</script>

<template>
  <dl
    class="grid gap-x-8 gap-y-4 text-sm"
    :class="layout === 'row' ? 'sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1'"
  >
    <div>
      <dt class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Course</dt>
      <dd class="mt-1 font-medium">{{ pathway.courses.join(' or ') || '—' }}</dd>
    </div>
    <div>
      <dt class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Length</dt>
      <dd class="mt-1 font-medium">One course run</dd>
      <dd class="text-muted-foreground">6 or 15 weeks, same credits</dd>
    </div>
    <div>
      <dt class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Levels</dt>
      <dd class="mt-1 flex flex-wrap gap-1.5">
        <span v-if="levelsText" class="font-medium">{{ levelsText }}</span>
        <PathwayLevelChip v-for="l in pathway.levels" :key="l" :level="l" />
      </dd>
    </div>
    <div>
      <dt class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Before you start</dt>
      <dd v-if="hasPrerequisites" class="mt-1">
        <template v-for="(p, i) in pathway.prerequisites" :key="p.url">
          <span v-if="i > 0">, </span>
          <span v-if="p.missing" class="font-medium">{{ p.title }}</span>
          <NuxtLink v-else :to="p.url" class="font-medium text-primary hover:underline">{{ p.title }}</NuxtLink>
        </template>
        <p v-if="requiresFoundations" class="text-muted-foreground">In DART 203 or your first run of DART 303</p>
        <ul v-if="pathway.prerequisiteNotes.length" :class="{ 'mt-1': pathway.prerequisites.length }">
          <li v-for="note in pathway.prerequisiteNotes" :key="note" class="font-medium">{{ note }}</li>
        </ul>
      </dd>
      <dd v-else class="mt-1">
        <span class="font-medium">Nothing — start here</span>
        <p v-if="pathway.slug === FOUNDATIONS_SLUG" class="text-muted-foreground">Every other pathway builds on this one</p>
      </dd>
    </div>
  </dl>
</template>
