<script setup lang="ts">
definePageMeta({ layout: 'docs' })

const route = useRoute()
const variant = computed(() => String(route.params.variant))

const directions = [
  { id: 'a', name: 'A · Syllabus', note: 'One reading column, top to bottom, like a course syllabus. Calm and linear; the facts sit in a band under the title.' },
  { id: 'b', name: 'B · Sidebar', note: 'The route takes the main column; facts, prerequisite and test-out stay in view in a sticky sidebar. Best for scanning on a wide screen.' },
  { id: 'c', name: 'C · Level matrix', note: 'Leads with how the pathway differs by level: modules as rows, levels as columns. Single-level pathways show module cards.' },
]
const direction = computed(() => directions.find(d => d.id === variant.value) ?? directions[0]!)
useHead({ title: () => `Prototype ${direction.value.name} · Design system` })

const samples = [
  { slug: 'cgi-foundations', label: 'CGI Foundations', note: 'one level, test-out' },
  { slug: 'game-artist', label: 'Game Artist', note: 'three levels, placeholders' },
  { slug: 'compositor', label: 'Compositor', note: 'in development' },
]

const { data: pathways } = await useAsyncData('design-prototype-pathways', async () => {
  const loaded = await Promise.all(samples.map(s => loadPathway(s.slug)))
  return Object.fromEntries(samples.map((s, i) => [s.slug, loaded[i]]))
})

// Which sample pathway to show (client-side, so it isn't part of the URL)
const selected = ref('game-artist')
const pathway = computed(() => pathways.value?.[selected.value] ?? null)
</script>

<template>
  <DesignShell
    title="Pathway page prototypes"
    description="Three directions for the pathway page, built from the pathway blocks with real data. Pick one (or a mix) and it becomes /pathways/[slug]."
  >
    <div class="mb-8 space-y-4">
      <nav class="flex flex-wrap gap-2" aria-label="Directions">
        <NuxtLink
          v-for="d in directions"
          :key="d.id"
          :to="`/design/prototypes/${d.id}`"
          class="rounded-md border px-3 py-1.5 text-sm font-medium transition-colors"
          :class="d.id === direction.id ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted'"
          :aria-current="d.id === direction.id ? 'page' : undefined"
        >
          {{ d.name }}
        </NuxtLink>
      </nav>
      <p class="max-w-3xl text-sm text-muted-foreground">{{ direction.note }}</p>
      <div class="flex flex-wrap items-center gap-2 border-t pt-4">
        <span class="text-sm text-muted-foreground">Show:</span>
        <button
          v-for="s in samples"
          :key="s.slug"
          type="button"
          class="rounded-full border px-3 py-1 text-sm transition-colors"
          :class="selected === s.slug ? 'border-foreground bg-foreground text-background' : 'hover:bg-muted'"
          :aria-pressed="selected === s.slug"
          @click="selected = s.slug"
        >
          {{ s.label }} <span class="opacity-70">· {{ s.note }}</span>
        </button>
      </div>
    </div>

    <div v-if="pathway" class="rounded-xl border bg-background p-6 sm:p-10">
      <PathwayPrototypeSyllabus v-if="direction.id === 'a'" :key="`a-${selected}`" :pathway="pathway" />
      <PathwayPrototypeSidebar v-else-if="direction.id === 'b'" :key="`b-${selected}`" :pathway="pathway" />
      <PathwayPrototypeMatrix v-else :key="`c-${selected}`" :pathway="pathway" />
    </div>
  </DesignShell>
</template>
