<script setup lang="ts">
/**
 * An item's markdown, or just some of its nodes, in the content prose
 * styles. `size="lg"` is the long-form reading size (essays).
 */
import { themes } from '~/composables/useBookTheme'
import { withNodes, type MinimarkNode } from '~/lib/content-body'
import { cn } from '~/lib/utils'

const props = withDefaults(defineProps<{ doc: any, nodes?: MinimarkNode[], size?: 'base' | 'lg' }>(), { size: 'base' })

const value = computed(() => (props.nodes ? withNodes(props.doc, props.nodes) : props.doc))
const hasContent = computed(() =>
  (value.value?.body?.value ?? []).some((n: MinimarkNode) => typeof n !== 'string' || n.trim()),
)

// Body headings one step down from the stock prose sizes, so they sit
// below the template's own section headings (text-2xl). Heading anchor
// links keep the heading color (CollectionItem does this with a scoped
// style; here it travels with the block).
const proseClass = computed(() => cn(
  themes.default.content.proseClass,
  'max-w-none prose-h2:text-2xl prose-h3:text-xl [&_h2]:scroll-mt-20 [&_h3]:scroll-mt-20',
  '[&_:is(h1,h2,h3,h4,h5,h6)_a]:text-inherit [&>:first-child]:mt-0',
  props.size === 'lg' && 'prose-lg prose-p:text-lg prose-p:leading-8 prose-li:text-lg',
))
</script>

<template>
  <ContentRenderer v-if="hasContent" :value="value" :class="proseClass" />
</template>
