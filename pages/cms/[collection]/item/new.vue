<script setup lang="ts">
/**
 * CMS Data Item — create a new item in a data-file collection.
 *
 * A static route so it takes precedence over item/[id], keeping "new" usable
 * as an ordinary item id.
 */
import { ChevronLeft } from 'lucide-vue-next'

definePageMeta({
  layout: 'cms',
  middleware: ['cms-auth'],
})

const route = useRoute()
const collectionName = computed(() => route.params.collection as string)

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
          New {{ collection?.label || collectionName }}
        </h1>
      </div>
    </div>

    <CmsDataItemForm :collection="collectionName" :label="collection?.label" />
  </div>
</template>
