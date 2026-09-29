<script setup lang="ts">
/**
 * An article, laid out by its template (see /design/content): "essay"
 * to read, "prompt" for a reading response, "listen" for a podcast.
 * ?embed=true renders it in the embed layout; ?version=<x> shows an
 * archived snapshot where one exists.
 */
definePageMeta({ layout: false })

const { item, isEmbed } = await useItemPage('articles')
</script>

<template>
  <NuxtLayout :name="isEmbed ? 'embed' : 'docs'">
    <ItemPage v-if="item" :item="item" />
    <div v-else class="container py-8">
      <div class="text-center">
        <h1 class="mb-4 text-2xl font-bold">Article not found</h1>
        <NuxtLink to="/articles" class="text-primary hover:underline">← Back to articles</NuxtLink>
      </div>
    </div>
  </NuxtLayout>
</template>
