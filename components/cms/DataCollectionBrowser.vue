<script setup lang="ts">
/**
 * DataCollectionBrowser — lists the items of a data-file collection.
 *
 * The folder-collection browser's counterpart for collections whose entries
 * live as a list inside one JSON file (e.g. Resources). Presents one row per
 * item with search, sort and pagination, linking to the per-item editor.
 *
 * Columns are derived from the item field definitions in config.yml rather
 * than hardcoded, so this works for any data-file collection.
 */
import type { CmsCollection, CmsFieldDef } from '~/lib/cms/config-types'
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Plus,
  FileText,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Pencil,
  ExternalLink,
} from 'lucide-vue-next'

const props = defineProps<{
  collection: CmsCollection
}>()

const collectionName = computed(() => props.collection.name)
const { items, fields, idField, filePath, status, refresh } = useCmsDataFile(collectionName)

// ─── Derive display columns from the field config ────────
/** Primary label — the first plain string field (e.g. a resource's `name`) */
const labelField = computed(
  () => fields.value.find((f) => f.widget === 'string' && f.name !== idField.value)?.name
)
/** Secondary line under the title */
const descriptionField = computed(
  () => fields.value.find((f) => f.name === 'description' || f.widget === 'text')?.name
)
/** Shown as a badge — the first select field (e.g. a resource's `type`) */
const badgeField = computed(() => fields.value.find((f) => f.widget === 'select')?.name)
/** An external link to open, if the item has a url */
const urlField = computed(() => fields.value.find((f) => f.name === 'url')?.name)

const sortableFields = computed(() =>
  fields.value
    .filter(
      (f: CmsFieldDef) =>
        (f.widget === 'string' || f.widget === 'select') && f.name !== idField.value
    )
    .map((f) => f.name)
)

// ─── Search / sort / paginate ────────────────────────────
const search = ref('')
const sortBy = ref('')
const sortDir = ref<'asc' | 'desc'>('asc')
const page = ref(1)
const perPage = 20

// Default the sort to the primary label once the config has loaded
watchEffect(() => {
  if (!sortBy.value && labelField.value) sortBy.value = labelField.value
})

function toggleSort(field: string) {
  if (sortBy.value === field) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = field
    sortDir.value = 'asc'
  }
}

/** Flatten an item's searchable values, including nested lists like tags */
function searchableText(item: Record<string, any>): string {
  return Object.values(item)
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .filter((v) => typeof v === 'string' || typeof v === 'number')
    .join(' ')
    .toLowerCase()
}

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  const result = q ? items.value.filter((i) => searchableText(i).includes(q)) : [...items.value]

  const key = sortBy.value
  if (key) {
    result.sort((a, b) => {
      const av = String(a?.[key] ?? '').toLowerCase()
      const bv = String(b?.[key] ?? '').toLowerCase()
      return sortDir.value === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
    })
  }
  return result
})

const totalItems = computed(() => filtered.value.length)
const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / perPage)))
const paged = computed(() => filtered.value.slice((page.value - 1) * perPage, page.value * perPage))

// Searching or re-sorting invalidates the current page offset
watch([search, sortBy, sortDir], () => {
  page.value = 1
})

function itemUrl(item: Record<string, any>) {
  return `/cms/${collectionName.value}/item/${item[idField.value]}`
}
</script>

