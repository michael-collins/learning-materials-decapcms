<script setup lang="ts">
/**
 * Template "slides" (lectures). A lecture is a talk: the deck leads at full
 * width, then the notes and resources, with the facts and where it's used
 * beside them. The deck comes from `googleSlidesID`, or the first slides
 * embed in the body, which is then left out of the notes along with a
 * heading that only introduced it ("Presentation").
 */
import { factList, type ItemData } from '~/composables/useItemData'
import { bodyNodes, headingsOf, isSlidesEmbed, joinSections, splitSections, withoutElements } from '~/lib/content-body'

const props = defineProps<{ item: ItemData }>()

const notes = computed(() => {
  const { intro, sections } = splitSections(withoutElements(bodyNodes(props.item.doc), isSlidesEmbed))
  return joinSections(intro, sections)
})
const noteHeadings = computed(() => headingsOf(notes.value))

const facts = computed(() => factList(
  props.item.courses.length > 0 && { label: 'Course', value: props.item.courses.join(' or ') },
  props.item.authors.length > 0 && { label: 'Presenter', value: props.item.authors.map(a => a.name).join(', ') },
  props.item.duration && { label: 'Length', value: props.item.duration },
))
</script>

<template>
  <div>
    <ItemHero :item="item" />

    <ItemSlidesStage v-if="item.media.slides" class="mt-8" :slides="item.media.slides" />

    <div class="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div class="min-w-0">
        <ItemBody :doc="item.doc" :nodes="notes" />
      </div>
      <aside class="space-y-6 lg:sticky lg:top-20 lg:self-start">
        <ItemFacts :facts="facts" layout="stack" />
        <ItemContext :contexts="item.contexts" />
        <ItemPrerequisites :prerequisites="item.prerequisites" />
        <ItemToc v-if="noteHeadings.length > 1" :headings="noteHeadings" title="In the notes" />
      </aside>
    </div>

    <ItemSequenceNav class="mt-14" :contexts="item.contexts" />
  </div>
</template>
