<script setup lang="ts">
/**
 * A short series of videos watched in order: the current one large, the
 * list beside it with who made each one.
 */
import { videoThumbnail, type VideoEmbed } from '~/lib/content-body'

const props = defineProps<{ videos: VideoEmbed[] }>()

const current = ref(0)
const video = computed(() => props.videos[current.value] ?? props.videos[0])
</script>

<template>
  <div v-if="video" class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
    <div class="min-w-0">
      <ItemVideoFrame :key="video.src" :src="video.src" :title="video.title" />
      <p class="mt-4 text-lg font-semibold">{{ video.title ?? `Video ${current + 1}` }}</p>
      <p v-if="video.credit" class="text-sm text-muted-foreground">by {{ video.credit }}</p>
    </div>

    <div>
      <p class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {{ videos.length }} videos · watch in order
      </p>
      <ol class="mt-3 space-y-2">
        <li v-for="(v, i) in videos" :key="v.src">
          <button
            type="button"
            class="flex w-full items-start gap-3 rounded-lg border p-2 text-left transition-colors"
            :class="i === current ? 'border-primary/60 bg-primary/5' : 'hover:bg-muted'"
            :aria-current="i === current ? 'true' : undefined"
            @click="current = i"
          >
            <span class="relative w-24 shrink-0 overflow-hidden rounded-md bg-muted">
              <img v-if="videoThumbnail(v.src)" :src="videoThumbnail(v.src)" alt="" class="aspect-video w-full object-cover" loading="lazy">
              <span v-else class="block aspect-video" />
              <span class="absolute left-1 top-1 rounded bg-background/90 px-1 font-mono text-[0.65rem] font-semibold">{{ i + 1 }}</span>
            </span>
            <span class="min-w-0">
              <span class="line-clamp-2 text-sm font-medium" :class="{ 'text-primary': i === current }">{{ v.title ?? `Video ${i + 1}` }}</span>
              <span v-if="v.credit" class="mt-0.5 block text-xs text-muted-foreground">{{ v.credit }}</span>
            </span>
          </button>
        </li>
      </ol>
    </div>
  </div>
</template>
