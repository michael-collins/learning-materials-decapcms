/**
 * Everything a pathway page shows, resolved in one go (meant for
 * useAsyncData, so it renders on the server): the pathway's own fields,
 * its outline as modules and items, its prerequisites, and — for pathways
 * that don't have an outline yet — their legacy specializations.
 */
import {
  resolveOutline,
  resolvePrerequisites,
  type ResolvedModule,
  type ResolvedPrerequisite,
} from './useOutlineResolver'

export interface PathwayData {
  slug: string
  title: string
  description?: string
  targetRole?: string
  whoItsFor?: string
  courses: string[]
  levels: string[]
  learningObjectives: string[]
  testOutCriteria: string[]
  skills: string[]
  tools: string[]
  image?: string
  imageAlt?: string
  placeholder: boolean
  modules: ResolvedModule[]
  prerequisites: ResolvedPrerequisite[]
  specializations: { slug: string, title: string, description?: string }[]
  /** The content document, for rendering the markdown body (ContentRenderer) */
  doc: any
}

const list = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : typeof value === 'string' && value ? [value] : []

export async function loadPathway(slug: string): Promise<PathwayData | null> {
  const pathway: any = await queryCollection('pathways').path(`/pathways/${slug}`).first()
  if (!pathway) return null

  const [modules, prerequisites] = await Promise.all([
    resolveOutline(pathway.outline),
    resolvePrerequisites(pathway.prerequisites),
  ])

  // Pathways without an outline still list specializations (saving in the
  // CMS can write '' here, hence the array check).
  let specializations: PathwayData['specializations'] = []
  const specSlugs = Array.isArray(pathway.specializations) ? pathway.specializations : []
  if (modules.length === 0 && specSlugs.length > 0) {
    const rows: any[] = await queryCollection('specializations')
      .where('path', 'IN', specSlugs.map((s: string) => `/specializations/${s}`))
      .all()
    specializations = specSlugs
      .map((s: string) => rows.find(r => r.path === `/specializations/${s}`))
      .filter(Boolean)
      .map((r: any) => ({ slug: r.path.split('/').pop(), title: r.title, description: r.description ?? r.meta?.description }))
  }

  return {
    slug,
    title: pathway.title,
    description: pathway.description || undefined,
    targetRole: pathway.targetRole || undefined,
    whoItsFor: pathway.whoItsFor || undefined,
    courses: list(pathway.courses),
    levels: list(pathway.levels),
    learningObjectives: list(pathway.learningObjectives),
    testOutCriteria: list(pathway.testOutCriteria),
    skills: list(pathway.skills),
    tools: list(pathway.tools),
    image: pathway.image || undefined,
    imageAlt: pathway.imageAlt || undefined,
    placeholder: Boolean(pathway.placeholder),
    modules,
    prerequisites,
    specializations,
    doc: pathway,
  }
}
