<script setup lang="ts">
definePageMeta({ layout: 'docs' })
useHead({ title: 'Design system' })

const pages = [
  { to: '/design/tokens', title: 'Tokens', text: 'Colors in light and dark, radius, shadows, the callout palette and the book themes, read straight from the stylesheet.' },
  { to: '/design/type', title: 'Type', text: 'Font families, the type scale and the article (prose) styles used on content pages.' },
  { to: '/design/components', title: 'Components', text: 'The UI primitives, the markdown (MDC) content components and the app components, rendered live.' },
  { to: '/design/pathway', title: 'Pathway blocks', text: 'The building blocks for the pathway page, shown with real pathway data.' },
  { to: '/design/prototypes/a', title: 'Pathway templates', text: 'The three pathway page layouts (matrix, syllabus, sidebar), each shown with CGI Foundations, Game Artist and an in-development pathway.' },
  { to: '/design/content', title: 'Content pages', text: 'Lessons, lectures, tutorials and articles: what each is for, the templates that lay them out, shown with real content.' },
]

const conventions = [
  ['Colors', 'Use the semantic tokens (bg-background, text-foreground, bg-primary, border-border…) rather than raw palette colors, so themes and dark mode work.'],
  ['Dark mode', 'The theme toggle puts .dark on <html>; dark: utilities and the color tokens both follow it.'],
  ['Class merging', 'Components combine classes with cn() from lib/utils (clsx + tailwind-merge).'],
  ['Icons', 'lucide-vue-next components (h-4 w-4 in controls, h-5 w-5 for icon buttons); <Icon name="lucide:…"> for dynamic names.'],
  ['Widths', 'Reading and detail pages: max-w-4xl. Home and overviews: max-w-6xl. Listings: max-w-7xl. Always px-4 sm:px-6 lg:px-8.'],
  ['Status', 'Content still being written carries placeholder: true and shows the In development badge.'],
]
</script>

<template>
  <DesignShell
    title="Design system"
    description="A working reference for how this site looks and behaves: tokens, type and components, rendered from the real code so it stays in sync."
  >
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="p in pages"
        :key="p.to"
        :to="p.to"
        class="group rounded-lg border bg-card p-5 transition-colors hover:border-primary/50"
      >
        <h2 class="font-semibold group-hover:text-primary">{{ p.title }}</h2>
        <p class="mt-2 text-sm text-muted-foreground">{{ p.text }}</p>
      </NuxtLink>
    </div>

    <DesignSection id="conventions" title="Conventions" class="mt-12">
      <dl class="divide-y rounded-lg border">
        <div v-for="[term, text] in conventions" :key="term" class="grid gap-1 p-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
          <dt class="text-sm font-semibold">{{ term }}</dt>
          <dd class="text-sm text-muted-foreground">{{ text }}</dd>
        </div>
      </dl>
    </DesignSection>
  </DesignShell>
</template>
