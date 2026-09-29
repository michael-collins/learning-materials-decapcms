<script setup lang="ts">
/**
 * Embeddable pathway (e.g. inside Canvas). Same template as the pathway
 * page, without the site chrome; ?version=<x> embeds an archived snapshot.
 */
import { routeSlugParts } from '~/lib/utils'
import { buildCourseSchema } from '~/lib/oer-schema-builder'
import TemplateMatrix from '~/components/pathway/template/Matrix.vue'
import TemplateSyllabus from '~/components/pathway/template/Syllabus.vue'
import TemplateSidebar from '~/components/pathway/template/Sidebar.vue'

definePageMeta({ layout: 'embed' })

const route = useRoute()
const origin = useRequestURL().origin
const slug = routeSlugParts(route.params.slug).join('/')
const version = typeof route.query.version === 'string' ? route.query.version : undefined

const { data: pathway } = await useAsyncData(
  `embed-pathway-${slug}-${version ?? 'latest'}`,
  () => loadPathway(slug, version),
)

const templates = { matrix: TemplateMatrix, syllabus: TemplateSyllabus, sidebar: TemplateSidebar }
const templateComponent = computed(() => templates[pathway.value?.template ?? 'matrix'] ?? TemplateMatrix)

const oerSchema = computed(() =>
  pathway.value ? buildCourseSchema(pathway.value.doc, pathway.value.specializations, origin) : null,
)
</script>

<template>
  <div>
    <OERSchemaScript v-if="oerSchema" :schema="oerSchema" />

    <CollectionItem
      v-if="pathway"
      headerless
      wide
      hide-menu
      :breadcrumbs="[]"
      :title="pathway.title"
      :license="pathway.doc.license"
      :ai-license="pathway.doc.aiLicense"
      :author="pathway.doc.author"
      :author-url="pathway.doc.authorUrl"
      :date="pathway.doc.date"
      :allow-embed="false"
      :version-status="pathway.archivedVersion ? 'archived' : undefined"
      :version="pathway.version"
    >
      <component :is="templateComponent" :pathway="pathway" />
    </CollectionItem>

    <div v-else class="container py-8">
      <div class="text-center">
        <h1 class="mb-4 text-2xl font-bold">Pathway not found</h1>
      </div>
    </div>
  </div>
</template>
