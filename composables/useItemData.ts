/**
 * Everything a lesson, lecture, tutorial or article page shows, resolved in
 * one go (meant for useAsyncData, so it renders on the server): the item's
 * own fields, the media its template leads with, where it's used (lesson
 * and pathway outlines, a course's lesson order) with the items either side
 * of it, and which template lays it out.
 *
 * Pass a version to load an archived snapshot (content/<type>/<slug>/v/<version>.md)
 * for types whose collection reads v/ files.
 */
import { CONTENT_TYPES, parseContentRef } from '~/lib/content-refs'
import { buildAssociatedMaterialSchema, buildLessonSchema, buildSupportingMaterialSchema } from '~/lib/oer-schema-builder'
import {
  bodyNodes,
  findElements,
  firstLink,
  headingsOf,
  isSlidesEmbed,
  isVideoEmbed,
  textOf,
  videosIn,
  withoutElements,
  wordCount,
  type BodyHeading,
  type MinimarkNode,
  type VideoEmbed,
} from '~/lib/content-body'
import {
  articleFormat,
  resolveOutline,
  resolvePrerequisites,
  type ResolvedModule,
  type ResolvedPrerequisite,
} from './useOutlineResolver'

export type ItemCollection = 'lessons' | 'lectures' | 'tutorials' | 'articles'

/** The templates each type offers; the first is its default. */
export const ITEM_TEMPLATES = {
  lessons: ['hub'],
  lectures: ['slides'],
  tutorials: ['steps', 'playlist'],
  articles: ['essay', 'prompt', 'listen'],
} as const

export type ItemTemplate = (typeof ITEM_TEMPLATES)[ItemCollection][number]

export interface ItemNeighbor {
  title: string
  url?: string
  typeLabel?: string
}

/** Somewhere an item is used: a lesson's or pathway's outline, or a course's lesson order. */
export interface ItemContext {
  kind: 'lesson' | 'pathway' | 'course'
  title: string
  url?: string
  /** The module or group it's filed under, e.g. "Topics" or "Modeling" */
  group?: string
  /** Position in reading order (from 1), out of `total` */
  position: number
  total: number
  prev?: ItemNeighbor
  next?: ItemNeighbor
}

export interface ItemEpisode {
  url: string
  show?: string
  title: string
  duration?: string
}

export interface ItemMedia {
  slides?: { id: string, title?: string }
  videos: VideoEmbed[]
  episode?: ItemEpisode
}

/** One line in an item's facts panel (see ItemFacts); `to` links the value */
export interface ItemFact {
  label: string
  value: string
  hint?: string
  to?: string
}

/** A download (`file`) or an external link (`url`), as the CMS writes them */
export interface ItemAttachment {
  title: string
  file?: string
  url?: string
}

/** The facts that apply, e.g. `factList(item.difficulty && { label: 'Difficulty', value: item.difficulty })` */
export const factList = (...entries: (ItemFact | false | null | undefined | '' | 0)[]): ItemFact[] =>
  entries.filter((f): f is ItemFact => !!f)

export interface ItemData {
  collection: ItemCollection
  slug: string
  url: string
  typeLabel: string
  /** Layout from frontmatter `template`, or the type's default for this item */
  template: ItemTemplate
  title: string
  description?: string
  authors: { name: string, url?: string }[]
  date?: string
  version?: string
  /** Set when showing an archived snapshot rather than the latest version */
  archivedVersion?: string
  /** The ?version= this was loaded for, whether or not that snapshot exists */
  requestedVersion?: string
  courses: string[]
  tags: string[]
  difficulty?: string
  duration?: string
  order?: number
  wordCount: number
  readingMinutes: number
  objectives: string[]
  prerequisites: ResolvedPrerequisite[]
  image?: string
  imageAlt?: string
  placeholder: boolean
  attachments: ItemAttachment[]
  /** The subject area it belongs to (frontmatter `specialization`) */
  specialization?: { slug: string, title: string }
  /** A lesson's contents */
  outline: ResolvedModule[]
  /** Where it's used, tightest first: lessons, then its course, then pathways */
  contexts: ItemContext[]
  headings: BodyHeading[]
  media: ItemMedia
  /** The content document, for rendering the markdown body */
  doc: any
}

