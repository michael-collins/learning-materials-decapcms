<script setup lang="ts">
/**
 * VideoComponent — Unified video embed for YouTube, Vimeo, Kaltura, Dailymotion, etc.
 * Accepts a URL (or bare YouTube ID) and auto-detects the provider to build the correct embed URL.
 */
interface Props {
  src: string
  title?: string
  caption?: string
  credit?: string
  creditUrl?: string
  align?: 'left' | 'center' | 'right' | 'full'
  size?: 'small' | 'medium' | 'large' | 'full'
  float?: 'left' | 'right' | 'none'
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Video',
})

interface PlaylistItem {
  id: string
  title: string
  channelTitle?: string
  thumbnail?: string
}

interface PlaylistPayload {
  list: string
  title: string
  items: PlaylistItem[]
}

function parseYouTubeContext(input: string): { isYouTube: boolean, listId: string | null, videoId: string | null } {
  const raw = (input || '').trim()
  if (!raw) return { isYouTube: false, listId: null, videoId: null }

  if (/^[\w-]{11}$/.test(raw)) {
    return { isYouTube: true, listId: null, videoId: raw }
  }

  try {
    const parsed = new URL(raw)
    const host = parsed.hostname.replace(/^www\./, '')
    const isYouTube = host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'youtu.be'
    if (!isYouTube) return { isYouTube: false, listId: null, videoId: null }

    let videoId: string | null = null
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0]
      videoId = id || null
    } else if (parsed.searchParams.get('v')) {
      videoId = parsed.searchParams.get('v')
    } else {
      const embedId = parsed.pathname.match(/\/embed\/([\w-]{11})/)?.[1]
      if (embedId) videoId = embedId
    }

    const listId = parsed.searchParams.get('list')
    return { isYouTube: true, listId: listId || null, videoId }
  } catch {
    return { isYouTube: false, listId: null, videoId: null }
  }
}

const ytContext = computed(() => parseYouTubeContext(props.src || ''))
const playlistId = computed(() => ytContext.value.listId)
const selectedVideoId = ref<string | null>(ytContext.value.videoId)
const playlistData = ref<PlaylistPayload | null>(null)
const playlistLoading = ref(false)
const playlistError = ref<string | null>(null)

watch(() => ytContext.value.videoId, (videoId) => {
  if (videoId) selectedVideoId.value = videoId
})

watch(playlistId, async (listId) => {
  playlistData.value = null
  playlistError.value = null

  if (!listId) return

  playlistLoading.value = true
  try {
    playlistData.value = await $fetch<PlaylistPayload>(`/api/youtube/playlist?list=${encodeURIComponent(listId)}`)
  } catch {
    playlistError.value = 'Unable to load playlist items.'
  } finally {
    playlistLoading.value = false
  }
}, { immediate: true })

const hasPlaylistSidebar = computed(() => Boolean(playlistId.value && (playlistLoading.value || playlistData.value?.items?.length)))

const activeVideoId = computed(() => selectedVideoId.value || ytContext.value.videoId || null)

const embedUrl = computed(() => {
  let url = props.src?.trim() || ''
  if (!url) return ''

  // Bare YouTube ID (11 chars)
  if (/^[\w-]{11}$/.test(url)) {
    return `https://www.youtube-nocookie.com/embed/${url}`
  }

  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')

    // YouTube
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const v = parsed.searchParams.get('v')
      const list = parsed.searchParams.get('list')
      const activeId = activeVideoId.value

      if (list && activeId) {
        const embedParams = new URLSearchParams({ v: activeId })
        embedParams.set('list', list)
        return `https://www.youtube-nocookie.com/embed/${activeId}?${embedParams.toString()}`
      }

      if (v) {
        // Single video — optionally also attach a playlist context
        const embedParams = new URLSearchParams({ v })
        if (list) embedParams.set('list', list)
        return `https://www.youtube-nocookie.com/embed/${v}?${embedParams.toString()}`
      }
      if (parsed.pathname.startsWith('/embed/')) return `https://www.youtube-nocookie.com${parsed.pathname}${parsed.search}`
      // Playlist-only URL (e.g. youtube.com/playlist?list=...)
      if (list) {
        return `https://www.youtube-nocookie.com/embed/videoseries?list=${list}`
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0]
      if (id) return `https://www.youtube-nocookie.com/embed/${id}`
    }

    // Vimeo
    if (host === 'vimeo.com') {
      const vimeoId = parsed.pathname.match(/\/(\d+)/)?.[1]
      if (vimeoId) return `https://player.vimeo.com/video/${vimeoId}`
    }
    if (host === 'player.vimeo.com') return url

    // Dailymotion
    if (host === 'dailymotion.com') {
      const dmId = parsed.pathname.match(/\/video\/([a-zA-Z0-9]+)/)?.[1]
      if (dmId) return `https://www.dailymotion.com/embed/video/${dmId}`
    }
    if (host === 'dai.ly') {
      const id = parsed.pathname.slice(1)
      if (id) return `https://www.dailymotion.com/embed/video/${id}`
    }

    // Kaltura — already an embed URL or media space URL
    if (host.includes('kaltura.com')) return url

    // Panopto
    if (host.includes('panopto.com')) return url

    // Wistia
    if (host === 'fast.wistia.net' || host.includes('wistia.com')) return url
  } catch {
    // Not a valid URL
  }

  // Fallback: return as-is (may be a direct embed URL already)
  return url
})
const { layoutClasses } = useMdcLayout(props)

function selectPlaylistVideo(videoId: string) {
  selectedVideoId.value = videoId
}

// The playlist as ItemVideoList shows it; a playlist-only URL starts at the first video
const playlistItems = computed(() => (playlistData.value?.items ?? []).map(item => ({
  id: item.id,
  title: item.title,
  credit: item.channelTitle,
  thumbnail: item.thumbnail,
})))
const activeIndex = computed(() => Math.max(0, playlistItems.value.findIndex(item => item.id === activeVideoId.value)))
</script>

<template>
  <div class="video-wrapper my-8" :class="layoutClasses">
    <!-- A container, so the playlist goes beside the player only when this
         block is wide enough, not whenever the window is -->
    <div v-if="embedUrl" class="@container">
      <div
        class="not-prose grid gap-4"
        :class="hasPlaylistSidebar ? '@3xl:grid-cols-[minmax(0,1fr)_20rem]' : 'grid-cols-1'"
      >
        <div class="relative w-full overflow-hidden rounded-lg" style="padding-top: 56.25%;">
          <iframe
            :src="embedUrl"
            :title="title"
            class="absolute top-0 left-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          />
        </div>

        <ItemVideoList
          v-if="hasPlaylistSidebar"
          :title="playlistData?.title"
          :items="playlistItems"
          :active="activeIndex"
          :loading="playlistLoading"
          :error="playlistError"
          @select="i => selectPlaylistVideo(playlistItems[i]!.id)"
        />
      </div>
    </div>
    <div v-else class="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-center text-sm text-destructive">
      Invalid or missing video URL
    </div>
    <MediaCaption
      v-if="embedUrl"
      :title="title"
      :caption="caption"
      :credit="credit"
      :credit-url="creditUrl"
      component-type="video"
    />
  </div>
</template>
