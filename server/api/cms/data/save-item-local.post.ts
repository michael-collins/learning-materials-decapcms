/**
 * POST /api/cms/data/save-item-local
 *
 * Insert or update a single item in a data-file collection on the local
 * filesystem (local development only).
 *
 * The file is read, patched, and written server-side rather than being
 * overwritten wholesale by the client, so an edit to one item can't clobber
 * concurrent edits to the others in the same file.
 *
 * Body:
 * - collection: collection name (e.g. 'resources')
 * - file: (optional) file entry name
 * - item: the item object to write
 * - isNew: boolean — create vs update
 */
import { getItems, getItemLabelField, stringifyDataFile, upsertItem } from '~/lib/cms/data-file'
import { createLocalBackend } from '~/lib/cms/local-backend'
import { getCmsConfig } from '~/server/utils/config-parser-server'
import { readLocalDataFile, resolveDataCollection } from '~/server/utils/data-file-io'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { collection: collectionName, file: fileName, item, isNew } = body

  if (!collectionName || !item) {
    throw createError({ statusCode: 400, message: 'Missing required fields: collection, item' })
  }

  const config = await getCmsConfig()
  const { path, listField, itemsKey, idField } = resolveDataCollection(
    config,
    collectionName,
    fileName
  )

  const { data } = readLocalDataFile(path)

  let patched: { items: Record<string, any>[]; id: string }
  try {
    patched = upsertItem(getItems(data, itemsKey), {
      item,
      idField,
      labelField: getItemLabelField(listField, idField),
      isNew: !!isNew,
    })
  } catch (err: any) {
    throw createError({ statusCode: isNew ? 409 : 404, message: err.message })
  }

  const local = createLocalBackend({ rootDir: process.cwd() })
  const result = local.writeFile(path, stringifyDataFile({ ...data, [itemsKey]: patched.items }))

  return {
    success: true,
    mode: 'local',
    collection: collectionName,
    id: patched.id,
    path: result.fullPath,
  }
})
