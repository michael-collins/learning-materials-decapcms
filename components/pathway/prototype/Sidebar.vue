<script setup lang="ts">
/**
 * Direction B — Overview with a sidebar. The route gets the main column;
 * the facts, prerequisite and test-out stay in view in a sticky sidebar.
 */
import type { PathwayData } from '~/composables/usePathwayData'

defineProps<{ pathway: PathwayData }>()
</script>

<template>
  <article class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
    <div class="min-w-0">
      <PathwayHero :pathway="pathway" />

      <section class="mt-10">
        <h2 class="text-2xl font-bold tracking-tight">The route</h2>
        <p v-if="pathway.modules.length" class="mb-4 mt-1 text-muted-foreground">Modules in order. Lessons cover the ideas; exercises and projects are what you submit.</p>
        <div v-else class="mt-4" />
        <PathwayRoute :pathway="pathway" />
      </section>

      <section v-if="pathway.learningObjectives.length" class="mt-10">
        <h2 class="text-2xl font-bold tracking-tight">What you'll learn</h2>
        <div class="mt-4"><PathwayObjectives :objectives="pathway.learningObjectives" /></div>
      </section>

      <section v-if="pathway.doc?.body" class="mt-10 border-t pt-8">
        <PathwayBody :doc="pathway.doc" />
      </section>
    </div>

    <aside class="space-y-4 lg:sticky lg:top-20 lg:self-start">
      <div class="rounded-lg border bg-card p-5">
        <PathwayFacts :pathway="pathway" layout="stack" />
      </div>
      <PathwayTestOutPanel v-if="pathway.testOutCriteria.length" :criteria="pathway.testOutCriteria" class="[&_ul]:grid-cols-1" />
    </aside>
  </article>
</template>
