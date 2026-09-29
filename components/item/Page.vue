<script setup lang="ts">
/**
 * A lesson, lecture, tutorial or article page: its OER Schema, and
 * CollectionItem's frame (the options menu with versions and embed code,
 * the citation and license footer) around the item's template. `embed` is
 * for the /embed pages: no menu, no embed option.
 */
import { itemSchema, type ItemData } from '~/composables/useItemData'
import { ITEM_TEMPLATE_COMPONENTS } from '~/lib/item-templates'

const props = defineProps<{ item: ItemData, embed?: boolean }>()

const origin = useRequestURL().origin
const schema = computed(() => itemSchema(props.item, origin))

/** Frontmatter keys a collection doesn't declare live under `meta`. */
const read = (key: string) => props.item.doc?.[key] ?? props.item.doc?.meta?.[key]
</script>

<template>
  <div>
    <OERSchemaScript :schema="schema" />
    <CollectionItem
      headerless
      wide
      :hide-menu="embed"
      :breadcrumbs="[]"
      :title="item.title"
      :description="item.description"
      :date="item.date"
      :authors="item.authors"
      :license="read('license')"
      :ai-license="read('aiLicense')"
      :allow-embed="embed ? false : read('allowEmbed')"
      :version-status="item.archivedVersion ? 'archived' : read('versionStatus')"
      :version="item.version"
    >
      <component :is="ITEM_TEMPLATE_COMPONENTS[item.template]" :key="`${item.template}-${item.version}`" :item="item" />
    </CollectionItem>
  </div>
</template>
