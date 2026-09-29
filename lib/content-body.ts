/**
 * Helpers for Nuxt Content's compact (minimark) body, where every node is a
 * string or a `[tag, props, ...children]` array. Page templates use them to
 * pull media out of a body (slides, videos, a podcast link) and to render
 * it in parts, e.g. one card per section.
 */

export type MinimarkElement = [string, Record<string, any>, ...MinimarkNode[]]
export type MinimarkNode = string | MinimarkElement

export interface BodyHeading {
  id: string
  text: string
  depth: 2 | 3
  /** Set for headings written as "Step 3: …" */
  step?: number
}

export interface BodySection {
  id: string
  title: string
  heading: MinimarkElement
  nodes: MinimarkNode[]
}

export interface VideoEmbed {
  src: string
  title?: string
  credit?: string
}

export const isElement = (node: unknown): node is MinimarkElement =>
  Array.isArray(node) && typeof node[0] === 'string' && !!node[1] && typeof node[1] === 'object' && !Array.isArray(node[1])

const children = (el: MinimarkElement) => el.slice(2) as MinimarkNode[]

/** Top-level nodes of a document's body. */
export const bodyNodes = (doc: any): MinimarkNode[] =>
  Array.isArray(doc?.body?.value) ? doc.body.value : []

/** The document with its body replaced by `nodes`, for ContentRenderer. */
export const withNodes = (doc: any, nodes: MinimarkNode[]) => ({
  ...doc,
  body: { ...(doc?.body ?? {}), type: 'minimark', value: nodes },
})

export function textOf(node: MinimarkNode): string {
  if (typeof node === 'string') return node
  return isElement(node) ? children(node).map(textOf).join('') : ''
}

const isBlank = (node: MinimarkNode) => typeof node === 'string' ? !node.trim() : false

/** Words of running text, leaving out code blocks. */
export function wordCount(nodes: MinimarkNode[]): number {
  const text = (n: MinimarkNode): string =>
    typeof n === 'string' ? n : isElement(n) && n[0] !== 'pre' ? children(n).map(text).join(' ') : ''
  return nodes.map(text).join(' ').split(/\s+/).filter(Boolean).length
}

/** Elements anywhere in the tree that match. */
export function findElements(nodes: MinimarkNode[], match: (tag: string, props: Record<string, any>) => boolean): MinimarkElement[] {
  const found: MinimarkElement[] = []
  const visit = (node: MinimarkNode) => {
    if (!isElement(node)) return
    if (match(node[0], node[1])) found.push(node)
    children(node).forEach(visit)
  }
  nodes.forEach(visit)
  return found
}

/** Top-level nodes without the ones that match. */
export const withoutElements = (nodes: MinimarkNode[], match: (tag: string, props: Record<string, any>) => boolean) =>
  nodes.filter(node => !(isElement(node) && match(node[0], node[1])))

/** "Step 3: Install Ollama" → { step: 3, rest: "Install Ollama" } */
export function parseStep(title: string): { step?: number, rest: string } {
  const m = title.match(/^step\s*(\d+)\s*[:.\-–—]?\s*(.*)$/i)
  return m ? { step: Number(m[1]), rest: m[2] || title } : { rest: title }
}

/** The h2 and h3 headings, in order (a table of contents). */
export function headingsOf(nodes: MinimarkNode[]): BodyHeading[] {
  return nodes
    .filter(isElement)
    .filter(n => n[0] === 'h2' || n[0] === 'h3')
    .map((n) => {
      const text = textOf(n).trim()
      return { id: String(n[1].id ?? ''), text, depth: n[0] === 'h2' ? 2 as const : 3 as const, step: parseStep(text).step }
    })
    .filter(h => h.id && h.text)
}

/** Split at each `tag` heading: what comes before the first one, then one section per heading. */
export function splitSections(nodes: MinimarkNode[], tag = 'h2'): { intro: MinimarkNode[], sections: BodySection[] } {
  const intro: MinimarkNode[] = []
  const sections: BodySection[] = []
  for (const node of nodes) {
    if (isElement(node) && node[0] === tag) {
      sections.push({ id: String(node[1].id ?? ''), title: textOf(node).trim(), heading: node, nodes: [] })
    }
    else if (sections.length) sections[sections.length - 1]!.nodes.push(node)
    else intro.push(node)
  }
  return { intro, sections }
}

/** Put sections back together, dropping any left with nothing in them. */
export const joinSections = (intro: MinimarkNode[], sections: BodySection[]): MinimarkNode[] => [
  ...intro,
  ...sections.filter(s => s.nodes.some(n => !isBlank(n))).flatMap(s => [s.heading, ...s.nodes]),
]

/** A leading h1 repeats the page title the template already shows. */
export const withoutLeadingTitle = (nodes: MinimarkNode[]) => {
  const first = nodes.findIndex(n => !isBlank(n))
  return first >= 0 && isElement(nodes[first]) && (nodes[first] as MinimarkElement)[0] === 'h1'
    ? nodes.filter((_, i) => i !== first)
    : nodes
}

// ── Media ────────────────────────────────────────────────────────────

const isVideoHost = (src: string) => /youtube\.com|youtu\.be|youtube-nocookie\.com|vimeo\.com/.test(src)

export const isSlidesEmbed = (tag: string) => tag === 'google-slides-component'

export const isVideoEmbed = (tag: string, props: Record<string, any>) =>
  tag === 'video-component'
  || tag === 'youtube-video-component'
  || (tag === 'iframe-component' && isVideoHost(String(props.src ?? '')))

/** Videos embedded in the body (video, YouTube and video-site iframe components). */
export function videosIn(nodes: MinimarkNode[]): VideoEmbed[] {
  return findElements(nodes, isVideoEmbed).map(([tag, props]) => ({
    src: tag === 'youtube-video-component' ? `https://www.youtube.com/watch?v=${props.id}` : String(props.src ?? ''),
    title: props.title ? String(props.title).trim() : undefined,
    credit: props.credit ? String(props.credit) : undefined,
  })).filter(v => v.src)
}

/** Embed URL for a YouTube or Vimeo link (or the link itself for anything else). */
export function videoEmbedUrl(src: string): string {
  try {
    const url = new URL(src)
    const host = url.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${url.pathname.slice(1)}`
    if (host.endsWith('youtube.com') || host === 'youtube-nocookie.com') {
      const id = url.searchParams.get('v') ?? url.pathname.match(/\/embed\/([\w-]{11})/)?.[1]
      if (id) return `https://www.youtube-nocookie.com/embed/${id}`
    }
    if (host === 'vimeo.com') {
      const id = url.pathname.match(/\/(\d+)/)?.[1]
      if (id) return `https://player.vimeo.com/video/${id}`
    }
  }
  catch { /* not a URL: use as is */ }
  return src
}

/** YouTube thumbnail for a video link, if it is one. */
export function videoThumbnail(src: string): string | undefined {
  try {
    const url = new URL(src)
    const host = url.hostname.replace(/^www\./, '')
    const id = host === 'youtu.be' ? url.pathname.slice(1) : host.endsWith('youtube.com') ? url.searchParams.get('v') : null
    return id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : undefined
  }
  catch { return undefined }
}

/** First external link in the body, with its text. */
export function firstLink(nodes: MinimarkNode[]): { href: string, text: string } | undefined {
  const link = findElements(nodes, (tag, props) => tag === 'a' && /^https?:\/\//.test(String(props.href ?? '')))[0]
  return link ? { href: String(link[1].href), text: textOf(link).trim() } : undefined
}
