/**
 * Everything a pathway page shows, resolved in one go (meant for
 * useAsyncData, so it renders on the server): the pathway's own fields,
 * its outline as modules and items, its prerequisites, and — for pathways
 * that don't have an outline yet — their legacy specializations.
 *
 * Pass a version to load an archived snapshot (content/pathways/<slug>/v/<version>.md).
 */
import {
  resolveOutline,
  resolvePrerequisites,
  type ResolvedModule,
  type ResolvedPrerequisite,
} from './useOutlineResolver'

export type PathwayTemplate = 'matrix' | 'syllabus' | 'sidebar'
export const PATHWAY_TEMPLATES: PathwayTemplate[] = ['matrix', 'syllabus', 'sidebar']

/** The pathway every other pathway builds on (DART 203, or a first run of DART 303) */
export const FOUNDATIONS_SLUG = 'cgi-foundations'

export interface PathwayData {
  slug: string
  title: string
  /** Page layout from frontmatter `template` (default matrix) */
  template: PathwayTemplate
  /** The version shown (frontmatter `version`, or the requested snapshot) */
  version?: string
  /** Set when showing an archived snapshot rather than the latest version */
  archivedVersion?: string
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
  /** Free-text prerequisites (older snapshots write these instead of references) */
  prerequisiteNotes: string[]
  specializations: { slug: string, title: string, description?: string }[]
  /** The content document, for rendering the markdown body (ContentRenderer) */
  doc: any
}

/** A pathway as the /pathways index lists it */
export interface PathwayListItem {
  slug: string
  title: string
  description?: string
  targetRole?: string
  courses: string[]
  levels: string[]
  placeholder: boolean
}

const list = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : typeof value === 'string' && value ? [value] : []

export async function loadPathway(slug: string, version?: string): Promise<PathwayData | null> {
  // An archived snapshot when one exists for the requested version, else the latest
  let pathway: any = null
  let archivedVersion: string | undefined
  if (version) {
    pathway = await queryCollection('pathways').path(`/pathways/${slug}/v/${version}`).first()
    if (pathway) archivedVersion = version
  }
  if (!pathway) pathway = await queryCollection('pathways').path(`/pathways/${slug}`).first()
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

  const template = PATHWAY_TEMPLATES.includes(pathway.template) ? pathway.template : 'matrix'

  return {
    slug,
    title: pathway.title,
    template,
    version: archivedVersion ?? (pathway.version || pathway.meta?.version || undefined),
    archivedVersion,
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
    prerequisiteNotes: list(pathway.prerequisites),
    specializations,
    doc: pathway,
  }
}
