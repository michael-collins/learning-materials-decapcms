<script setup lang="ts">
/**
 * A short series of videos watched in order: the current one large, with
 * its title and who made it, and the list (ItemVideoList) beside it, or
 * below it when there isn't room.
 */
import { videoThumbnail, type VideoEmbed } from '~/lib/content-body'

const props = withDefaults(defineProps<{ videos: VideoEmbed[], title?: string }>(), { title: 'Watch in order' })

const current = ref(0)
const video = computed(() => props.videos[current.value] ?? props.videos[0])
const items = computed(() => props.videos.map((v, i) => ({
  id: `${i}-${v.src}`,
  title: v.title,
  credit: v.credit,
  thumbnail: videoThumbnail(v.src),
})))
</script>

<template>
  <div v-if="video" class="@container">
    <div class="grid gap-6 @3xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="min-w-0">
        <ItemVideoFrame :key="video.src" :src="video.src" :title="video.title" />
        <p class="mt-4 text-lg font-semibold">{{ video.title ?? `Video ${current + 1}` }}</p>
        <p v-if="video.credit" class="text-sm text-muted-foreground">by {{ video.credit }}</p>
      </div>
      <ItemVideoList :items="items" :active="current" :title="title" @select="i => (current = i)" />
    </div>
  </div>
</template>
