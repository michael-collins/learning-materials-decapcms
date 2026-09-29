<script setup lang="ts">
/**
 * Renders a markdown snippet the way content pages do, with the content
 * components mapped in. (<MDC> on its own doesn't know them: content pages
 * get them from Nuxt Content's generated component map.)
 */
import Accordion from '~/components/content/Accordion.vue'
import Callout from '~/components/content/Callout.vue'
import CardBlock from '~/components/content/CardBlock.vue'
import Columns from '~/components/content/Columns.vue'
import ContentDivider from '~/components/content/ContentDivider.vue'

defineProps<{ source: string }>()

const components = {
  accordion: Accordion,
  callout: Callout,
  'card-block': CardBlock,
  columns: Columns,
  'content-divider': ContentDivider,
}
</script>

<template>
  <MDC v-slot="{ body, data }" :value="source">
    <MDCRenderer v-if="body" :body="body" :data="data" :components="components" />
  </MDC>
</template>
