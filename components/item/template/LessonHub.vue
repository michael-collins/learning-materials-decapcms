<script setup lang="ts">
/**
 * Template "hub" (lessons). A lesson is a unit of study: why it matters,
 * what you'll be able to do, and the things to work through, in order.
 * The introduction leads and the contents are the page's main job; beside
 * them (above them on small screens) sit the facts, the lesson's groups as
 * jump links, where it sits and what comes first.
 */
import { factList, type ItemData } from '~/composables/useItemData'

const props = defineProps<{ item: ItemData }>()

const itemCount = computed(() => props.item.outline.reduce((n, m) => n + m.items.length, 0))
const eyebrow = computed(() => [props.item.order ? `Lesson ${props.item.order}` : 'Lesson', ...props.item.courses].join(' · '))
const pathways = computed(() => props.item.contexts.filter(c => c.kind === 'pathway'))

const facts = computed(() => factList(
  props.item.courses.length > 0 && { label: 'Course', value: props.item.courses.join(' or ') },
  props.item.duration && { label: 'Time', value: props.item.duration },
  props.item.specialization && {
    label: 'Specialization',
    value: props.item.specialization.title,
    to: `/specializations/${props.item.specialization.slug}`,
  },
))
</script>

<template>
  <div>
    <ItemHero :item="item" :eyebrow="eyebrow" />

    <div class="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <!-- First in the source so it comes right after the title on small screens -->
      <aside class="space-y-6 lg:sticky lg:top-20 lg:col-start-2 lg:row-start-1 lg:self-start">
        <div v-if="facts.length || item.outline.length" class="space-y-5 rounded-lg border bg-muted/40 p-5">
          <ItemFacts :facts="facts" layout="stack" />
          <nav v-if="item.outline.length" aria-label="In this lesson" class="text-sm" :class="{ 'border-t pt-4': facts.length }">
            <p class="flex justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              In this lesson <span class="font-mono">{{ itemCount }}</span>
            </p>
            <ol class="mt-2 space-y-0.5">
              <li v-for="(m, i) in item.outline" :key="m.title">
                <a
                  :href="`#lesson-group-${i + 1}`"
                  class="-mx-2 flex items-baseline justify-between gap-3 rounded px-2 py-1 transition-colors hover:bg-muted"
                >
                  <span class="font-medium">{{ m.title }}</span>
                  <span class="font-mono text-xs text-muted-foreground">{{ m.items.length }}</span>
                </a>
              </li>
            </ol>
          </nav>
        </div>
        <ItemContext :contexts="item.contexts" />
        <ItemPrerequisites :prerequisites="item.prerequisites" />
        <ItemAttachments :attachments="item.attachments" />
      </aside>

      <div class="min-w-0 space-y-12 lg:col-start-1 lg:row-start-1">
        <ItemBody :doc="item.doc" />

        <section v-if="item.objectives.length" aria-labelledby="lesson-objectives">
          <h2 id="lesson-objectives" class="text-2xl font-bold tracking-tight">What you'll learn</h2>
          <PathwayObjectives class="mt-4" :objectives="item.objectives" />
        </section>

        <section aria-labelledby="lesson-contents">
          <h2 id="lesson-contents" class="scroll-mt-20 text-2xl font-bold tracking-tight">In this lesson</h2>
          <template v-if="item.outline.length">
            <p class="mt-1 text-muted-foreground">Work through these in order.</p>
            <PathwayModuleOutline class="mt-4" :modules="item.outline" id-prefix="lesson-group" />
          </template>
          <div v-else class="mt-4 rounded-lg border border-dashed p-5 text-sm">
            <p class="font-medium">Nothing is linked to this lesson yet.</p>
            <p v-if="pathways.length" class="mt-1 text-muted-foreground">
              Its exercises and projects are listed in
              <template v-for="(c, i) in pathways" :key="c.title">
                <span v-if="i > 0">, </span>
                <NuxtLink :to="c.url" class="font-medium text-primary hover:underline">{{ c.title }}</NuxtLink>
                <span v-if="c.group"> ({{ c.group }})</span>
              </template>.
            </p>
          </div>
        </section>
      </div>
    </div>

    <ItemSequenceNav class="mt-14" :contexts="item.contexts" />
  </div>
</template>
