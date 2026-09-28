<script setup lang="ts">
interface Props {
  src: string
  title?: string
  width?: string
  height?: string
  caption?: string
  credit?: string
  creditUrl?: string
  align?: 'left' | 'center' | 'right' | 'full'
  size?: 'small' | 'medium' | 'large' | 'full'
  float?: 'left' | 'right' | 'none'
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Video',
  width: '100%',
  height: '600'
})

function normalizeYouTubeUrl(input: string): string | null {
  try {
    const parsed = new URL(input)
    const host = parsed.hostname.replace(/^www\./, '')

    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const list = parsed.searchParams.get('list')
      const videoId = parsed.searchParams.get('v')

      if (parsed.pathname.startsWith('/embed/videoseries') && list) {
        return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(list)}`
      }

      if (parsed.pathname.startsWith('/embed/')) {
        return `https://www.youtube-nocookie.com${parsed.pathname}${parsed.search}`
      }

      if (videoId) {
        const params = new URLSearchParams({ v: videoId })
        if (list) params.set('list', list)
        return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`
      }

      if (list) {
        return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(list)}`
      }
    }

    if (host === 'youtu.be') {
      const videoId = parsed.pathname.slice(1).split('/')[0]
      if (videoId) return `https://www.youtube-nocookie.com/embed/${videoId}`
    }
  } catch {
    // Ignore invalid URLs and let caller keep original value.
  }

  return null
}

// Detect if it's YouTube or Vimeo
const isYouTube = computed(() => props.src.includes('youtube.com') || props.src.includes('youtu.be'))
const isVimeo = computed(() => props.src.includes('vimeo.com'))
const useUnifiedVideoComponent = computed(() => isYouTube.value)

// Ensure proper embed URL format
const embedUrl = computed(() => {
  let url = props.src?.trim() || ''
  if (!url) return ''

  if (isYouTube.value) {
    const normalized = normalizeYouTubeUrl(url)
    if (normalized) return normalized
  }
  
  // Handle YouTube
  if (isYouTube.value) {
    // Convert watch URLs to embed URLs
    if (url.includes('watch?v=')) {
      url = url.replace('watch?v=', 'embed/')
    }
    // Handle youtu.be short links
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0]
      url = `https://www.youtube.com/embed/${videoId}`
    }
  }
  
  // Handle Vimeo
  if (isVimeo.value && !url.includes('/video/')) {
    const videoId = url.split('vimeo.com/')[1]?.split('?')[0]
    if (videoId && !url.includes('/embed/')) {
      url = `https://player.vimeo.com/video/${videoId}`
    }
  }
  
  return url
})
const { layoutClasses } = useMdcLayout(props)
</script>

<template>
  <VideoComponent
    v-if="useUnifiedVideoComponent"
    :src="src"
    :title="title"
    :caption="caption"
    :credit="credit"
    :credit-url="creditUrl"
    :align="align"
    :size="size"
    :float="float"
  />
  <div v-else class="iframe-container my-8 rounded-lg overflow-hidden border border-border bg-muted/30" :class="layoutClasses">
    <iframe
      :src="embedUrl"
      :title="title"
      frameborder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen
    />
    <MediaCaption
      :title="title"
      :caption="caption"
      :credit="credit"
      :credit-url="creditUrl"
      component-type="iframe"
    />
  </div>
</template>

<style scoped>
.iframe-container {
  position: relative;
  width: 100%;
  padding-bottom: 56.25%; /* 16:9 aspect ratio */
}

.iframe-container iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
</style>
