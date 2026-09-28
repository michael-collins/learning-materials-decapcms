<script setup lang="ts">
/**
 * A level shown as a three-step scale (●○○ / ●●○ / ●●●) plus its name, so
 * the difference reads without relying on color.
 */
const props = defineProps<{ level: string }>()

const steps = computed(() => ({ Beginner: 1, Intermediate: 2, Advanced: 3 } as Record<string, number>)[props.level] ?? 0)
</script>

<template>
  <span class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium leading-4 text-foreground">
    <span class="flex gap-0.5" aria-hidden="true">
      <span
        v-for="i in 3"
        :key="i"
        class="h-1.5 w-1.5 rounded-full"
        :class="i <= steps ? 'bg-primary' : 'bg-border'"
      />
    </span>
    {{ level }}
  </span>
</template>
