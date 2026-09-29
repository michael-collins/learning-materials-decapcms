<script setup lang="ts">
/**
 * Pathways index: where to start (CGI Foundations), the pathways you can
 * take next, and the ones still being developed.
 */
import type { PathwayListItem } from '~/composables/usePathwayData'

definePageMeta({ layout: 'docs' })
useHead({ title: 'Pathways' })

const list = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : typeof value === 'string' && value ? [value] : []

const { data: pathways } = await useAsyncData('pathways-index', async () => {
  const rows: any[] = await queryCollection('pathways').all()
  return rows
    // Latest versions only (archived snapshots live at /pathways/<slug>/v/<x>), published only
    .filter(p => !/\/v\/[^/]+$/.test(p.path) && (p.published ?? p.meta?.published) !== false)
    .map(p => ({
      slug: p.path.split('/').pop(),
      title: p.title,
      description: p.description || undefined,
      targetRole: p.targetRole || undefined,
      courses: list(p.courses),
      levels: list(p.levels),
      placeholder: Boolean(p.placeholder),
      hasPrerequisites: Array.isArray(p.prerequisites) && p.prerequisites.length > 0,
    }))
    .sort((a, b) => a.title.localeCompare(b.title))
})

const startHere = computed<PathwayListItem[]>(() => pathways.value?.filter(p => !p.placeholder && !p.hasPrerequisites) ?? [])
const available = computed<PathwayListItem[]>(() => pathways.value?.filter(p => !p.placeholder && p.hasPrerequisites) ?? [])
const inDevelopment = computed<PathwayListItem[]>(() => pathways.value?.filter(p => p.placeholder) ?? [])
</script>

<template>
  <div class="container mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
    <header class="max-w-3xl">
      <h1 class="text-4xl font-bold tracking-tight">Pathways</h1>
      <p class="mt-3 text-lg text-muted-foreground">
        A pathway is one run of a course, 6 or 15 weeks, shaped around what you want to do in 3D.
        Everyone starts with CGI Foundations; after that, choose a pathway, and take it again at a higher level on a repeat run.
      </p>
    </header>

    <section v-if="startHere.length" class="mt-10">
      <h2 class="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Start here</h2>
      <div class="mt-3 grid gap-4">
        <PathwayListCard v-for="p in startHere" :key="p.slug" :pathway="p" featured />
      </div>
    </section>

    <section v-if="available.length" class="mt-10">
      <h2 class="text-xs font-semibold uppercase tracking-widest text-muted-foreground">After Foundations</h2>
      <div class="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <PathwayListCard v-for="p in available" :key="p.slug" :pathway="p" />
      </div>
    </section>

    <section v-if="inDevelopment.length" class="mt-12">
      <h2 class="text-xs font-semibold uppercase tracking-widest text-muted-foreground">In development</h2>
      <p class="mt-1 text-sm text-muted-foreground">Planned pathways. Their modules are still being written, so they can't be taken yet.</p>
      <div class="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <PathwayListCard v-for="p in inDevelopment" :key="p.slug" :pathway="p" />
      </div>
    </section>
  </div>
</template>
