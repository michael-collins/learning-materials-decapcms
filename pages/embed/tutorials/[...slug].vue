<script setup lang="ts">
/**
 * An embeddable tutorial (e.g. inside Canvas): the same template as the
 * tutorial page, without the site chrome. ?version=<x> embeds an
 * archived snapshot where one exists.
 */
definePageMeta({ layout: 'embed' })

const { item } = await useItemPage('tutorials')
</script>

<template>
  <div>
    <ItemPage v-if="item" :item="item" embed />
    <div v-else class="container py-8">
      <div class="text-center">
        <h1 class="mb-4 text-2xl font-bold">Tutorial not found</h1>
      </div>
    </div>
  </div>
</template>
