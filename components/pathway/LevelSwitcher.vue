<script setup lang="ts">
/**
 * Choose which level of a pathway to view. "All levels" shows every item
 * with its level chip. Use v-model; null means all levels.
 */
import type { Level } from '~/composables/useOutlineResolver'

const props = defineProps<{ levels: string[] }>()
const model = defineModel<Level | null>({ default: null })

const options = computed(() => [
  { value: null, label: 'All levels' },
  ...props.levels.map(l => ({ value: l as Level, label: l })),
])
</script>

<template>
  <div class="inline-flex flex-wrap gap-1 rounded-lg border bg-muted/40 p-1" role="radiogroup" aria-label="Level">
    <button
      v-for="opt in options"
      :key="opt.label"
      type="button"
      role="radio"
      :aria-checked="model === opt.value"
      class="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      :class="model === opt.value ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'"
      @click="model = opt.value"
    >
      <PathwayLevelChip v-if="opt.value" :level="opt.value" class="border-0 bg-transparent px-0" />
      <template v-else>{{ opt.label }}</template>
    </button>
  </div>
</template>
