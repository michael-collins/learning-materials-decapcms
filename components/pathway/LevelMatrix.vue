<script setup lang="ts">
/**
 * Modules as rows, levels as columns: shows at a glance how a pathway
 * changes by level. Items without a level span every column.
 */
import type { ResolvedModule } from '~/composables/useOutlineResolver'

const props = defineProps<{ modules: ResolvedModule[], levels: string[] }>()

const rows = computed(() => props.modules.map(m => ({
  title: m.title,
  shared: m.items.filter(i => !i.level),
  byLevel: props.levels.map(l => m.items.filter(i => i.level === l)),
})))
</script>

<template>
  <div class="overflow-x-auto rounded-lg border">
    <table class="w-full min-w-[720px] border-collapse text-sm">
      <thead>
        <tr class="border-b bg-muted/40">
          <th class="w-48 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Module</th>
          <th v-for="l in levels" :key="l" class="px-4 py-3 text-left">
            <PathwayLevelChip :level="l" />
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.title" class="border-b align-top last:border-0">
          <th scope="row" class="px-4 py-3 text-left font-semibold">{{ row.title }}</th>
          <td v-if="row.shared.length && row.byLevel.every(c => !c.length)" :colspan="levels.length" class="px-4 py-1">
            <div class="divide-y">
              <PathwayOutlineItemRow v-for="item in row.shared" :key="item.title" :item="item" :show-level="false" />
            </div>
          </td>
          <template v-else>
            <td v-for="(cell, ci) in row.byLevel" :key="ci" class="px-4 py-1">
              <div class="divide-y">
                <PathwayOutlineItemRow v-for="item in [...row.shared, ...cell]" :key="item.title" :item="item" :show-level="false" />
              </div>
            </td>
          </template>
        </tr>
      </tbody>
    </table>
  </div>
</template>
