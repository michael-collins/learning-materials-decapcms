<script setup lang="ts">
/**
 * A lecture, laid out by the "slides" template (see /design/content):
 * the deck first, then the notes and resources.
 * ?embed=true renders it in the embed layout; ?version=<x> shows an
 * archived snapshot where one exists.
 */
definePageMeta({ layout: false })

const { item, isEmbed } = await useItemPage('lectures')
</script>

<template>
  <NuxtLayout :name="isEmbed ? 'embed' : 'docs'">
    <ItemPage v-if="item" :item="item" />
    <div v-else class="container py-8">
      <div class="text-center">
        <h1 class="mb-4 text-2xl font-bold">Lecture not found</h1>
        <NuxtLink to="/lectures" class="text-primary hover:underline">← Back to lectures</NuxtLink>
      </div>
    </div>
  </NuxtLayout>
</template>
