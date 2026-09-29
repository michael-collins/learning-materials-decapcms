<script setup lang="ts">
/** A titled section on a /design page, linkable by its id. */
defineProps<{ id: string, title: string, description?: string }>()
</script>

<template>
  <section :id="id" class="mb-14 scroll-mt-20">
    <h2 class="text-2xl font-bold tracking-tight">
      <a :href="`#${id}`" class="hover:underline">{{ title }}</a>
    </h2>
    <p v-if="description" class="mt-2 max-w-3xl text-muted-foreground">{{ description }}</p>
    <div class="mt-6">
      <slot />
    </div>
  </section>
</template>
