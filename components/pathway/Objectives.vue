<script setup lang="ts">
/** What a student will be able to do after the pathway. */
import { Check } from 'lucide-vue-next'

defineProps<{ objectives: string[], columns?: 1 | 2 }>()
</script>

<template>
  <ul v-if="objectives.length" class="grid gap-x-8 gap-y-2.5" :class="columns === 2 ? 'md:grid-cols-2' : ''">
    <li v-for="o in objectives" :key="o" class="flex items-start gap-2.5 text-sm leading-6">
      <Check class="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <span>{{ o }}</span>
    </li>
  </ul>
</template>
