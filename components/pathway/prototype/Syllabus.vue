<script setup lang="ts">
/**
 * Direction A — Syllabus. One reading column, top to bottom, like a course
 * syllabus: what it is, the facts, what you'll learn, the route, then how
 * to test out.
 */
import type { PathwayData } from '~/composables/usePathwayData'

defineProps<{ pathway: PathwayData }>()
</script>

<template>
  <article class="mx-auto max-w-4xl">
    <PathwayHero :pathway="pathway" />

    <div class="mt-8 rounded-lg border bg-card p-5">
      <PathwayFacts :pathway="pathway" />
    </div>

    <section v-if="pathway.learningObjectives.length" class="mt-10">
      <h2 class="text-2xl font-bold tracking-tight">What you'll learn</h2>
      <div class="mt-4"><PathwayObjectives :objectives="pathway.learningObjectives" :columns="2" /></div>
    </section>

    <section class="mt-10">
      <h2 class="text-2xl font-bold tracking-tight">The route</h2>
      <p v-if="pathway.modules.length" class="mb-4 mt-1 text-muted-foreground">Work through the modules in order. Lessons cover the ideas; exercises and projects are what you submit.</p>
      <div v-else class="mt-4" />
      <PathwayRoute :pathway="pathway" />
    </section>

    <section v-if="pathway.testOutCriteria.length" class="mt-10">
      <PathwayTestOutPanel :criteria="pathway.testOutCriteria" />
    </section>

    <section v-if="pathway.doc?.body" class="mt-10 border-t pt-8">
      <PathwayBody :doc="pathway.doc" />
    </section>
  </article>
</template>
