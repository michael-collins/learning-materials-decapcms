<script setup lang="ts">
/** One item in a pathway module or lesson: what it is, where it goes, and its status. */
import { BookOpen, CircleAlert, Clock, Dumbbell, FileText, FolderKanban, Headphones, Lightbulb, PenLine, Presentation } from 'lucide-vue-next'
import type { ResolvedOutlineItem } from '~/composables/useOutlineResolver'

const props = withDefaults(defineProps<{ item: ResolvedOutlineItem, showLevel?: boolean }>(), { showLevel: true })

const icons: Record<string, any> = {
  lessons: BookOpen,
  lectures: Presentation,
  tutorials: Lightbulb,
  exercises: Dumbbell,
  projects: FolderKanban,
  articles: FileText,
  reading: PenLine,
  listening: Headphones,
}
const icon = computed(() =>
  props.item.missing ? CircleAlert : icons[props.item.format ?? props.item.collection ?? ''] ?? FileText,
)
</script>

<template>
  <div class="flex items-start gap-3 py-2.5">
    <span
      class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border"
      :class="item.missing ? 'border-destructive/40 text-destructive' : 'border-border bg-muted/40 text-muted-foreground'"
    >
      <component :is="icon" class="h-3.5 w-3.5" aria-hidden="true" />
    </span>
    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
        <NuxtLink v-if="item.href" :to="item.href" class="font-medium text-foreground hover:text-primary hover:underline">
          {{ item.title }}
        </NuxtLink>
        <span v-else class="font-medium text-muted-foreground">{{ item.title }}</span>
        <PathwayLevelChip v-if="showLevel && item.level" :level="item.level" />
        <InDevelopmentBadge v-if="item.placeholder && !item.missing" />
      </div>
      <p class="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
        <span v-if="item.missing" class="text-destructive">Linked content not found</span>
        <span v-else-if="item.typeLabel">{{ item.typeLabel }}</span>
        <span v-else>Planned</span>
        <span v-if="item.estimatedDuration" class="inline-flex items-center gap-1">
          <Clock class="h-3 w-3" aria-hidden="true" /> {{ item.estimatedDuration }}
        </span>
      </p>
    </div>
  </div>
</template>
