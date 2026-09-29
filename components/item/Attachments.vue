<script setup lang="ts">
/** Files to download and links to open, from an item's frontmatter `attachments`. */
import { Download, ExternalLink, FileArchive, FileText, File } from 'lucide-vue-next'
import type { ItemAttachment } from '~/composables/useItemData'

defineProps<{ attachments: ItemAttachment[] }>()

const fileIcon = (file: string) => {
  const ext = file.split('.').pop()?.toLowerCase() ?? ''
  if (ext === 'pdf') return FileText
  if (['zip', 'tar', 'gz', 'rar', '7z'].includes(ext)) return FileArchive
  return File
}
</script>

<template>
  <div v-if="attachments.length" class="text-sm">
    <p class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Files and links</p>
    <ul class="mt-2 space-y-2">
      <li v-for="a in attachments" :key="a.file ?? a.url">
        <a
          :href="a.file ?? a.url"
          v-bind="a.file ? { download: '' } : { target: '_blank', rel: 'noopener noreferrer' }"
          class="group flex items-center gap-3 rounded-lg border bg-card p-3 transition-colors hover:bg-muted/50"
        >
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
            <component :is="a.file ? fileIcon(a.file) : ExternalLink" class="h-4 w-4" aria-hidden="true" />
          </span>
          <span class="min-w-0 flex-1 truncate font-medium group-hover:text-primary">{{ a.title }}</span>
          <component :is="a.file ? Download : ExternalLink" class="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
        </a>
      </li>
    </ul>
  </div>
</template>
