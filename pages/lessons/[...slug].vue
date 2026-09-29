<script setup lang="ts">
/**
 * A lesson, laid out by the "hub" template (see /design/content):
 * introduction, objectives and contents, with where it sits beside them.
 * ?embed=true renders it in the embed layout; ?version=<x> shows an
 * archived snapshot where one exists.
 */
definePageMeta({ layout: false })

const { item, isEmbed } = await useItemPage('lessons')
</script>

<template>
  <NuxtLayout :name="isEmbed ? 'embed' : 'docs'">
    <ItemPage v-if="item" :item="item" />
    <div v-else class="container py-8">
      <div class="text-center">
        <h1 class="mb-4 text-2xl font-bold">Lesson not found</h1>
        <NuxtLink to="/lessons" class="text-primary hover:underline">← Back to lessons</NuxtLink>
      </div>
    </div>
  </NuxtLayout>
</template>
