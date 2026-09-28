<script setup lang="ts">
/**
 * A pathway's modules and their items, optionally filtered to one level
 * (untagged items apply at every level).
 */
import { filterModulesByLevel, type Level, type ResolvedModule } from '~/composables/useOutlineResolver'

const props = withDefaults(defineProps<{
  modules: ResolvedModule[]
  level?: Level | null
  numbered?: boolean
}>(), { level: null, numbered: true })

const visible = computed(() => filterModulesByLevel(props.modules, props.level))
</script>

<template>
  <ol class="space-y-4">
    <li v-for="(mod, i) in visible" :key="mod.title" class="rounded-lg border bg-card">
      <div class="flex items-baseline gap-3 border-b px-4 py-3">
        <span v-if="numbered" class="font-mono text-xs text-muted-foreground">{{ String(i + 1).padStart(2, '0') }}</span>
        <h3 class="font-semibold">{{ mod.title }}</h3>
        <span class="ml-auto text-xs text-muted-foreground">{{ mod.items.length }} {{ mod.items.length === 1 ? 'item' : 'items' }}</span>
      </div>
      <div class="divide-y px-4">
        <PathwayOutlineItemRow v-for="item in mod.items" :key="`${item.title}-${item.href}`" :item="item" :show-level="!level" />
      </div>
    </li>
  </ol>
</template>
