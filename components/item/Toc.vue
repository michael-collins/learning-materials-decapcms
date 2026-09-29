<script setup lang="ts">
/**
 * "On this page": an item's sections, marking the one being read. With
 * `numbered`, step headings ("Step 2: …") show their number instead.
 */
import { parseStep, type BodyHeading } from '~/lib/content-body'

const props = withDefaults(defineProps<{ headings: BodyHeading[], title?: string, numbered?: boolean }>(), {
  title: 'On this page',
})

// Set after mount, so the server and the first client render agree
const active = ref<string | null>(null)
let observer: IntersectionObserver | null = null

onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
    if (visible[0]) active.value = visible[0].target.id
  }, { rootMargin: '0px 0px -70% 0px' })
  for (const h of props.headings) {
    const el = document.getElementById(h.id)
    if (el) observer.observe(el)
  }
})
onBeforeUnmount(() => observer?.disconnect())

const label = (h: BodyHeading) => (props.numbered && h.step ? parseStep(h.text).rest : h.text)
</script>

<template>
  <nav v-if="headings.length" :aria-label="title || 'On this page'" class="text-sm">
    <p v-if="title" class="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{{ title }}</p>
    <ol class="border-l">
      <li v-for="h in headings" :key="h.id">
        <a
          :href="`#${h.id}`"
          class="-ml-px flex items-baseline gap-2 border-l-2 py-1 pr-2 transition-colors"
          :class="[
            h.depth === 3 ? (numbered ? 'pl-10 text-[0.8125rem]' : 'pl-6') : 'pl-3',
            active === h.id ? 'border-primary font-medium text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
          ]"
          :aria-current="active === h.id ? 'location' : undefined"
        >
          <span
            v-if="numbered && h.step"
            class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[0.65rem]"
            :class="active === h.id ? 'border-primary bg-primary text-primary-foreground' : ''"
          >{{ h.step }}</span>
          <span class="line-clamp-2">{{ label(h) }}</span>
        </a>
      </li>
    </ol>
  </nav>
</template>
