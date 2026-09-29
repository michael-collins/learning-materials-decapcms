<script setup lang="ts">
/**
 * Template "listen" (articles tagged listening). A podcast episode: the
 * episode card leads with its show, length and link, and the note about it
 * follows. The episode is the body's first link; a line that only carried
 * that link (and its running time) is left out of the note.
 */
import type { ItemData } from '~/composables/useItemData'
import { bodyNodes, findElements, isElement, textOf } from '~/lib/content-body'

const props = defineProps<{ item: ItemData }>()

const note = computed(() => {
  const nodes = bodyNodes(props.item.doc)
  const url = props.item.media.episode?.url
  if (!url) return nodes
  return nodes.filter((n) => {
    if (!isElement(n)) return true
    const link = findElements([n], (tag, p) => tag === 'a' && p.href === url)[0]
    if (!link) return true
    const rest = textOf(n).replace(textOf(link), '').replace(/[\s()*:.,–—-]|\d+|min(ute)?s?/gi, '')
    return rest.length > 20
  })
})
const eyebrow = computed(() => ['Listening', ...props.item.courses].join(' · '))
</script>

<template>
  <div>
    <ItemHero :item="item" :eyebrow="eyebrow" />

    <ItemEpisode v-if="item.media.episode" class="mt-8 max-w-3xl" :episode="item.media.episode" />
    <ItemBody class="mt-8 max-w-3xl" :doc="item.doc" :nodes="note" size="lg" />
    <ItemAttachments class="mt-8 max-w-xl" :attachments="item.attachments" />

    <ItemContext v-if="item.contexts.length" class="mt-10" :contexts="item.contexts" />
    <ItemSequenceNav class="mt-14" :contexts="item.contexts" />
  </div>
</template>
