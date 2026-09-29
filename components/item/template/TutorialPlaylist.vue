<script setup lang="ts">
/**
 * Template "playlist" (tutorials). A tutorial that's a short series of
 * videos: the player leads, with the list to watch in order and who made
 * each one. Any text in the body follows.
 */
import { factList, type ItemData } from '~/composables/useItemData'
import { bodyNodes, isVideoEmbed, withoutElements } from '~/lib/content-body'

const props = defineProps<{ item: ItemData }>()

const notes = computed(() => withoutElements(bodyNodes(props.item.doc), isVideoEmbed))
const eyebrow = computed(() => ['Tutorial', 'Video series', ...props.item.courses].join(' · '))

const facts = computed(() => factList(
  props.item.difficulty && { label: 'Difficulty', value: props.item.difficulty },
  { label: 'Videos', value: String(props.item.media.videos.length) },
  props.item.courses.length > 0 && { label: 'Course', value: props.item.courses.join(' or ') },
))
</script>

<template>
  <div>
    <ItemHero :item="item" :eyebrow="eyebrow" />
    <div class="mt-6 rounded-lg border bg-muted/40 px-5 py-4">
      <ItemFacts :facts="facts" />
    </div>

    <ItemVideoPlaylist class="mt-8" :videos="item.media.videos" />

    <ItemBody class="mt-10 max-w-3xl" :doc="item.doc" :nodes="notes" />

    <div v-if="item.contexts.length || item.prerequisites.length || item.attachments.length" class="mt-10 grid gap-6 sm:grid-cols-2">
      <ItemContext :contexts="item.contexts" />
      <ItemPrerequisites :prerequisites="item.prerequisites" />
      <ItemAttachments :attachments="item.attachments" />
    </div>

    <ItemSequenceNav class="mt-14" :contexts="item.contexts" />
  </div>
</template>
