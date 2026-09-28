<script setup lang="ts">
/**
 * CMS Data Item — edit one item of a data-file collection (e.g. a resource).
 *
 * Data-file items have no markdown body or version history, so they get this
 * route rather than the folder-collection editor.
 */
import { ChevronLeft } from 'lucide-vue-next'

definePageMeta({
  layout: 'cms',
  middleware: ['cms-auth'],
})

const route = useRoute()
const collectionName = computed(() => route.params.collection as string)
const id = computed(() => route.params.id as string)

const { getCollection } = useCmsConfig()
const collection = computed(() => getCollection(collectionName.value))
</script>

<template>
  <div class="p-6 md:p-8">
    <div class="mb-6">
      <div class="flex items-center gap-2">
        <NuxtLink
          :to="`/cms/${collectionName}`"
          class="text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft class="h-4 w-4" />
        </NuxtLink>
        <h1 class="text-2xl font-bold tracking-tight">
          Edit {{ collection?.label || collectionName }}
        </h1>
      </div>
      <p class="mt-0.5 text-sm text-muted-foreground">{{ id }}</p>
    </div>

    <CmsDataItemForm
      :collection="collectionName"
      :id="id"
      :label="collection?.label"
    />
  </div>
</template>
