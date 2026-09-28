<script setup lang="ts">
/**
 * Marks content that exists as a stub and is still being developed
 * (frontmatter `placeholder: true`). Deliberately calm: it's a status,
 * not an error.
 */
import { CircleDashed } from 'lucide-vue-next'

withDefaults(defineProps<{ size?: 'sm' | 'md' }>(), { size: 'sm' })
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-muted-foreground/50 bg-muted/60 font-medium text-muted-foreground"
    :class="size === 'md' ? 'px-3 py-1 text-xs' : 'px-2 py-0.5 text-[11px] leading-4'"
  >
    <CircleDashed :class="size === 'md' ? 'h-3.5 w-3.5' : 'h-3 w-3'" aria-hidden="true" />
    In development
  </span>
</template>
