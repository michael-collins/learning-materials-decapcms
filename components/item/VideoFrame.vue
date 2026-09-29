<script setup lang="ts">
/** One YouTube or Vimeo video at 16:9. */
import { videoEmbedUrl } from '~/lib/content-body'

const props = defineProps<{ src: string, title?: string }>()

const embed = computed(() => videoEmbedUrl(props.src))
</script>

<template>
  <div class="relative aspect-video overflow-hidden rounded-xl border bg-black">
    <iframe
      :src="embed"
      :title="title ?? 'Video'"
      class="absolute inset-0 h-full w-full"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen
      loading="lazy"
      referrerpolicy="strict-origin-when-cross-origin"
    />
  </div>
</template>
