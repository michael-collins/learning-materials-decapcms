/**
 * Data-file collection helpers.
 *
 * File collections (`files:` in config.yml) point at a JSON data file rather
 * than a folder of markdown. Their editable content is a single list field
 * whose items are edited individually — see `content/data/resources.json`.
 *
 * Shared by the /api/cms/data endpoints and the CMS UI so both agree on how a
 * collection name resolves to a file path, an item list, and an item id.
 */
import type { CmsCollectionDef, CmsFieldDef, CmsFileEntry } from './config-types'

/** Default id field when a list doesn't declare `identifier_field` */
export const DEFAULT_ITEM_ID_FIELD = 'id'

/**
 * Find a file entry within a file collection.
 * Falls back to the only entry when no name is given.
 */
export function findFileEntry(
  col: CmsCollectionDef,
  fileName?: string
): CmsFileEntry | undefined {
  if (!col.files?.length) return undefined
  if (!fileName) return col.files[0]
  return col.files.find((f) => f.name === fileName)
}

/**
 * The list field holding the entry's editable items.
 *
 * Prefers a list that declares `identifier_field` (the explicit signal that its
 * items are individually addressable); otherwise falls back to the only
 * structured list present, which covers simple single-list data files.
 */
export function getItemListField(entry: CmsFileEntry): CmsFieldDef | undefined {
  const lists = (entry.fields ?? []).filter(
    (f) => f.widget === 'list' && f.fields && f.fields.length > 0
  )
  return lists.find((f) => f.identifier_field) ?? (lists.length === 1 ? lists[0] : undefined)
}

/** Name of the field carrying each item's stable id */
export function getItemIdField(listField: CmsFieldDef): string {
  return listField.identifier_field ?? DEFAULT_ITEM_ID_FIELD
}

/**
 * Resolve a file collection to everything needed to read or write it.
 * Returns null when the collection isn't a per-item-editable data file.
 */
export function resolveDataFile(
  col: CmsCollectionDef,
  fileName?: string
): {
  entry: CmsFileEntry
  /** Repo-relative path, e.g. 'content/data/resources.json' */
  path: string
  /** The list field holding the items */
  listField: CmsFieldDef
  /** Top-level JSON key wrapping the items, e.g. 'resources' */
  itemsKey: string
  /** Field within each item carrying its stable id */
  idField: string
} | null {
  const entry = findFileEntry(col, fileName)
  if (!entry) return null

  const listField = getItemListField(entry)
  if (!listField) return null

  return {
    entry,
    path: entry.file,
    listField,
    itemsKey: listField.name,
    idField: getItemIdField(listField),
  }
}

/**
 * Read the item array out of a parsed data file.
 * Tolerates a missing key so a newly created file starts empty.
 */
export function getItems(data: Record<string, any>, itemsKey: string): Record<string, any>[] {
  const items = data?.[itemsKey]
  return Array.isArray(items) ? items : []
}

/**
 * Slugify a string into an id fragment.
 * Mirrors the migration that seeded the existing resource ids.
 */
export function slugifyId(str: string): string {
  return String(str ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Build an id from `source` that doesn't collide with `taken`.
 * Ids are assigned once at creation and never re-derived, so renaming an item
 * cannot silently break references to it.
 */
export function makeUniqueId(source: string, taken: Iterable<string>, fallback = 'item'): string {
  const existing = new Set(taken)
  const base = slugifyId(source) || fallback
  let id = base
  let n = 2
  while (existing.has(id)) id = `${base}-${n++}`
  return id
}

/** Serialize a data file the way the repo stores it (2-space indent, trailing newline) */
export function stringifyDataFile(data: unknown): string {
  return JSON.stringify(data, null, 2) + '\n'
}

/**
 * The field whose value seeds a new item's id — the first plain string field
 * that isn't the id itself (e.g. a resource's `name`).
 */
export function getItemLabelField(listField: CmsFieldDef, idField: string): string | undefined {
  return (listField.fields ?? []).find((f) => f.widget === 'string' && f.name !== idField)?.name
}

/**
 * Insert or replace a single item in `items`, returning a new array.
 *
 * A new item is assigned an id unique against the current file. An existing
 * item is matched by id and keeps it, so renaming can never re-key an entry
 * that other content may reference.
 *
 * Throws when updating an id that isn't present, or creating one that is.
 */
export function upsertItem(
  items: Record<string, any>[],
  options: {
    item: Record<string, any>
    idField: string
    labelField?: string
    isNew?: boolean
  }
): { items: Record<string, any>[]; id: string } {
  const { item, idField, labelField, isNew } = options
  const taken = items.map((i) => i?.[idField]).filter(Boolean)

  if (isNew) {
    const { [idField]: requested, ...rest } = item
    if (requested && taken.includes(requested)) {
      throw new Error(`An item with ${idField} "${requested}" already exists`)
    }
    const id = requested || makeUniqueId(labelField ? item[labelField] : '', taken)
    // id first, matching how existing entries are stored
    return { items: [...items, { [idField]: id, ...rest }], id }
  }

  const id = item[idField]
  const index = items.findIndex((i) => i?.[idField] === id)
  if (index === -1) {
    throw new Error(`No item with ${idField} "${id}" to update`)
  }

  const next = [...items]
  next[index] = { ...items[index], ...item, [idField]: id }
  return { items: next, id }
}

/** Remove an item by id, returning a new array. Throws when it isn't present. */
export function removeItem(
  items: Record<string, any>[],
  id: string,
  idField: string
): Record<string, any>[] {
  const index = items.findIndex((i) => i?.[idField] === id)
  if (index === -1) {
    throw new Error(`No item with ${idField} "${id}" to delete`)
  }
  return items.filter((_, i) => i !== index)
}
