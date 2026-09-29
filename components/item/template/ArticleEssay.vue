<script setup lang="ts">
/**
 * Template "essay" (articles). Long-form reading: a comfortable measure and
 * size, the byline and reading time up top, and "On this page" beside
 * pieces with three or more sections (folded above the text on smaller
 * screens). Where it sits and the next thing to read come after.
 */
import type { ItemData } from '~/composables/useItemData'

const props = defineProps<{ item: ItemData }>()

const sections = computed(() => props.item.headings.filter(h => h.depth === 2))
const showToc = computed(() => sections.value.length >= 3)
</script>

<template>
  <div>
    <ItemHero :item="item" byline />
    <ItemContext v-if="item.contexts.length" class="mt-6" :contexts="item.contexts" />
    <ItemPrerequisites class="mt-6" :prerequisites="item.prerequisites" />
    <ItemAttachments class="mt-6 max-w-xl" :attachments="item.attachments" />

    <details v-if="showToc" class="mt-8 rounded-lg border px-4 py-3 xl:hidden">
      <summary class="cursor-pointer text-sm font-medium">On this page</summary>
      <ItemToc class="mt-3" :headings="sections" title="" />
    </details>

    <div class="mt-10 grid gap-12" :class="{ 'xl:grid-cols-[minmax(0,1fr)_14rem]': showToc }">
      <ItemBody class="max-w-[68ch]" :doc="item.doc" size="lg" />
      <aside v-if="showToc" class="hidden xl:block">
        <div class="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
          <ItemToc :headings="sections" />
        </div>
      </aside>
    </div>

    <ItemSequenceNav class="mt-14" :contexts="item.contexts" />
  </div>
</template>
