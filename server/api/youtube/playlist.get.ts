import { defineEventHandler, getQuery, createError, setHeader } from 'h3'

interface YouTubeThumbnail {
  url: string
  width?: number
  height?: number
}

interface YouTubeSnippet {
  title?: string
  channelTitle?: string
  resourceId?: { videoId?: string }
  thumbnails?: {
    default?: YouTubeThumbnail
    medium?: YouTubeThumbnail
    high?: YouTubeThumbnail
    standard?: YouTubeThumbnail
    maxres?: YouTubeThumbnail
  }
}

interface PlaylistItem {
  id: string
  title: string
  channelTitle?: string
  thumbnail?: string
}

interface YouTubePlaylistItemsResponse {
  items?: Array<{ snippet?: YouTubeSnippet }>
}

interface YouTubePlaylistResponse {
  items?: Array<{ snippet?: { title?: string } }>
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const list = String(query.list || '').trim()

  if (!list) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing required query param: list',
    })
  }

  const apiKey = process.env.YOUTUBE_API_KEY || ''
  if (!apiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Server missing YOUTUBE_API_KEY environment variable',
    })
  }

  const apiBase = 'https://www.googleapis.com/youtube/v3'
  const playlistItemsUrl = `${apiBase}/playlistItems?part=snippet&maxResults=25&playlistId=${encodeURIComponent(list)}&key=${encodeURIComponent(apiKey)}`
  const playlistMetaUrl = `${apiBase}/playlists?part=snippet&id=${encodeURIComponent(list)}&key=${encodeURIComponent(apiKey)}`

  const [itemsRes, metaRes] = await Promise.all([
    fetch(playlistItemsUrl),
    fetch(playlistMetaUrl),
  ])

  if (!itemsRes.ok) {
    const errorText = await itemsRes.text()
    throw createError({
      statusCode: itemsRes.status,
      statusMessage: `YouTube playlistItems request failed: ${errorText}`,
    })
  }

  if (!metaRes.ok) {
    const errorText = await metaRes.text()
    throw createError({
      statusCode: metaRes.status,
      statusMessage: `YouTube playlists request failed: ${errorText}`,
    })
  }

  const itemsJson = await itemsRes.json() as YouTubePlaylistItemsResponse
  const metaJson = await metaRes.json() as YouTubePlaylistResponse

  const items: PlaylistItem[] = (itemsJson.items || [])
    .map((item) => {
      const snippet = item.snippet
      const id = snippet?.resourceId?.videoId || ''
      if (!id) return null

      const thumbnail = snippet?.thumbnails?.medium?.url
        || snippet?.thumbnails?.high?.url
        || snippet?.thumbnails?.default?.url
        || undefined

      return {
        id,
        title: snippet?.title || 'Untitled video',
        channelTitle: snippet?.channelTitle,
        thumbnail,
      }
    })
    .filter((item): item is PlaylistItem => Boolean(item))

  setHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=900')

  return {
    list,
    title: metaJson.items?.[0]?.snippet?.title || 'YouTube Playlist',
    items,
  }
})
