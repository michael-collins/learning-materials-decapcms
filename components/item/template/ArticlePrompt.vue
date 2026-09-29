<script setup lang="ts">
/**
 * Template "prompt" (articles tagged reading). A reading response is an
 * assignment: what to read, what to write about, how, and the AI policy.
 * The reading (the text before the first heading) leads, and each part
 * gets its own card so the task is unmistakable.
 */
import { BookOpen } from 'lucide-vue-next'
import type { ItemData } from '~/composables/useItemData'
import { bodyNodes, splitSections, textOf } from '~/lib/content-body'

const props = defineProps<{ item: ItemData }>()

const parts = computed(() => splitSections(bodyNodes(props.item.doc)))
const hasReading = computed(() => parts.value.intro.some(n => textOf(n).trim()))
const eyebrow = computed(() => ['Reading response', ...props.item.courses].join(' · '))
</script>

<template>
  <div>
    <ItemHero :item="item" :eyebrow="eyebrow" />
    <ItemContext v-if="item.contexts.length" class="mt-6" :contexts="item.contexts" />

    <div class="mt-8 max-w-3xl space-y-4">
      <section v-if="hasReading || item.attachments.length" aria-labelledby="prompt-reading" class="rounded-xl border bg-card p-6">
        <h2 id="prompt-reading" class="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <BookOpen class="h-5 w-5 text-primary" aria-hidden="true" />
          Read
        </h2>
        <ItemBody class="mt-3" :doc="item.doc" :nodes="parts.intro" />
        <ItemAttachments class="mt-4" :attachments="item.attachments" />
      </section>
      <ItemSectionCards :doc="item.doc" :sections="parts.sections" />
    </div>

    <ItemSequenceNav class="mt-14" :contexts="item.contexts" />
  </div>
</template>
