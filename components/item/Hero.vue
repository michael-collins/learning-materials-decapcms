<script setup lang="ts">
/**
 * Title block for a lesson, lecture, tutorial or article: its image, what
 * kind of thing it is (and for which course), its title and summary, a
 * note when it's still being developed, and, with `byline`, who wrote it,
 * when, and how long it takes to read.
 */
import { Clock } from 'lucide-vue-next'
import type { ItemData } from '~/composables/useItemData'
import { formatDate } from '~/lib/utils'

const props = withDefaults(defineProps<{ item: ItemData, eyebrow?: string, byline?: boolean }>(), { byline: false })

// The same page without ?version=, so an embed stays an embed
const route = useRoute()

const eyebrowText = computed(() => props.eyebrow ?? [props.item.typeLabel, ...props.item.courses].join(' · '))
const authorNames = computed(() => props.item.authors.map(a => a.name).join(', '))
</script>

<template>
  <header>
    <NuxtImg
      v-if="item.image"
      :src="item.image"
      :alt="item.imageAlt || item.title"
      class="mb-8 w-full rounded-xl object-cover"
      loading="eager"
    />
    <p class="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{{ eyebrowText }}</p>
    <h1 class="mt-2 flex flex-wrap items-center gap-3 text-4xl font-bold tracking-tight text-balance">
      {{ item.title }}
      <InDevelopmentBadge v-if="item.placeholder" size="md" />
    </h1>
    <p
      v-if="item.archivedVersion"
      class="mt-3 inline-flex flex-wrap items-center gap-x-2 rounded-md border border-border bg-muted/50 px-3 py-1.5 text-sm"
    >
      <span>You're viewing archived version {{ item.archivedVersion }}.</span>
      <NuxtLink :to="route.path" class="font-medium text-primary hover:underline">See the latest version</NuxtLink>
    </p>
    <p v-if="item.description" class="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">{{ item.description }}</p>
    <p
      v-if="item.placeholder"
      class="mt-4 max-w-3xl rounded-lg border border-dashed border-muted-foreground/40 bg-muted/40 px-4 py-3 text-sm text-muted-foreground"
    >
      This is still being developed. Its instructions, resources and assessment details may change.
    </p>
    <p v-if="byline" class="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <span v-if="authorNames" class="font-medium text-foreground">{{ authorNames }}</span>
      <span v-if="authorNames && item.date" aria-hidden="true">·</span>
      <time v-if="item.date" :datetime="item.date">{{ formatDate(item.date) }}</time>
      <template v-if="item.wordCount > 0">
        <span v-if="authorNames || item.date" aria-hidden="true">·</span>
        <span class="inline-flex items-center gap-1">
          <Clock class="h-3.5 w-3.5" aria-hidden="true" />
          {{ item.readingMinutes }} min read
        </span>
      </template>
    </p>
  </header>
</template>
