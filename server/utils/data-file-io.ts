/**
 * Shared I/O for data-file (`files:`) collections.
 *
 * Mirrors the local-vs-GitHub split used by the content endpoints: reads come
 * from disk when the repo's content is present (dev), and from the GitHub API
 * otherwise (Netlify).
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { findCollection } from '~/lib/cms/config-parser'
import { resolveDataFile } from '~/lib/cms/data-file'
import { createLocalBackend } from '~/lib/cms/local-backend'
import { createGitBackend, parseRepo } from '~/lib/cms/git-backend'
import type { CmsCollectionDef, CmsConfig, CmsFieldDef } from '~/lib/cms/config-types'

export interface ResolvedDataCollection {
  collection: CmsCollectionDef
  path: string
  listField: CmsFieldDef
  itemsKey: string
  idField: string
}

/** True when the repo's content files are on disk (dev), rather than only on GitHub */
export function hasLocalContent(): boolean {
  return existsSync(join(process.cwd(), 'content'))
}

/**
 * Resolve a collection name (+ optional file entry) to its data file,
 * throwing HTTP errors that explain which precondition failed.
 */
export function resolveDataCollection(
  config: CmsConfig,
  collectionName: string,
  fileName?: string
): ResolvedDataCollection {
  const collection = findCollection(config, collectionName)

  if (!collection) {
    throw createError({
      statusCode: 404,
      message: `Collection "${collectionName}" not found in config`,
    })
  }

  if (!collection.files?.length) {
    throw createError({
      statusCode: 400,
      message: `Collection "${collectionName}" is not a file collection`,
    })
  }

  const resolved = resolveDataFile(collection, fileName)

  if (!resolved) {
    throw createError({
      statusCode: 400,
      message:
        `Collection "${collectionName}" has no per-item editable list. ` +
        `Mark the list field holding its items with 'identifier_field'.`,
    })
  }

  return {
    collection,
    path: resolved.path,
    listField: resolved.listField,
    itemsKey: resolved.itemsKey,
    idField: resolved.idField,
  }
}

function parseDataFile(raw: string, path: string): Record<string, any> {
  try {
    return JSON.parse(raw)
  } catch (err: any) {
    throw createError({
      statusCode: 500,
      message: `Data file "${path}" is not valid JSON: ${err.message}`,
    })
  }
}

/** Read + parse a data file from the local filesystem */
export function readLocalDataFile(path: string): { raw: string; data: Record<string, any> } {
  const local = createLocalBackend({ rootDir: process.cwd() })
  const raw = local.readFile(path)

  if (raw === null) {
    throw createError({ statusCode: 404, message: `Data file not found locally: ${path}` })
  }

  return { raw, data: parseDataFile(raw, path) }
}

/** Read + parse a data file from GitHub */
export async function readRemoteDataFile(
  config: CmsConfig,
  path: string,
  token?: string | null
): Promise<{ raw: string; data: Record<string, any> }> {
  const { owner, repo } = parseRepo(config.backend?.repo || '')
  const branch = config.backend?.branch || 'main'

  const git = createGitBackend({ owner, repo, branch, token: token ?? undefined })
  const file = await git.getFile(path)

  if (!file) {
    throw createError({ statusCode: 404, message: `Data file not found on GitHub: ${path}` })
  }

  const raw = Buffer.from(file.content, 'base64').toString('utf-8')
  return { raw, data: parseDataFile(raw, path) }
}

/**
 * Read a data file from whichever backend is active.
 * `forceRemote` reads from GitHub even in dev — used when publishing, so the
 * patch applies to what's actually on the remote rather than the local copy.
 */
export async function loadDataFile(
  config: CmsConfig,
  path: string,
  options: { token?: string | null; forceRemote?: boolean } = {}
): Promise<{ raw: string; data: Record<string, any> }> {
  if (!options.forceRemote && hasLocalContent()) return readLocalDataFile(path)
  return readRemoteDataFile(config, path, options.token)
}
