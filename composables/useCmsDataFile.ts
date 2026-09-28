/**
 * Composable for data-file (`files:`) collections — e.g. Resources.
 *
 * Their items live as a list inside one JSON file rather than as separate
 * markdown files, so they're read and patched through /api/cms/data/* instead
 * of the content endpoints. Save routing matches useCmsSave: local filesystem
 * in dev, GitHub API otherwise, with an explicit "publish" that always pushes.
 */
import { ref, readonly } from 'vue'
import type { CmsFieldDef } from '~/lib/cms/config-types'

export interface DataFileReadResponse {
  items: Record<string, any>[]
  path: string
  collection: string
  itemsKey: string
  idField: string
  fields: CmsFieldDef[]
}

export interface DataItemSaveResult {
  success: boolean
  mode: 'local' | 'editorial' | 'direct'
  collection: string
  id: string
  path?: string
  branch?: string
  prUrl?: string
  prNumber?: number
}

export interface UseCmsDataFileOptions {
  /**
   * Fetch the item list immediately. Set false when only the single-item
   * helpers are needed, so the editor doesn't pull the whole file twice.
   */
  list?: boolean
}

export function useCmsDataFile(
  collectionName: Ref<string> | string,
  fileName?: Ref<string | undefined> | string,
  options: UseCmsDataFileOptions = {}
) {
  const name = toRef(collectionName)
  const file = toRef(fileName as any) as Ref<string | undefined>

  const { config } = useCmsConfig()
  const { getToken } = useCmsAuth()

  const saving = ref(false)
  const publishing = ref(false)
  const deleting = ref(false)
  const error = ref<string | null>(null)
  const lastResult = ref<DataItemSaveResult | null>(null)

  const isLocalBackend = computed(() => import.meta.dev && (config.value?.localBackend ?? false))

  /** Token is null under OAuth — the server falls back to the session cookie */
  function authParams() {
    const token = getToken()
    return token ? { token } : {}
  }

  function params(extra: Record<string, any> = {}) {
    return {
      collection: name.value,
      ...(file.value ? { file: file.value } : {}),
      ...extra,
      ...authParams(),
    }
  }

  // ─── List ────────────────────────────────────────────────
  const {
    data,
    status,
    error: fetchError,
    refresh,
  } = useAsyncData(
    () => `cms-data-${name.value}-${file.value ?? 'default'}`,
    () => $fetch<DataFileReadResponse>('/api/cms/data/read', { params: params() }),
    { watch: [name, file], immediate: options.list !== false }
  )

  const items = computed(() => data.value?.items ?? [])
  const fields = computed<CmsFieldDef[]>(() => data.value?.fields ?? [])
  const idField = computed(() => data.value?.idField ?? 'id')
  const filePath = computed(() => data.value?.path ?? '')

  // ─── Single item ─────────────────────────────────────────
  async function fetchItem(id: string) {
    try {
      return await $fetch<{ item: Record<string, any>; fields: CmsFieldDef[]; idField: string }>(
        '/api/cms/data/read',
        { params: params({ id }) }
      )
    } catch (err: any) {
      throw new Error(err.data?.message || err.message || 'Failed to load item')
    }
  }

  /** Field definitions for a single item, without loading the whole list */
  async function fetchFields() {
    try {
      const res = await $fetch<DataFileReadResponse>('/api/cms/data/read', { params: params() })
      return res.fields ?? []
    } catch (err: any) {
      throw new Error(err.data?.message || err.message || 'Failed to load field config')
    }
  }

  // ─── Save ────────────────────────────────────────────────
  async function saveToGitHub(options: {
    item: Record<string, any>
    isNew?: boolean
    commitMessage?: string
    publishMode?: 'draft' | 'direct'
  }): Promise<DataItemSaveResult> {
    const res = await $fetch<any>('/api/cms/data/save-item', {
      method: 'POST',
      body: {
        collection: name.value,
        ...(file.value ? { file: file.value } : {}),
        item: options.item,
        isNew: options.isNew ?? false,
        token: getToken(),
        message: options.commitMessage,
        publishMode: options.publishMode,
      },
    })
    return {
      success: true,
      mode: res.mode,
      collection: name.value,
      id: res.id,
      branch: res.branch,
      prUrl: res.prUrl,
      prNumber: res.prNumber,
    }
  }

  /** Save an item — local filesystem in dev, GitHub otherwise */
  async function save(options: {
    item: Record<string, any>
    isNew?: boolean
    commitMessage?: string
    publishMode?: 'draft' | 'direct'
  }): Promise<DataItemSaveResult> {
    saving.value = true
    error.value = null
    lastResult.value = null

    try {
      let result: DataItemSaveResult

      if (isLocalBackend.value) {
        const res = await $fetch<any>('/api/cms/data/save-item-local', {
          method: 'POST',
          body: {
            collection: name.value,
            ...(file.value ? { file: file.value } : {}),
            item: options.item,
            isNew: options.isNew ?? false,
          },
        })
        result = {
          success: true,
          mode: 'local',
          collection: name.value,
          id: res.id,
          path: res.path,
        }
      } else {
        result = await saveToGitHub(options)
      }

      lastResult.value = result
      return result
    } catch (err: any) {
      const msg = err.data?.message || err.message || 'Save failed'
      error.value = msg
      throw new Error(msg)
    } finally {
      saving.value = false
    }
  }

  /** Always pushes to GitHub, even when running the local backend */
  async function publishToGitHub(options: {
    item: Record<string, any>
    isNew?: boolean
    commitMessage?: string
    publishMode?: 'draft' | 'direct'
  }): Promise<DataItemSaveResult> {
    publishing.value = true
    error.value = null

    try {
      const result = await saveToGitHub(options)
      lastResult.value = result
      return result
    } catch (err: any) {
      const msg = err.data?.message || err.message || 'Publish to GitHub failed'
      error.value = msg
      throw new Error(msg)
    } finally {
      publishing.value = false
    }
  }

  // ─── Delete ──────────────────────────────────────────────
  async function deleteItem(id: string) {
    deleting.value = true
    error.value = null
    try {
      return await $fetch<{ deleted: boolean; pushedToGitHub: boolean }>(
        '/api/cms/data/delete-item',
        {
          method: 'POST',
          body: {
            collection: name.value,
            ...(file.value ? { file: file.value } : {}),
            id,
            token: getToken(),
          },
        }
      )
    } catch (err: any) {
      const msg = err.data?.message || err.message || 'Delete failed'
      error.value = msg
      throw new Error(msg)
    } finally {
      deleting.value = false
    }
  }

  return {
    // list
    items,
    fields,
    idField,
    filePath,
    status,
    fetchError,
    refresh,
    // single item
    fetchItem,
    fetchFields,
    // actions
    save,
    publishToGitHub,
    deleteItem,
    // state
    saving: readonly(saving),
    publishing: readonly(publishing),
    deleting: readonly(deleting),
    error: readonly(error),
    lastResult: readonly(lastResult),
    isLocalBackend,
  }
}
