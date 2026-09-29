<script setup lang="ts">
/**
 * Pathway page. The layout comes from the pathway's frontmatter `template`
 * (matrix — the default — syllabus or sidebar; compare them at
 * /design/prototypes). ?version=<x> shows an archived snapshot from
 * content/pathways/<slug>/v/<x>.md.
 */
import { routeSlugParts } from '~/lib/utils'
import { buildCourseSchema } from '~/lib/oer-schema-builder'
import TemplateMatrix from '~/components/pathway/template/Matrix.vue'
import TemplateSyllabus from '~/components/pathway/template/Syllabus.vue'
import TemplateSidebar from '~/components/pathway/template/Sidebar.vue'

definePageMeta({ layout: 'docs' })

const route = useRoute()
const origin = useRequestURL().origin
const slug = routeSlugParts(route.params.slug).join('/')
const version = computed(() => (typeof route.query.version === 'string' ? route.query.version : undefined))

const { data: pathway } = await useAsyncData(
  () => `pathway-${slug}-${version.value ?? 'latest'}`,
  () => loadPathway(slug, version.value),
  { watch: [version] },
)

const templates = { matrix: TemplateMatrix, syllabus: TemplateSyllabus, sidebar: TemplateSidebar }
const templateComponent = computed(() => templates[pathway.value?.template ?? 'matrix'] ?? TemplateMatrix)

const oerSchema = computed(() =>
  pathway.value ? buildCourseSchema(pathway.value.doc, pathway.value.specializations, origin) : null,
)

useHead({ title: () => pathway.value?.title ?? 'Pathway not found' })
</script>

<template>
  <div>
    <OERSchemaScript v-if="oerSchema" :schema="oerSchema" />

    <CollectionItem
      v-if="pathway"
      headerless
      wide
      :breadcrumbs="[]"
      :title="pathway.title"
      :description="pathway.description"
      :date="pathway.doc.date"
      :license="pathway.doc.license"
      :ai-license="pathway.doc.aiLicense"
      :author="pathway.doc.author"
      :author-url="pathway.doc.authorUrl"
      :allow-embed="pathway.doc.allowEmbed ?? pathway.doc.meta?.allowEmbed"
      :version-status="pathway.archivedVersion ? 'archived' : undefined"
      :version="pathway.version"
    >
      <component :is="templateComponent" :key="`${pathway.template}-${pathway.version}`" :pathway="pathway" />
    </CollectionItem>

    <div v-else class="container py-8">
      <div class="text-center">
        <h1 class="mb-4 text-2xl font-bold">Pathway not found</h1>
        <NuxtLink to="/pathways" class="text-primary hover:underline">← Back to pathways</NuxtLink>
      </div>
    </div>
  </div>
</template>
