<script setup lang="ts">
/**
 * A tutorial, laid out by its template (see /design/content): "steps"
 * for a written walkthrough, "playlist" for a series of videos.
 * ?embed=true renders it in the embed layout; ?version=<x> shows an
 * archived snapshot where one exists.
 */
definePageMeta({ layout: false })

const { item, isEmbed } = await useItemPage('tutorials')
</script>

<template>
  <NuxtLayout :name="isEmbed ? 'embed' : 'docs'">
    <ItemPage v-if="item" :item="item" />
    <div v-else class="container py-8">
      <div class="text-center">
        <h1 class="mb-4 text-2xl font-bold">Tutorial not found</h1>
        <NuxtLink to="/tutorials" class="text-primary hover:underline">← Back to tutorials</NuxtLink>
      </div>
    </div>
  </NuxtLayout>
</template>
