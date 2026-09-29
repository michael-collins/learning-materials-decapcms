<script setup lang="ts">
/**
 * Frame for the /design workbench pages: title, section tabs and a
 * light/dark toggle, so every page can be checked in both themes.
 */
import { Moon, Sun } from 'lucide-vue-next'
import Button from '~/components/ui/button/Button.vue'

defineProps<{ title: string, description?: string }>()

const route = useRoute()
const { toggleTheme } = useTheme()

const sections = [
  { label: 'Overview', to: '/design' },
  { label: 'Tokens', to: '/design/tokens' },
  { label: 'Type', to: '/design/type' },
  { label: 'Components', to: '/design/components' },
  { label: 'Pathway blocks', to: '/design/pathway' },
  { label: 'Pathway templates', to: '/design/prototypes/a' },
  { label: 'Content pages', to: '/design/content' },
]

const isActive = (to: string) =>
  to === '/design' ? route.path === '/design' : route.path.startsWith(to.replace(/\/a$/, ''))

useHead({ meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <div class="container mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
    <header class="mb-8 border-b pb-6">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="min-w-0">
          <p class="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Design system</p>
          <h1 class="text-4xl font-bold tracking-tight">{{ title }}</h1>
          <p v-if="description" class="mt-3 max-w-2xl text-lg text-muted-foreground">{{ description }}</p>
        </div>
        <!-- CSS picks icon and label from the .dark class, so SSR and client match -->
        <Button variant="outline" size="sm" @click="toggleTheme">
          <Sun class="hidden h-4 w-4 dark:block" aria-hidden="true" />
          <Moon class="h-4 w-4 dark:hidden" aria-hidden="true" />
          <span class="dark:hidden">Dark mode</span>
          <span class="hidden dark:inline">Light mode</span>
        </Button>
      </div>
      <nav class="mt-6 flex flex-wrap gap-1" aria-label="Design system sections">
        <NuxtLink
          v-for="s in sections"
          :key="s.to"
          :to="s.to"
          class="rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
          :class="isActive(s.to) ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'"
          :aria-current="isActive(s.to) ? 'page' : undefined"
        >
          {{ s.label }}
        </NuxtLink>
      </nav>
    </header>
    <slot />
  </div>
</template>
