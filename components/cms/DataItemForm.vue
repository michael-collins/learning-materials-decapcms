<script setup lang="ts">
/**
 * DataItemForm — edits a single item of a data-file collection.
 *
 * Built directly on DynamicField rather than reusing CollectionForm, because
 * CollectionForm treats any field named `body` as the markdown body. A data
 * item's `body` is an ordinary text field (config.yml declares it `widget:
 * text`) and is rendered as plain text on the public page, so a markdown
 * editor there would invite syntax that never renders.
 *
 * Field definitions come from the server alongside the item, so the form is
 * driven entirely by config.yml.
 */
import type { CmsFieldDef } from '~/lib/cms/config-types'
import { AlertCircle, CheckCircle, ExternalLink, Github, Loader2, Save, Trash2 } from 'lucide-vue-next'

const props = defineProps<{
  /** Collection name, e.g. 'resources' */
  collection: string
  /** File entry name — defaults to the collection's only entry */
  file?: string
  /** Item id to edit; omit to create a new item */
  id?: string
  /** Display label for the collection, e.g. 'Resources' */
  label?: string
}>()

const collectionName = computed(() => props.collection)
const fileName = computed(() => props.file)

const {
  fetchItem,
  fetchFields,
  save,
  publishToGitHub,
  deleteItem,
  saving,
  publishing,
  deleting,
  error: actionError,
  lastResult,
  isLocalBackend,
} = useCmsDataFile(collectionName, fileName, { list: false })

const isNew = computed(() => !props.id)

const fields = ref<CmsFieldDef[]>([])
const idField = ref('id')
const formData = reactive<Record<string, any>>({})
const validationErrors = ref<Record<string, string>>({})
const loading = ref(true)
const loadError = ref<string | null>(null)
const showSuccess = ref(false)
const successMessage = ref('')
const showDeleteConfirm = ref(false)

const visibleFields = computed(() => fields.value.filter((f) => f.widget !== 'hidden'))
const hiddenFields = computed(() => fields.value.filter((f) => f.widget === 'hidden'))

/** Title shown in the header — the first string field's value */
const labelField = computed(
  () => fields.value.find((f) => f.widget === 'string' && f.name !== idField.value)?.name
)
const itemTitle = computed(() => {
  const v = labelField.value ? formData[labelField.value] : ''
  return v || (isNew.value ? 'New item' : props.id)
})

function emptyValue(field: CmsFieldDef): any {
  switch (field.widget) {
    case 'boolean':
      return false
    case 'number':
      return ''
    case 'list':
      return []
    case 'object':
      return {}
    case 'select':
      return field.multiple ? [] : ''
    default:
      return ''
  }
}

function hydrate(item: Record<string, any>) {
  for (const field of fields.value) {
    if (item[field.name] !== undefined) formData[field.name] = item[field.name]
    else if (field.default !== undefined) formData[field.name] = field.default
    else formData[field.name] = emptyValue(field)
  }
}

async function load() {
  loading.value = true
  loadError.value = null
  try {
    if (isNew.value) {
      fields.value = await fetchFields()
      hydrate({})
    } else {
      const res = await fetchItem(props.id!)
      fields.value = res.fields
      idField.value = res.idField
      hydrate(res.item)
    }
  } catch (err: any) {
    loadError.value = err.message || 'Failed to load item'
  } finally {
    loading.value = false
  }
}

// ─── Validation ──────────────────────────────────────────
function validate(): boolean {
  const errors: Record<string, string> = {}

  for (const field of fields.value) {
    if (field.required === false) continue
    if (field.widget === 'hidden') continue

    const val = formData[field.name]
    if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
      errors[field.name] = `${field.label} is required`
    }

    if (field.pattern && val) {
      const [regex, message] = field.pattern
      if (!new RegExp(regex).test(String(val))) errors[field.name] = message
    }
  }

  validationErrors.value = errors
  return Object.keys(errors).length === 0
}

function hasError(name: string) {
  return !!validationErrors.value[name]
}

// ─── Actions ─────────────────────────────────────────────
const router = useRouter()
const route = useRoute()

/**
 * Creating redirects onto the new item's own route, which remounts this form
 * and would drop the success banner — so the redirect carries a flag and the
 * confirmation is re-raised here.
 */
const justCreated = ref(route.query.created === '1')

/** Strip the id from a new item so the server assigns a unique one */
function payload(): Record<string, any> {
  const item = { ...toRaw(formData) }
  if (isNew.value) delete item[idField.value]
  return item
}

function flashSuccess(message: string) {
  successMessage.value = message
  showSuccess.value = true
  setTimeout(() => (showSuccess.value = false), 4000)
}

function savedMessage(result: { mode: string; prUrl?: string }): string {
  if (result.mode === 'local') return 'Saved to your local filesystem.'
  if (result.prUrl) return 'Draft submitted for review.'
  return 'Committed to GitHub.'
}

