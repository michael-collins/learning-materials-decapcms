/**
 * POST /api/cms/data/save-item
 *
 * Insert or update a single item in a data-file collection on GitHub.
 *
 * The remote file is fetched, patched, and committed server-side, so
 * publishing one item leaves the rest of the file exactly as it is on the
 * remote — two people editing different resources don't overwrite each other.
 *
 * In editorial workflow mode this opens a branch + PR; publishMode 'direct'
 * commits straight to the default branch.
 *
 * Body:
 * - collection: collection name (e.g. 'resources')
 * - file: (optional) file entry name
 * - item: the item object to write
 * - isNew: boolean — create vs update
 * - token: GitHub PAT (optional — falls back to the OAuth session cookie)
 * - message: optional commit message
 * - publishMode: 'draft' | 'direct'
 */
import { getItems, getItemLabelField, stringifyDataFile, upsertItem } from '~/lib/cms/data-file'
import { createGitBackend, parseRepo } from '~/lib/cms/git-backend'
import { getCmsConfig } from '~/server/utils/config-parser-server'
import { extractAuthToken } from '~/server/utils/auth'
import { readRemoteDataFile, resolveDataCollection } from '~/server/utils/data-file-io'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const {
    collection: collectionName,
    file: fileName,
    item,
    isNew,
    token: bodyToken,
    message: commitMessage,
    publishMode,
  } = body

  if (!collectionName || !item) {
    throw createError({ statusCode: 400, message: 'Missing required fields: collection, item' })
  }

  const token = extractAuthToken(event, bodyToken)

  const config = await getCmsConfig()
  const { collection, path, listField, itemsKey, idField } = resolveDataCollection(
    config,
    collectionName,
    fileName
  )

  // Patch against what's actually on the remote, not the local copy
  const { data } = await readRemoteDataFile(config, path, token)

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

  const fileContent = stringifyDataFile({ ...data, [itemsKey]: patched.items })
  const encodedContent = Buffer.from(fileContent).toString('base64')

  const { owner, repo } = parseRepo(config.backend.repo)
  const git = createGitBackend({ owner, repo, branch: config.backend.branch, token })

  const label = item.name || item.title || patched.id
  const defaultMessage = isNew
    ? `feat: create ${collectionName}/${patched.id}`
    : `feat: update ${collectionName}/${patched.id}`

  const useEditorialWorkflow =
    publishMode === 'direct'
      ? false
      : publishMode === 'draft'
        ? true
        : config.publish_mode === 'editorial_workflow'

  try {
    if (useEditorialWorkflow) {
      const result = await git.commitEditorial({
        path,
        content: encodedContent,
        message: commitMessage || defaultMessage,
        branchName: `cms/${collectionName}/${patched.id}-${Date.now()}`,
        prTitle: isNew
          ? `Create ${collection.label}: ${label}`
          : `Update ${collection.label}: ${label}`,
        prBody:
          `Submitted via Custom CMS\n\n` +
          `**Collection:** ${collection.label}\n` +
          `**Item:** ${label} (\`${patched.id}\`)\n` +
          `**Action:** ${isNew ? 'Created' : 'Updated'}`,
        // The data file itself always already exists — only the item is new
        isNew: false,
        labels: ['cms', 'draft', collectionName],
      })

      return {
        success: true,
        mode: result.mode,
        collection: collectionName,
        id: patched.id,
        branch: result.branch,
        prUrl: result.prUrl,
        prNumber: result.prNumber,
      }
    }

    const result = await git.commitDirect({
      path,
      content: encodedContent,
      message: commitMessage || defaultMessage,
      isNew: false,
    })

    return {
      success: true,
      mode: result.mode,
      collection: collectionName,
      id: patched.id,
      branch: result.branch,
    }
  } catch (err: any) {
    throw createError({
      statusCode: err.statusCode || err.status || 500,
      message: `Failed to save to GitHub: ${err.data?.message || err.message || 'GitHub API error'}`,
    })
  }
})
