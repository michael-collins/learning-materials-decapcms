<script setup lang="ts">
/**
 * One content page template, rendered with real items: pick a template,
 * then a sample. Each template renders exactly as a page would inside
 * CollectionItem (which adds the options menu and license footer).
 */
import { ITEM_TEMPLATE_GUIDE } from '~/lib/item-templates'
import LessonHub from '~/components/item/template/LessonHub.vue'
import LectureSlides from '~/components/item/template/LectureSlides.vue'
import TutorialSteps from '~/components/item/template/TutorialSteps.vue'
import TutorialPlaylist from '~/components/item/template/TutorialPlaylist.vue'
import ArticleEssay from '~/components/item/template/ArticleEssay.vue'
import ArticlePrompt from '~/components/item/template/ArticlePrompt.vue'
import ArticleListen from '~/components/item/template/ArticleListen.vue'

definePageMeta({ layout: 'docs' })

const route = useRoute()
const id = computed(() => String(route.params.template))
const guide = computed(() => ITEM_TEMPLATE_GUIDE.find(t => t.id === id.value) ?? ITEM_TEMPLATE_GUIDE[0]!)

const components: Record<string, any> = {
  'lesson-hub': LessonHub,
  'lecture-slides': LectureSlides,
  'tutorial-steps': TutorialSteps,
  'tutorial-playlist': TutorialPlaylist,
  'article-essay': ArticleEssay,
  'article-prompt': ArticlePrompt,
  'article-listen': ArticleListen,
}

// The template picker, grouped by type
const types = computed(() => {
  const groups = new Map<string, typeof ITEM_TEMPLATE_GUIDE>()
  for (const t of ITEM_TEMPLATE_GUIDE) groups.set(t.type, [...(groups.get(t.type) ?? []), t])
  return [...groups].map(([type, templates]) => ({ type, templates }))
})

const { data: items } = await useAsyncData(
  () => `design-content-${guide.value.id}`,
  () => Promise.all(guide.value.samples.map(s => loadItem(guide.value.collection, s.slug))),
  { watch: [id] },
)

const selected = ref(0)
watch(id, () => { selected.value = 0 })
const item = computed(() => items.value?.[selected.value] ?? null)

useHead({ title: () => `${guide.value.type}: ${guide.value.name} · Design system` })
</script>

<template>
  <DesignShell
    title="Content pages"
    description="The templates for lessons, lectures, tutorials and articles, rendered with real content. A page picks one in its frontmatter template field, or gets its type's default."
  >
    <div class="mb-8 space-y-5">
      <nav class="flex flex-wrap gap-x-6 gap-y-3" aria-label="Templates">
        <div v-for="g in types" :key="g.type" class="flex items-center gap-1.5">
          <span class="mr-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{{ g.type }}</span>
          <NuxtLink
            v-for="t in g.templates"
            :key="t.id"
            :to="`/design/content/${t.id}`"
            class="rounded-md border px-3 py-1.5 text-sm font-medium transition-colors"
            :class="t.id === guide.id ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted'"
            :aria-current="t.id === guide.id ? 'page' : undefined"
          >
            {{ t.name }}
          </NuxtLink>
        </div>
      </nav>

      <div class="max-w-3xl space-y-2 text-sm">
        <p>{{ guide.job }}</p>
        <p class="text-muted-foreground">
          <span class="font-medium text-foreground">Used for:</span> {{ guide.when }}
          Set it with
          <code class="rounded bg-muted px-1 font-mono text-xs text-foreground">template: {{ guide.template }}</code>.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2 border-t pt-4">
        <span class="text-sm text-muted-foreground">Show:</span>
        <button
          v-for="(s, i) in guide.samples"
          :key="s.slug"
          type="button"
          class="rounded-full border px-3 py-1 text-sm transition-colors"
          :class="i === selected ? 'border-foreground bg-foreground text-background' : 'hover:bg-muted'"
          :aria-pressed="i === selected"
          @click="selected = i"
        >
          {{ items?.[i]?.title ?? s.slug }} <span class="opacity-70">· {{ s.note }}</span>
        </button>
      </div>
    </div>

    <div v-if="item" class="rounded-xl border bg-background p-6 sm:p-10">
      <component :is="components[guide.id]" :key="`${guide.id}-${selected}`" :item="item" />
    </div>
    <p v-else class="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
      This sample ({{ guide.samples[selected]?.slug }}) wasn't found.
    </p>
  </DesignShell>
</template>