/** A newly created item has an id now — move onto its own edit route */
async function afterCreate(id: string) {
  await router.replace({
    path: `/cms/${props.collection}/item/${id}`,
    query: { created: '1' },
  })
}

async function handleSave() {
  if (!validate()) return
  try {
    const result = await save({ item: payload(), isNew: isNew.value })
    if (isNew.value) return afterCreate(result.id)
    flashSuccess(savedMessage(result))
  } catch {
    // actionError renders the message
  }
}

async function handlePublish() {
  if (!validate()) return
  try {
    const result = await publishToGitHub({ item: payload(), isNew: isNew.value })
    if (isNew.value) return afterCreate(result.id)
    flashSuccess(savedMessage(result))
  } catch {
    // actionError renders the message
  }
}

async function handleDelete() {
  try {
    await deleteItem(props.id!)
    await navigateTo(`/cms/${props.collection}`)
  } catch {
    showDeleteConfirm.value = false
  }
}

onMounted(async () => {
  await load()

  if (justCreated.value) {
    flashSuccess('Created.')
    // Drop the flag so a reload doesn't re-announce the creation
    await router.replace({ path: route.path })
  }
})
</script>

<template>
  <div>
    <!-- Load error -->
    <div
      v-if="loadError"
      class="flex items-start gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-4"
    >
      <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
      <div>
        <p class="text-sm font-medium text-destructive">{{ loadError }}</p>
        <NuxtLink :to="`/cms/${collection}`" class="mt-1 inline-block text-xs underline">
          Back to {{ label || collection }}
        </NuxtLink>
      </div>
    </div>

    <div v-else-if="loading" class="space-y-3">
      <div v-for="i in 5" :key="i" class="h-10 animate-pulse rounded-md bg-muted" />
    </div>

    <form v-else class="space-y-4" @submit.prevent="handleSave">
      <!-- Success -->
      <div
        v-if="showSuccess"
        class="flex items-center gap-2 rounded-md border border-green-500/50 bg-green-500/10 p-3"
      >
        <CheckCircle class="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
        <p class="text-sm text-green-700 dark:text-green-300">{{ successMessage }}</p>
        <a
          v-if="lastResult?.prUrl"
          :href="lastResult.prUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="ml-auto flex items-center gap-1 text-xs font-medium underline"
        >
          View pull request
          <ExternalLink class="h-3 w-3" />
        </a>
      </div>

      <!-- Action error -->
      <div
        v-if="actionError"
        class="flex items-start gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-3"
      >
        <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
        <p class="text-sm text-destructive">{{ actionError }}</p>
      </div>

      <!-- Hidden fields (applied silently) -->
      <CmsDynamicField
        v-for="field in hiddenFields"
        :key="field.name"
        :field="field"
        v-model="formData[field.name]"
      />

      <!-- Fields -->
      <div class="space-y-4 rounded-lg border bg-card p-4">
        <div
          v-for="field in visibleFields"
          :key="field.name"
          :class="{ 'ring-2 ring-destructive/20 rounded-md p-2 -mx-2': hasError(field.name) }"
        >
          <CmsDynamicField :field="field" v-model="formData[field.name]" />
          <p v-if="hasError(field.name)" class="mt-1 text-xs text-destructive">
            {{ validationErrors[field.name] }}
          </p>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          :disabled="saving || publishing"
          class="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
        >
          <Loader2 v-if="saving" class="h-4 w-4 animate-spin" />
          <Save v-else class="h-4 w-4" />
          {{ isLocalBackend ? 'Save locally' : isNew ? 'Create' : 'Save' }}
        </button>

        <button
          v-if="isLocalBackend"
          type="button"
          :disabled="saving || publishing"
          class="flex items-center gap-2 rounded-md border border-foreground/20 bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50"
          @click="handlePublish"
        >
          <Loader2 v-if="publishing" class="h-4 w-4 animate-spin" />
          <Github v-else class="h-4 w-4" />
          Publish to GitHub
        </button>

        <NuxtLink
          :to="`/cms/${collection}`"
          class="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
        >
          Cancel
        </NuxtLink>

        <!-- Delete -->
        <div v-if="!isNew" class="ml-auto">
          <button
            v-if="!showDeleteConfirm"
            type="button"
            class="flex items-center gap-2 rounded-md border border-destructive/40 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
            @click="showDeleteConfirm = true"
          >
            <Trash2 class="h-4 w-4" />
            Delete
          </button>
          <div v-else class="flex items-center gap-2">
            <span class="text-sm text-muted-foreground">Delete “{{ itemTitle }}”?</span>
            <button
              type="button"
              :disabled="deleting"
              class="flex items-center gap-2 rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:pointer-events-none disabled:opacity-50"
              @click="handleDelete"
            >
              <Loader2 v-if="deleting" class="h-4 w-4 animate-spin" />
              Confirm
            </button>
            <button
              type="button"
              class="rounded-md border px-3 py-2 text-sm font-medium transition-colors hover:bg-accent"
              @click="showDeleteConfirm = false"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </form>
  </div>
</template>
