<script setup lang="ts">
/**
 * Previous and next in the item's tightest context (its lesson, else its
 * course or pathway), so a student can work through a lesson in order.
 * Planned items without content show as text, not links.
 */
import { ArrowLeft, ArrowRight } from 'lucide-vue-next'
import type { ItemContext } from '~/composables/useItemData'

const props = defineProps<{ contexts: ItemContext[] }>()

const NuxtLink = resolveComponent('NuxtLink')
const context = computed(() => props.contexts.find(c => c.prev || c.next))
</script>

<template>
  <nav v-if="context" class="border-t pt-8" :aria-label="`Previous and next in ${context.title}`">
    <p class="text-sm text-muted-foreground">
      In
      <NuxtLink v-if="context.url" :to="context.url" class="font-medium text-foreground hover:text-primary hover:underline">{{ context.title }}</NuxtLink>
      <span v-else class="font-medium text-foreground">{{ context.title }}</span>
    </p>
    <div class="mt-3 grid gap-3 sm:grid-cols-2">
      <template v-for="side in (['prev', 'next'] as const)" :key="side">
        <component
          :is="context[side]?.url ? NuxtLink : 'div'"
          v-if="context[side]"
          :to="context[side]?.url"
          class="group rounded-lg border p-4 transition-colors"
          :class="[
            side === 'next' ? 'sm:col-start-2 sm:text-right' : '',
            context[side]?.url ? 'hover:border-primary/50' : 'border-dashed',
          ]"
        >
          <span class="flex items-center gap-1.5 text-xs text-muted-foreground" :class="{ 'sm:justify-end': side === 'next' }">
            <ArrowLeft v-if="side === 'prev'" class="h-3.5 w-3.5" aria-hidden="true" />
            {{ side === 'prev' ? 'Previous' : 'Next' }}{{ context[side]?.typeLabel ? ` · ${context[side]?.typeLabel}` : '' }}
            <ArrowRight v-if="side === 'next'" class="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span class="mt-1 block font-medium" :class="context[side]?.url ? 'group-hover:text-primary' : 'text-muted-foreground'">
            {{ context[side]?.title }}
          </span>
        </component>
      </template>
    </div>
  </nav>
</template>
