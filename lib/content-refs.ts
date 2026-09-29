/**
 * Shared helpers for content references.
 *
 * Outlines point at content with `collection/slug` strings
 * (e.g. `exercises/modeling-a-room`, or `exercises/x/v/1.0.0` for a pinned
 * version). Prerequisites use typed objects written by the CMS
 * (e.g. `{ __typename: 'pathways', pathway: 'cgi-foundations' }`).
 */

export const CONTENT_TYPES = {
  lessons: { field: 'lesson', label: 'Lesson' },
  lectures: { field: 'lecture', label: 'Lecture' },
  tutorials: { field: 'tutorial', label: 'Tutorial' },
  exercises: { field: 'exercise', label: 'Exercise' },
  articles: { field: 'article', label: 'Article' },
  projects: { field: 'project', label: 'Project' },
  specializations: { field: 'specialization', label: 'Specialization' },
  pathways: { field: 'pathway', label: 'Pathway' },
} as const

export type ContentCollection = keyof typeof CONTENT_TYPES

export interface ContentRef {
  collection: ContentCollection
  slug: string
}

const isCollection = (value: unknown): value is ContentCollection =>
  typeof value === 'string' && value in CONTENT_TYPES

/** Parse `collection/slug` into its parts, or null if it isn't a known collection. */
export function parseContentRef(ref?: string | null): ContentRef | null {
  if (!ref) return null
  const slash = ref.indexOf('/')
  if (slash <= 0) return null
  const collection = ref.slice(0, slash)
  const slug = ref.slice(slash + 1)
  return isCollection(collection) && slug ? { collection, slug } : null
}

/** Convert a typed prerequisite (`{ __typename, <field>: slug }`) to a ref. */
export function prerequisiteToRef(prereq: any): ContentRef | null {
  const collection = prereq?.__typename
  if (!isCollection(collection)) return null
  const slug = prereq[CONTENT_TYPES[collection].field]
  return typeof slug === 'string' && slug ? { collection, slug } : null
}

/** Site path for a ref, e.g. `/exercises/modeling-a-room`. */
export const refPath = (ref: ContentRef) => `/${ref.collection}/${ref.slug}`
