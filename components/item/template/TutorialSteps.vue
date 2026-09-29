<script setup lang="ts">
/**
 * Template "steps" (tutorials). A written walkthrough: the steps stay in
 * view beside the instructions, headings written "Step 2: …" get a number,
 * and a "Prerequisites" section is pulled up top as "Before you start".
 * A video before the first heading leads as the intro video.
 */
import { factList, type ItemData } from '~/composables/useItemData'
import {
  bodyNodes,
  headingsOf,
  isElement,
  isVideoEmbed,
  parseStep,
  splitSections,
  videosIn,
  withoutElements,
  withoutLeadingTitle,
} from '~/lib/content-body'

const props = defineProps<{ item: ItemData }>()

const BEFORE = /prerequisite|before you (start|begin)|requirements|what you(')?ll need/i

const parts = computed(() => {
  const nodes = withoutLeadingTitle(bodyNodes(props.item.doc))
  const firstHeading = nodes.findIndex(n => isElement(n) && /^h[1-6]$/.test(n[0]))
  const lead = firstHeading < 0 ? nodes : nodes.slice(0, firstHeading)
  const rest = firstHeading < 0 ? [] : nodes.slice(firstHeading)
  const { intro, sections } = splitSections([...withoutElements(lead, isVideoEmbed), ...rest])
  const before = sections.find(s => BEFORE.test(s.title))
  return {
    introVideo: videosIn(lead)[0],
    intro,
    before,
    sections: sections.filter(s => s !== before),
  }
})

const hasBefore = computed(() =>
  !!parts.value.before || props.item.prerequisites.length > 0 || props.item.attachments.length > 0,
)
const beforeId = computed(() => parts.value.before?.id || 'before-you-start')

// The rail follows the page: "before you start", then each section and the steps inside it
const rail = computed(() => [
  ...(hasBefore.value ? [{ id: beforeId.value, text: 'Before you start', depth: 2 as const }] : []),
  ...parts.value.sections.flatMap(s => headingsOf([s.heading, ...s.nodes])),
])
const stepCount = computed(() => rail.value.filter(h => h.step).length)

const facts = computed(() => factList(
  props.item.difficulty && { label: 'Difficulty', value: props.item.difficulty },
  stepCount.value > 0
    ? { label: 'Steps', value: String(stepCount.value) }
    : parts.value.sections.length > 0 && { label: 'Sections', value: String(parts.value.sections.length) },
  props.item.courses.length > 0 && { label: 'Course', value: props.item.courses.join(' or ') },
))
</script>

<template>
  <div>
    <ItemHero :item="item" />
    <div class="mt-6 rounded-lg border bg-muted/40 px-5 py-4">
      <ItemFacts :facts="facts" />
    </div>

    <ItemVideoFrame
      v-if="parts.introVideo"
      class="mt-8"
      :src="parts.introVideo.src"
      :title="parts.introVideo.title"
    />

    <div class="mt-10 grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <aside class="hidden lg:block">
        <div class="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
          <ItemToc :headings="rail" title="Steps" numbered />
        </div>
      </aside>

      <div class="min-w-0 space-y-10">
        <ItemBody :doc="item.doc" :nodes="parts.intro" />

        <section v-if="hasBefore" :aria-labelledby="beforeId" class="rounded-xl border bg-muted/40 p-6">
          <h2 :id="beforeId" class="scroll-mt-20 text-lg font-semibold tracking-tight">Before you start</h2>
          <ItemBody v-if="parts.before" class="mt-3" :doc="item.doc" :nodes="parts.before.nodes" />
          <ItemPrerequisites class="mt-4" :prerequisites="item.prerequisites" />
          <ItemAttachments class="mt-4" :attachments="item.attachments" />
        </section>

        <section v-for="s in parts.sections" :key="s.id" :aria-labelledby="s.id">
          <h2 :id="s.id" class="flex scroll-mt-20 items-center gap-3 text-2xl font-bold tracking-tight">
            <span
              v-if="parseStep(s.title).step"
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
            >{{ parseStep(s.title).step }}</span>
            {{ parseStep(s.title).rest }}
          </h2>
          <ItemBody class="mt-4" :doc="item.doc" :nodes="s.nodes" />
        </section>
      </div>
    </div>

    <div v-if="item.contexts.length" class="mt-10">
      <ItemContext :contexts="item.contexts" />
    </div>
    <ItemSequenceNav class="mt-14" :contexts="item.contexts" />
  </div>
</template>