<template>
  <div class="p-6 md:p-8">
    <!-- Header -->
    <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div class="flex items-center gap-2">
          <NuxtLink to="/cms" class="text-muted-foreground hover:text-foreground">
            <ChevronLeft class="h-4 w-4" />
          </NuxtLink>
          <h1 class="text-2xl font-bold tracking-tight">
            {{ collection.label || collectionName }}
          </h1>
        </div>
        <p class="mt-0.5 text-sm text-muted-foreground">
          {{ totalItems }} items
          <template v-if="filePath"> · {{ filePath }}</template>
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          class="flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors hover:bg-accent"
          title="Refresh"
          @click="refresh()"
        >
          <RefreshCw class="h-4 w-4" />
        </button>
        <NuxtLink
          :to="`/cms/${collectionName}/item/new`"
          class="flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus class="h-4 w-4" />
          <span class="hidden sm:inline">New</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Search & Sort -->
    <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div class="relative flex-1">
        <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          v-model="search"
          type="text"
          placeholder="Search items..."
          class="flex h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </div>
      <div v-if="sortableFields.length" class="flex flex-wrap items-center gap-2">
        <span class="text-xs text-muted-foreground">Sort:</span>
        <button
          v-for="field in sortableFields"
          :key="field"
          :class="[
            'flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors',
            sortBy === field ? 'border-primary bg-primary/10 text-primary' : 'hover:bg-accent',
          ]"
          @click="toggleSort(field)"
        >
          {{ field }}
          <component
            :is="sortBy === field ? (sortDir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown"
            class="h-3 w-3"
          />
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="status === 'pending'" class="space-y-2">
      <div v-for="i in 8" :key="i" class="h-14 animate-pulse rounded-md bg-muted" />
    </div>

    <!-- Empty -->
    <div
      v-else-if="totalItems === 0"
      class="flex flex-col items-center justify-center rounded-lg border border-dashed py-16"
    >
      <FileText class="mb-3 h-10 w-10 text-muted-foreground/50" />
      <p class="text-sm text-muted-foreground">
        {{ search ? 'No items match your search.' : 'No items in this collection yet.' }}
      </p>
      <NuxtLink
        v-if="!search"
        :to="`/cms/${collectionName}/item/new`"
        class="mt-3 flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
      >
        <Plus class="h-4 w-4" />
        Create First Item
      </NuxtLink>
    </div>

    <!-- Item list -->
    <div v-else class="space-y-1">
      <NuxtLink
        v-for="item in paged"
        :key="item[idField]"
        :to="itemUrl(item)"
        class="group flex items-center gap-3 rounded-md border bg-card px-4 py-3 transition-colors hover:border-primary/50 hover:bg-accent/50"
      >
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted">
          <FileText class="h-4 w-4 text-muted-foreground" />
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="truncate font-medium">
              {{ (labelField && item[labelField]) || item[idField] }}
            </span>
            <span
              v-if="badgeField && item[badgeField]"
              class="shrink-0 rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-medium text-blue-600 dark:text-blue-400"
            >
              {{ item[badgeField] }}
            </span>
          </div>
          <p
            v-if="descriptionField && item[descriptionField]"
            class="mt-0.5 truncate text-xs text-muted-foreground"
          >
            {{ item[descriptionField] }}
          </p>
        </div>

        <div class="hidden shrink-0 items-center gap-3 text-xs text-muted-foreground sm:flex">
          <a
            v-if="urlField && item[urlField]"
            :href="item[urlField]"
            target="_blank"
            rel="noopener noreferrer"
            class="rounded p-1 opacity-0 transition-opacity hover:bg-accent group-hover:opacity-100"
            title="Open link"
            @click.stop
          >
            <ExternalLink class="h-3.5 w-3.5" />
          </a>
          <span class="rounded p-1 opacity-0 transition-opacity group-hover:opacity-100" title="Edit">
            <Pencil class="h-3.5 w-3.5" />
          </span>
        </div>
      </NuxtLink>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="mt-6 flex items-center justify-between">
      <p class="text-sm text-muted-foreground">Page {{ page }} of {{ totalPages }}</p>
      <div class="flex items-center gap-1">
        <button
          :disabled="page <= 1"
          class="rounded-md border p-2 transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50"
          @click="page--"
        >
          <ChevronLeft class="h-4 w-4" />
        </button>
        <button
          :disabled="page >= totalPages"
          class="rounded-md border p-2 transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50"
          @click="page++"
        >
          <ChevronRight class="h-4 w-4" />
        </button>
      </div>
    </div>
  </div>
</template>
