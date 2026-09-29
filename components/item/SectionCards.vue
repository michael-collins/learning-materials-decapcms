<script setup lang="ts">
/**
 * An assignment's parts as cards: the first (the prompt) stands out,
 * guidelines read as a checklist, and a policy section sits quietly last.
 */
import { FileText, ListChecks, PenLine, ShieldCheck } from 'lucide-vue-next'
import type { BodySection } from '~/lib/content-body'

const props = defineProps<{ doc: any, sections: BodySection[] }>()

type Kind = 'prompt' | 'guidelines' | 'policy' | 'other'
const kindOf = (title: string, index: number): Kind =>
  /polic|\bai\b/i.test(title) ? 'policy'
    : /guideline|requirement|checklist|format|rubric/i.test(title) ? 'guidelines'
      : index === 0 ? 'prompt' : 'other'

const cards = computed(() => props.sections.map((s, i) => ({ ...s, kind: kindOf(s.title, i) })))

const icons: Record<Kind, any> = { prompt: PenLine, guidelines: ListChecks, policy: ShieldCheck, other: FileText }
const styles: Record<Kind, string> = {
  prompt: 'border-primary/30 bg-primary/5',
  guidelines: 'bg-card',
  policy: 'bg-muted/40',
  other: 'bg-card',
}
</script>

<template>
  <div class="space-y-4">
    <section
      v-for="card in cards"
      :key="card.id"
      :aria-labelledby="card.id"
      class="rounded-xl border p-6"
      :class="styles[card.kind]"
    >
      <h2 :id="card.id" class="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <component :is="icons[card.kind]" class="h-5 w-5 text-primary" aria-hidden="true" />
        {{ card.title }}
      </h2>
      <ItemBody class="mt-3" :doc="doc" :nodes="card.nodes" />
    </section>
  </div>
</template>
