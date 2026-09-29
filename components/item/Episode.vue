<script setup lang="ts">
/** A podcast episode to listen to: the show, the episode, its length, and a link out. */
import { ExternalLink, Headphones } from 'lucide-vue-next'
import Button from '~/components/ui/button/Button.vue'
import type { ItemEpisode } from '~/composables/useItemData'

defineProps<{ episode: ItemEpisode }>()
</script>

<template>
  <div class="flex flex-col gap-5 rounded-xl border bg-card p-6 sm:flex-row sm:items-center">
    <span class="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
      <Headphones class="h-8 w-8" aria-hidden="true" />
    </span>
    <div class="min-w-0 flex-1">
      <p v-if="episode.show" class="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{{ episode.show }}</p>
      <p class="mt-1 text-xl font-semibold tracking-tight">{{ episode.title }}</p>
      <p v-if="episode.duration" class="mt-1 text-sm text-muted-foreground">{{ episode.duration }}</p>
    </div>
    <Button as="a" :href="episode.url" target="_blank" rel="noopener" class="shrink-0">
      Listen to the episode
      <ExternalLink class="h-4 w-4" aria-hidden="true" />
    </Button>
  </div>
</template>