/** Frontmatter keys a collection doesn't declare live under `meta`. */
const read = (doc: any, key: string) => doc?.[key] ?? doc?.meta?.[key]

const list = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string' && !!v) : typeof value === 'string' && value ? [value] : []

/**
 * The template for an item: its frontmatter `template` when its type offers
 * that one; otherwise a default from what the item is. Articles tagged
 * `reading` are reading responses (prompt) and `listening` are podcasts
 * (listen); a tutorial that is mostly videos is a playlist.
 */
export function resolveItemTemplate(collection: ItemCollection, doc: any): ItemTemplate {
  const offered: readonly string[] = ITEM_TEMPLATES[collection]
  const chosen = read(doc, 'template')
  if (typeof chosen === 'string' && offered.includes(chosen)) return chosen as ItemTemplate
  if (collection === 'articles') {
    const format = articleFormat(read(doc, 'tags'))
    if (format === 'reading') return 'prompt'
    if (format === 'listening') return 'listen'
  }
  if (collection === 'tutorials') {
    const nodes = bodyNodes(doc)
    if (videosIn(nodes).length >= 2 && wordCount(withoutElements(nodes, isVideoEmbed)) < 150) return 'playlist'
  }
  return offered[0] as ItemTemplate
}

// ── Where an item is used ────────────────────────────────────────────

interface FlatNode { title: string, content?: string, group?: string }

/** An outline in reading order; each entry keeps the module it's under. */
function flattenOutline(outline: unknown): FlatNode[] {
  const flat: FlatNode[] = []
  const walk = (nodes: any[], group?: string) => {
    for (const node of nodes) {
      const kids = Array.isArray(node?.items) ? node.items : []
      if (node?.content || kids.length === 0) flat.push({ title: String(node?.title ?? ''), content: node?.content, group })
      if (kids.length) walk(kids, group ?? node?.title)
    }
  }
  if (Array.isArray(outline)) outline.forEach(top => walk([top]))
  return flat
}

/** `articles/x`, `articles/x/index` and a pinned `articles/x/v/1.0.0` all mean article x. */
function refTarget(content?: string): { collection: string, slug: string, version?: string } | null {
  const ref = parseContentRef(content ?? null)
  if (!ref) return null
  const pinned = ref.slug.match(/^(.+)\/v\/([^/]+)$/)
  return pinned
    ? { collection: ref.collection, slug: pinned[1]!, version: pinned[2] }
    : { collection: ref.collection, slug: ref.slug.replace(/\/index$/, '') }
}

function neighbor(node?: FlatNode): ItemNeighbor | undefined {
  if (!node) return undefined
  const target = refTarget(node.content)
  if (!target) return { title: node.title }
  const url = `/${target.collection}/${target.slug}${target.version ? `?version=${target.version}` : ''}`
  return { title: node.title, url, typeLabel: CONTENT_TYPES[target.collection as keyof typeof CONTENT_TYPES]?.label }
}

