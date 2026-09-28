<script setup lang="ts">
/**
 * The practical facts a student needs before choosing a pathway: which
 * course it runs in, how long, at what levels, and what comes first.
 */
import type { PathwayData } from '~/composables/usePathwayData'

const props = withDefaults(defineProps<{ pathway: PathwayData, layout?: 'row' | 'stack' }>(), { layout: 'row' })

// No levels means one level, unless the pathway is still being planned
const levelsText = computed(() => {
  if (props.pathway.levels.length) return null
  return props.pathway.placeholder && !props.pathway.modules.length ? 'To be decided' : 'One level'
})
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
      <dd v-if="pathway.prerequisites.length" class="mt-1">
        <template v-for="(p, i) in pathway.prerequisites" :key="p.url">
          <span v-if="i > 0">, </span>
          <NuxtLink :to="p.url" class="font-medium text-primary hover:underline">{{ p.title }}</NuxtLink>
        </template>
        <p class="text-muted-foreground">In DART 203 or your first run of DART 303</p>
      </dd>
      <dd v-else class="mt-1">
        <span class="font-medium">Nothing — start here</span>
        <p class="text-muted-foreground">Every other pathway builds on this one</p>
      </dd>
    </div>
  </dl>
</template>
