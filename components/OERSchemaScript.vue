<script lang="ts">
/**
 * Adds a page's OER Schema (JSON-LD) to the document head. It renders
 * nothing: the render function returns null, which gives the same empty
 * placeholder on the server and in the browser. (A template holding only a
 * comment rendered nothing on the server but a placeholder in the browser
 * in production builds, so every page using it hydrated with a mismatch.)
 */
import type { PropType } from 'vue'
import type { OERSchema } from '~/lib/oer-schema-builder'

export default defineComponent({
  props: {
    schema: { type: Object as PropType<OERSchema | null>, default: null },
  },
  setup(props) {
    // The key keeps a single schema script per page
    useHead(() => ({
      script: props.schema
        ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(props.schema), key: 'oer-schema', tagPriority: 'high' }]
        : [],
    }))
    return () => null
  },
})
</script>
