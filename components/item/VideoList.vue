<script setup lang="ts">
/**
 * The list beside (or below) a video player: the playlist's name and count,
 * then each video with its thumbnail and number, title and who made it.
 * The one playing is marked; choosing another emits `select`.
 *
 * Its parent grid should sit in an `@container`: from 48rem wide (@3xl) the
 * list goes beside the player and fills the player's height, scrolling;
 * narrower, it sits below at full width. `not-prose` keeps article styles
 * off it when it's inside a markdown body.
 */
import { Play } from 'lucide-vue-next'

withDefaults(defineProps<{
  items: { id: string, title?: string, credit?: string, thumbnail?: string }[]
  /** Index of the video playing */
  active?: number
  title?: string
  loading?: boolean
  error?: string | null
}>(), { active: 0 })

const emit = defineEmits<{ select: [index: number] }>()
</script>

<template>
  <div class="not-prose relative min-h-0">
    <div class="flex max-h-[26rem] flex-col overflow-hidden rounded-xl border bg-card @3xl:absolute @3xl:inset-0 @3xl:max-h-none">
      <div class="flex items-baseline justify-between gap-3 border-b px-4 py-3">
        <p class="line-clamp-1 text-sm font-semibold text-foreground">{{ title || 'Playlist' }}</p>
        <p v-if="items.length" class="shrink-0 text-xs text-muted-foreground">
          {{ Math.min(active + 1, items.length) }} of {{ items.length }}
        </p>
      </div>

      <p v-if="loading" class="px-4 py-4 text-sm text-muted-foreground">Loading playlist…</p>
      <p v-else-if="error" class="px-4 py-4 text-sm text-muted-foreground">{{ error }}</p>

      <ol v-else class="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
        <li v-for="(item, i) in items" :key="item.id">
          <button
            type="button"
            class="flex w-full items-start gap-3 rounded-lg p-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :class="i === active ? 'bg-primary/10' : 'hover:bg-muted'"
            :aria-current="i === active ? 'true' : undefined"
            @click="emit('select', i)"
          >
            <span class="relative w-28 shrink-0 overflow-hidden rounded-md bg-muted">
              <img v-if="item.thumbnail" :src="item.thumbnail" alt="" class="aspect-video w-full object-cover" loading="lazy">
              <span v-else class="block aspect-video" />
              <span v-if="i === active" class="absolute inset-0 flex items-center justify-center bg-black/45 text-white">
                <Play class="h-4 w-4 fill-current" aria-hidden="true" />
              </span>
              <span v-else class="absolute bottom-1 left-1 rounded bg-black/70 px-1 font-mono text-[0.65rem] font-semibold leading-4 text-white">
                {{ i + 1 }}
              </span>
            </span>
            <span class="min-w-0 flex-1">
              <span
                class="line-clamp-2 text-sm font-medium leading-snug text-pretty"
                :class="i === active ? 'text-primary' : 'text-foreground'"
              >{{ item.title || `Video ${i + 1}` }}</span>
              <span v-if="item.credit" class="mt-1 block truncate text-xs text-muted-foreground">{{ item.credit }}</span>
            </span>
          </button>
        </li>
      </ol>
    </div>
  </div>
</template>