async function findContexts(collection: ItemCollection, slug: string, doc: any): Promise<ItemContext[]> {
  const [lessons, pathways] = await Promise.all([
    queryCollection('lessons').select('path', 'title', 'outline', 'order', 'courses', 'published').all(),
    queryCollection('pathways').select('path', 'title', 'outline', 'published').all(),
  ])

  const found: ItemContext[] = []
  const scan = (kind: 'lesson' | 'pathway', parent: any) => {
    if (parent.published === false || /\/v\/[^/]+$/.test(parent.path)) return
    const flat = flattenOutline(parent.outline)
    const i = flat.findIndex((n) => {
      const t = refTarget(n.content)
      return t?.collection === collection && t.slug === slug
    })
    if (i < 0) return
    found.push({
      kind,
      title: parent.title,
      url: parent.path,
      group: flat[i]!.group,
      position: i + 1,
      total: flat.length,
      prev: neighbor(flat[i - 1]),
      next: neighbor(flat[i + 1]),
    })
  }

  lessons.forEach(l => scan('lesson', l))

  // A lesson with an `order` sits in its course's sequence (DMD 100 lessons 1–5)
  if (collection === 'lessons' && typeof doc.order === 'number') {
    const course = list(doc.courses)[0]
    const siblings = (lessons as any[])
      .filter(l => typeof l.order === 'number' && list(l.courses)[0] === course && l.published !== false)
      .sort((a, b) => a.order - b.order)
    const i = siblings.findIndex(l => l.path === doc.path)
    if (course && i >= 0 && siblings.length > 1) {
      const lesson = (l: any): ItemNeighbor | undefined => l && { title: l.title, url: l.path, typeLabel: `Lesson ${l.order}` }
      found.push({ kind: 'course', title: course, position: i + 1, total: siblings.length, prev: lesson(siblings[i - 1]), next: lesson(siblings[i + 1]) })
    }
  }

  pathways.forEach(p => scan('pathway', p))
  return found
}

// ── Media and people ─────────────────────────────────────────────────

/** A podcast link in a listening article: "Show: Episode" title, first link, "(20:50 min)". */
function episodeOf(doc: any, nodes: MinimarkNode[]): ItemEpisode | undefined {
  const link = firstLink(nodes)
  if (!link) return undefined
  const text = nodes.map(textOf).join(' ')
  const duration = text.match(/\b(\d{1,2}:\d{2}(?::\d{2})?)\s*min/i)?.[1] ?? text.match(/\b\d+\s*min(?:ute)?s?\b/i)?.[0]
  const [show, ...rest] = String(doc.title ?? '').split(':')
  return rest.length
    ? { url: link.href, show: show!.trim(), title: rest.join(':').trim(), duration }
    : { url: link.href, title: link.text || String(doc.title ?? ''), duration }
}

function mediaOf(collection: ItemCollection, doc: any, nodes: MinimarkNode[]): ItemMedia {
  const deckId = read(doc, 'googleSlidesID')
  const deck = findElements(nodes, isSlidesEmbed)[0]
  return {
    slides: deckId
      ? { id: String(deckId), title: doc.title }
      : deck ? { id: String(deck[1].id), title: deck[1].title ? String(deck[1].title) : doc.title } : undefined,
    videos: videosIn(nodes),
    episode: collection === 'articles' ? episodeOf(doc, nodes) : undefined,
  }
}

function authorsOf(doc: any): ItemData['authors'] {
  const authors = read(doc, 'authors')
  if (Array.isArray(authors) && authors.length) {
    return authors
      .map((a: any) => (typeof a === 'string' ? { name: a } : { name: String(a?.name ?? ''), url: a?.url || undefined }))
      .filter(a => a.name)
  }
  const author = read(doc, 'author')
  return author ? [{ name: String(author), url: read(doc, 'authorUrl') || undefined }] : []
}

const OUTLINE_TYPES = ['lectures', 'tutorials', 'exercises', 'articles', 'projects'] as const

/**
 * A lesson's contents as an outline. Lessons without one may still list
 * their contents the older ways: `items` ({ __typename: 'lectures',
 * lecture: 'x' }) or per-type lists (lectures: ['x']). Those become one
 * "Contents" group.
 */
function lessonOutline(doc: any): unknown[] {
  if (Array.isArray(doc.outline) && doc.outline.length) return doc.outline
  const refs: string[] = []
  for (const item of Array.isArray(doc.items) ? doc.items : []) {
    const collection = item?.__typename ?? item?.type
    const field = CONTENT_TYPES[collection as keyof typeof CONTENT_TYPES]?.field
    const slug = field ? item[field] : undefined
    if (typeof slug === 'string' && slug) refs.push(`${collection}/${slug}`)
  }
  for (const collection of OUTLINE_TYPES) {
    for (const slug of list(read(doc, collection))) refs.push(`${collection}/${slug}`)
  }
  return refs.length ? [{ title: 'Contents', items: refs.map(content => ({ content })) }] : []
}

