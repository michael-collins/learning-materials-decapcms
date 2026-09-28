/**
 * GET /api/cms/data/read
 *
 * Read a data-file collection's items (e.g. content/data/resources.json).
 * - In development: reads from the local filesystem
 * - In production (Netlify): reads from the GitHub API
 *
 * Query params:
 * - collection: collection name (e.g. 'resources')
 * - file: (optional) file entry name — defaults to the collection's only entry
 * - id: (optional) return just this item, 404ing if it's absent
 * - token: (optional) GitHub PAT for auth in production
 */
import { getItems } from '~/lib/cms/data-file'
import { getCmsConfig } from '~/server/utils/config-parser-server'
import { tryExtractAuthToken } from '~/server/utils/auth'
import { loadDataFile, resolveDataCollection } from '~/server/utils/data-file-io'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const collectionName = query.collection as string
  const fileName = query.file as string | undefined
  const id = query.id as string | undefined

  if (!collectionName) {
    throw createError({ statusCode: 400, message: 'Missing required query param: collection' })
  }

  const config = await getCmsConfig()
  const { path, listField, itemsKey, idField } = resolveDataCollection(
    config,
    collectionName,
    fileName
  )

  // Reads served from disk need no GitHub auth; only remote reads do.
  const token = tryExtractAuthToken(event, query.token as string | undefined)
  const { data } = await loadDataFile(config, path, { token })
  const items = getItems(data, itemsKey)

  if (id) {
    const item = items.find((i) => i?.[idField] === id)
    if (!item) {
      throw createError({
        statusCode: 404,
        message: `No item with ${idField} "${id}" in ${path}`,
      })
    }
    return { item, path, collection: collectionName, idField, fields: listField.fields ?? [] }
  }

  return {
    items,
    path,
    collection: collectionName,
    itemsKey,
    idField,
    /** Field definitions for a single item — drives the editor form */
    fields: listField.fields ?? [],
  }
})
