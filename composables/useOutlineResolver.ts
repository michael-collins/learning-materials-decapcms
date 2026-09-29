/**
 * useOutlineResolver — turns an outline (pathways, lessons, books) into
 * display-ready modules and items, and resolves typed prerequisites.
 *
 * - One query per collection (`path IN (...)`), so it's cheap to run inside
 *   useAsyncData on the server.
 * - References that don't resolve are kept and marked `missing`.
 * - Nodes with a title but no `content` are planned items: shown as
 *   placeholders without a link.
 * - `level` is inherited down the tree; untagged items apply at every level.
 */
import {
  CONTENT_TYPES,
  parseContentRef,
  prerequisiteToRef,
  refPath,
  type ContentCollection,
  type ContentRef,
} from '~/lib/content-refs'

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const
export type Level = (typeof LEVELS)[number]

/** What an article is for, from its tags: a reading response or a listening (podcast) page. */
export type ArticleFormat = 'reading' | 'listening'

export function articleFormat(tags: unknown): ArticleFormat | undefined {
  const list = Array.isArray(tags) ? tags.map(t => String(t).toLowerCase()) : []
  return list.includes('reading') ? 'reading' : list.includes('listening') ? 'listening' : undefined
}

const FORMAT_LABELS: Record<ArticleFormat, string> = { reading: 'Reading response', listening: 'Listening' }

export interface ResolvedOutlineItem {
  title: string
  /** Title of the nearest ancestor below the module that has children (sub-group). */
  groupTitle?: string
  collection?: ContentCollection
  /** For articles: a reading response or a listening page */
  format?: ArticleFormat
  typeLabel?: string
  href?: string
  description?: string
  level?: Level
  difficulty?: string
  estimatedDuration?: string
  /** In development: flagged `placeholder: true`, or planned with no content yet. */
  placeholder: boolean
  /** Points at content that doesn't exist. */
  missing: boolean
}

export interface ResolvedModule {
  title: string
  items: ResolvedOutlineItem[]
}

export interface ResolvedPrerequisite {
  type: string
  title: string
  description?: string
  estimatedDuration?: string
  url: string
  missing: boolean
}

const isLevel = (value: unknown): value is Level => LEVELS.includes(value as Level)

/** Frontmatter keys a collection doesn't declare live under `meta`. */
const read = (entry: any, key: string) => entry?.[key] ?? entry?.meta?.[key]

/** Fetch content for refs: one `path IN (...)` query per collection. */
async function fetchRefs(refs: ContentRef[]): Promise<Map<string, any>> {
  const pathsByCollection = new Map<ContentCollection, Set<string>>()
  for (const ref of refs) {
    const paths = pathsByCollection.get(ref.collection) ?? new Set<string>()
    paths.add(refPath(ref))
    pathsByCollection.set(ref.collection, paths)
  }

  const found = new Map<string, any>()
  await Promise.all(
    [...pathsByCollection].map(async ([collection, paths]) => {
      const rows = await queryCollection(collection as any)
        .where('path', 'IN', [...paths])
        .all()
      for (const row of rows as any[]) found.set(row.path, row)
    }),
  )
  return found
}

export async function resolveOutline(outline: unknown): Promise<ResolvedModule[]> {
  if (!Array.isArray(outline) || outline.length === 0) return []

  type Pending = { node: any, ref: ContentRef | null, groupTitle?: string, level?: Level }
  const modules: { title: string, pending: Pending[] }[] = []

  const walk = (nodes: any[], target: Pending[], groupTitle: string | undefined, level: Level | undefined, depth: number) => {
    for (const node of nodes) {
      const nodeLevel = isLevel(node?.level) ? node.level : level
      const hasChildren = Array.isArray(node?.items) && node.items.length > 0
      const ref = parseContentRef(node?.content)
      // A node is an item if it points at content, or if it's a planned leaf.
      if (ref || !hasChildren) target.push({ node, ref, groupTitle, level: nodeLevel })
      if (hasChildren) walk(node.items, target, depth >= 1 ? node.title : groupTitle, nodeLevel, depth + 1)
    }
  }

  for (const top of outline as any[]) {
    const hasChildren = Array.isArray(top?.items) && top.items.length > 0
    const pending: Pending[] = []
    if (parseContentRef(top?.content) || !hasChildren) {
      // A top-level item without a module heading becomes its own module.
      walk([{ ...top, items: undefined }], pending, undefined, undefined, 1)
    }
    if (hasChildren) walk(top.items, pending, undefined, isLevel(top.level) ? top.level : undefined, 1)
    modules.push({ title: top?.title ?? '', pending })
  }

  const refs = modules.flatMap(m => m.pending.map(p => p.ref)).filter((r): r is ContentRef => !!r)
  const found = await fetchRefs(refs)

  return modules.map(({ title, pending }) => ({
    title,
    items: pending.map(({ node, ref, groupTitle, level }) => {
      const entry = ref ? found.get(refPath(ref)) : undefined
      const format = ref?.collection === 'articles' ? articleFormat(read(entry, 'tags')) : undefined
      return {
        // The outline's own label wins: lessons use it for context the
        // item's title lacks ("Chapter 3. …", "Daily design journal: Report in")
        title: node?.title || entry?.title || ref?.slug || '',
        groupTitle,
        collection: ref?.collection,
        format,
        typeLabel: format ? FORMAT_LABELS[format] : ref ? CONTENT_TYPES[ref.collection].label : undefined,
        href: ref && entry ? refPath(ref) : undefined,
        description: entry?.description || undefined,
        level,
        difficulty: read(entry, 'difficulty') || undefined,
        estimatedDuration: read(entry, 'estimatedDuration') || undefined,
        placeholder: ref ? Boolean(read(entry, 'placeholder')) : true,
        missing: !!ref && !entry,
      }
    }),
  }))
}

/** Keep items for a level; untagged items apply at every level. */
export function filterModulesByLevel(modules: ResolvedModule[], level: Level | null | undefined): ResolvedModule[] {
  if (!level) return modules
  return modules
    .map(m => ({ ...m, items: m.items.filter(i => !i.level || i.level === level) }))
    .filter(m => m.items.length > 0)
}

export async function resolvePrerequisites(prerequisites: unknown): Promise<ResolvedPrerequisite[]> {
  if (!Array.isArray(prerequisites)) return []
  const refs = prerequisites.map(prerequisiteToRef).filter((r): r is ContentRef => !!r)
  const found = await fetchRefs(refs)
  return refs.map((ref) => {
    const entry = found.get(refPath(ref))
    return {
      type: CONTENT_TYPES[ref.collection].label,
      title: entry?.title ?? ref.slug,
      description: entry?.description || undefined,
      estimatedDuration: read(entry, 'estimatedDuration') || undefined,
      url: refPath(ref),
      missing: !entry,
    }
  })
}

export function useOutlineResolver() {
  return { resolveOutline, resolvePrerequisites, filterModulesByLevel, LEVELS }
}
