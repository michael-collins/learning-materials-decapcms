<script setup lang="ts">
/**
 * Template "matrix" (the default). Leads with how the pathway differs by level:
 * modules as rows, levels as columns. Single-level pathways (Foundations)
 * show their modules as a grid of cards instead.
 */
import type { PathwayData } from '~/composables/usePathwayData'

const props = defineProps<{ pathway: PathwayData }>()
const multiLevel = computed(() => props.pathway.levels.length > 1)
</script>

<template>
  <article>
    <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
      <PathwayHero :pathway="pathway" />
      <div class="rounded-lg border bg-card p-5">
        <PathwayFacts :pathway="pathway" layout="stack" class="sm:grid-cols-2" />
      </div>
    </div>

    <section class="mt-10">
      <h2 class="text-2xl font-bold tracking-tight">{{ multiLevel ? 'Choose your level' : 'The route' }}</h2>
      <p class="mb-4 mt-1 text-muted-foreground">
        <template v-if="multiLevel">Same pathway, three depths. Take it again at a higher level on a repeat run.</template>
        <template v-else-if="pathway.modules.length">Every student takes the same route. Lessons cover the ideas; exercises and projects are what you submit.</template>
      </p>
      <PathwayRoute v-if="multiLevel || !pathway.modules.length" :pathway="pathway" display="matrix" />
      <div v-else class="grid gap-4 md:grid-cols-2">
        <PathwayModuleOutline v-for="mod in pathway.modules" :key="mod.title" :modules="[mod]" :numbered="false" class="[&>li]:h-full" />
      </div>
    </section>

    <div class="mt-10 grid gap-6 md:grid-cols-2">
      <section v-if="pathway.learningObjectives.length">
        <h2 class="text-xl font-bold tracking-tight">What you'll learn</h2>
        <div class="mt-3"><PathwayObjectives :objectives="pathway.learningObjectives" /></div>
      </section>
      <PathwayTestOutPanel v-if="pathway.testOutCriteria.length" :criteria="pathway.testOutCriteria" class="self-start [&_ul]:grid-cols-1" />
    </div>

    <section v-if="pathway.doc?.body" class="mt-10 border-t pt-8">
      <PathwayBody :doc="pathway.doc" />
    </section>
  </article>
</template>
