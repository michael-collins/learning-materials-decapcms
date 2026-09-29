/**
 * The route side of a lesson, lecture, tutorial or article page: the item
 * the URL names, the version asked for (?version=), embed mode
 * (?embed=true), and the item itself, loaded with loadItem() so it
 * renders on the server.
 *
 * These pages are prerendered, and Netlify serves a prerendered page
 * without its query string. So the data is keyed without the version: the
 * page hydrates with what it was rendered with, then fetches the requested
 * version once hydration is done if that's a different one.
 */
import { routeSlugParts } from '~/lib/utils'
import { loadItem, type ItemCollection } from './useItemData'

export async function useItemPage(collection: ItemCollection) {
  const route = useRoute()
  const slug = routeSlugParts(route.params.slug).join('/')
  const version = computed(() => (typeof route.query.version === 'string' ? route.query.version : undefined))
  const isEmbed = computed(() => route.query.embed === 'true')

  const asyncData = useAsyncData(`${collection}-${slug}`, () => loadItem(collection, slug, version.value), {
    watch: [version],
  })

  // After hydration: a refresh while hydrating just returns the payload
  onNuxtReady(() => {
    if (asyncData.data.value && asyncData.data.value.requestedVersion !== version.value) asyncData.refresh()
  })
  useHead({ title: () => asyncData.data.value?.title ?? 'Not found' })

  await asyncData
  return { item: asyncData.data, isEmbed, slug }
}