async function specializationOf(doc: any): Promise<ItemData['specialization']> {
  const slug = read(doc, 'specialization')
  if (typeof slug !== 'string' || !slug) return undefined
  const spec: any = await queryCollection('specializations').path(`/specializations/${slug}`).first()
  return spec ? { slug, title: spec.title } : undefined
}

export async function loadItem(collection: ItemCollection, slug: string, version?: string): Promise<ItemData | null> {
  let doc: any = null
  let archivedVersion: string | undefined
  if (version) {
    doc = await queryCollection(collection).path(`/${collection}/${slug}/v/${version}`).first()
    if (doc) archivedVersion = version
  }
  if (!doc) doc = await queryCollection(collection).path(`/${collection}/${slug}`).first()
  if (!doc) return null

  const nodes = bodyNodes(doc)
  const [outline, prerequisites, contexts, specialization] = await Promise.all([
    collection === 'lessons' ? resolveOutline(lessonOutline(doc)) : Promise.resolve([] as ResolvedModule[]),
    resolvePrerequisites(doc.prerequisites),
    findContexts(collection, slug, doc),
    specializationOf(doc),
  ])
  const words = wordCount(nodes)
  const attachments = (Array.isArray(read(doc, 'attachments')) ? read(doc, 'attachments') : [])
    .filter((a: any) => a && (a.file || a.url))
    .map((a: any) => ({ title: String(a.title || a.file || a.url), file: a.file || undefined, url: a.url || undefined }))

  return {
    collection,
    slug,
    url: `/${collection}/${slug}`,
    typeLabel: CONTENT_TYPES[collection].label,
    template: resolveItemTemplate(collection, doc),
    title: doc.title,
    description: read(doc, 'description') || undefined,
    authors: authorsOf(doc),
    date: read(doc, 'date') || undefined,
    version: archivedVersion ?? (read(doc, 'version') || undefined),
    archivedVersion,
    requestedVersion: version,
    courses: [...new Set([...list(read(doc, 'courses')), ...list(read(doc, 'course'))])],
    tags: list(read(doc, 'tags')),
    difficulty: read(doc, 'difficulty') || undefined,
    duration: read(doc, 'estimatedDuration') || undefined,
    order: typeof doc.order === 'number' ? doc.order : undefined,
    wordCount: words,
    readingMinutes: Math.max(1, Math.round(words / 230)),
    objectives: list(read(doc, 'learningObjectives')),
    prerequisites,
    image: read(doc, 'image') || undefined,
    imageAlt: read(doc, 'imageAlt') || undefined,
    placeholder: Boolean(read(doc, 'placeholder')),
    attachments,
    specialization,
    outline,
    contexts,
    headings: headingsOf(nodes),
    media: mediaOf(collection, doc, nodes),
    doc,
  }
}

/**
 * OER Schema (JSON-LD) for an item, with the builder each type has always
 * used: lessons list their lectures, exercises and projects as components.
 */
export function itemSchema(item: ItemData, origin: string) {
  const doc = { ...item.doc, _path: item.url }
  if (item.collection === 'lessons') {
    const parts = (collection: string) => item.outline
      .flatMap(m => m.items)
      .filter(i => i.collection === collection && i.href)
      .map(i => ({ slug: i.href!.split('/').pop(), title: i.title, difficulty: i.difficulty }))
    return buildLessonSchema(
      doc,
      item.specialization as any,
      { lectures: parts('lectures'), exercises: parts('exercises'), projects: parts('projects') } as any,
      origin,
    )
  }
  return item.collection === 'lectures'
    ? buildSupportingMaterialSchema(doc, origin, item.archivedVersion)
    : buildAssociatedMaterialSchema(doc, origin, item.archivedVersion)
}
