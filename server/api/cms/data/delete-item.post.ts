/**
 * POST /api/cms/data/delete-item
 *
 * Remove a single item from a data-file collection.
 *
 * **Local backend:** patches the item out of the file on disk, then — as
 * `content/delete` does — pushes the same removal to GitHub when a token is
 * available, so deletion doesn't need a separate publish step. A failed push
 * is non-fatal; the item is already gone locally.
 *
 * **GitHub backend:** patches and commits the removal directly.
 *
 * Body:
 * - collection: collection name (e.g. 'resources')
 * - file: (optional) file entry name
 * - id: id of the item to remove
 * - token: GitHub PAT (optional — falls back to the OAuth session cookie)
 * - message: optional commit message
 *
 * Response:
 * - deleted: true
 * - pushedToGitHub: whether the removal also reached the remote
 */
import { getItems, removeItem, stringifyDataFile } from '~/lib/cms/data-file'
import { createGitBackend, parseRepo } from '~/lib/cms/git-backend'
import { createLocalBackend } from '~/lib/cms/local-backend'
import { getCmsConfig } from '~/server/utils/config-parser-server'
import { extractAuthToken, tryExtractAuthToken } from '~/server/utils/auth'
import {
  hasLocalContent,
  readLocalDataFile,
  readRemoteDataFile,
  resolveDataCollection,
} from '~/server/utils/data-file-io'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { collection: collectionName, file: fileName, id, token: bodyToken, message } = body

  if (!collectionName || !id) {
    throw createError({ statusCode: 400, message: 'Missing required fields: collection, id' })
  }

  const config = await getCmsConfig()
  const { path, itemsKey, idField } = resolveDataCollection(config, collectionName, fileName)

  // Deleting locally works without GitHub auth; pushing the removal needs it.
  const token = hasLocalContent()
    ? tryExtractAuthToken(event, bodyToken)
    : extractAuthToken(event, bodyToken)
  const commitMessage = message || `Delete ${collectionName}/${id}`

  /** Read, drop the item, and commit the result to GitHub */
  async function pushRemoval() {
    const { data } = await readRemoteDataFile(config, path, token)
    const next = removeItem(getItems(data, itemsKey), id, idField)
    const { owner, repo } = parseRepo(config.backend.repo)
    const git = createGitBackend({ owner, repo, branch: config.backend.branch, token })

    await git.commitDirect({
      path,
      content: Buffer.from(stringifyDataFile({ ...data, [itemsKey]: next })).toString('base64'),
      message: commitMessage,
      isNew: false,
    })
  }

  // ─── Local filesystem delete ─────────────────────────────
  if (hasLocalContent()) {
    const { data } = readLocalDataFile(path)

    let next: Record<string, any>[]
    try {
      next = removeItem(getItems(data, itemsKey), id, idField)
    } catch (err: any) {
      throw createError({ statusCode: 404, message: err.message })
    }

    const local = createLocalBackend({ rootDir: process.cwd() })
    local.writeFile(path, stringifyDataFile({ ...data, [itemsKey]: next }))

    let pushedToGitHub = false
    if (token) {
      try {
        await pushRemoval()
        pushedToGitHub = true
      } catch {
        // Non-fatal: the item is gone locally and can be published later.
      }
    }

    return { deleted: true, collection: collectionName, id, pushedToGitHub }
  }

  // ─── GitHub delete ───────────────────────────────────────
  try {
    await pushRemoval()
  } catch (err: any) {
    const known = /No item with/.test(err.message ?? '')
    throw createError({
      statusCode: known ? 404 : err.statusCode || err.status || 500,
      message: known ? err.message : `Failed to save to GitHub: ${err.data?.message || err.message}`,
    })
  }

  return { deleted: true, collection: collectionName, id, pushedToGitHub: true }
})
