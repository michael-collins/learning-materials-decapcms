<script setup lang="ts">
/**
 * A lecture's slide deck, full width at 16:9, with a link to open it on
 * its own. Takes a published deck id ("2PACX-…"), a plain deck id, or a
 * Google Slides URL.
 */
import { ExternalLink, Presentation } from 'lucide-vue-next'

const props = defineProps<{ slides: { id: string, title?: string } }>()

const urls = computed(() => {
  let id = props.slides.id
  const fromUrl = id.match(/\/d\/(?:e\/)?([\w-]+)/)?.[1]
  if (fromUrl) id = fromUrl
  const params = 'start=false&loop=false&delayms=3000'
  return id.startsWith('2PACX')
    ? { embed: `https://docs.google.com/presentation/d/e/${id}/pubembed?${params}`, open: `https://docs.google.com/presentation/d/e/${id}/pub?${params}` }
    : { embed: `https://docs.google.com/presentation/d/${id}/embed?${params}`, open: `https://docs.google.com/presentation/d/${id}/` }
})
</script>

<template>
  <figure class="overflow-hidden rounded-xl border bg-muted/30">
    <div class="relative aspect-video w-full">
      <iframe
        :src="urls.embed"
        :title="slides.title ?? 'Slides'"
        class="absolute inset-0 h-full w-full"
        allowfullscreen
        loading="lazy"
      />
    </div>
    <figcaption class="flex flex-wrap items-center justify-between gap-2 border-t bg-card px-4 py-2.5 text-sm">
      <span class="inline-flex items-center gap-2 font-medium">
        <Presentation class="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        {{ slides.title ?? 'Slides' }}
      </span>
      <a :href="urls.open" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
        Open slides
        <ExternalLink class="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </figcaption>
  </figure>
</template>
