<script setup lang="ts">
import type { Level } from '~/composables/useOutlineResolver'

definePageMeta({ layout: 'docs' })
useHead({ title: 'Pathway blocks · Design system' })

const { data } = await useAsyncData('design-pathway-blocks', async () => {
  const [foundations, gameArtist] = await Promise.all([loadPathway('cgi-foundations'), loadPathway('game-artist')])
  return { foundations, gameArtist }
})

const level = ref<Level | null>(null)
const firstModules = computed(() => data.value?.gameArtist?.modules.slice(2, 4) ?? [])
const sampleItems = computed(() => {
  const items = data.value?.gameArtist?.modules.flatMap(m => m.items) ?? []
  return [
    items.find(i => !i.placeholder && i.collection === 'exercises'),
    items.find(i => i.placeholder && i.collection === 'exercises'),
    items.find(i => i.collection === 'lessons'),
    items.find(i => i.collection === 'projects' && i.level === 'Advanced'),
  ].filter(Boolean)
})
</script>

<template>
  <DesignShell
    title="Pathway blocks"
    description="The pieces the pathway page is built from, shown with real pathway data. The prototypes combine them into whole pages."
  >
    <template v-if="data?.foundations && data?.gameArtist">
      <DesignSection id="hero" title="Hero" description="components/pathway/Hero. Title, description, the role it leads toward, and the In development badge when the pathway isn't ready.">
        <div class="rounded-lg border p-6"><PathwayHero :pathway="data.gameArtist" /></div>
      </DesignSection>

      <DesignSection id="facts" title="Facts" description="components/pathway/Facts. Course, length, levels and prerequisite. Foundations has no prerequisite and one level; Game Artist needs Foundations and has three levels.">
        <div class="space-y-4">
          <div class="rounded-lg border p-6"><PathwayFacts :pathway="data.foundations" /></div>
          <div class="rounded-lg border p-6"><PathwayFacts :pathway="data.gameArtist" /></div>
        </div>
      </DesignSection>

      <DesignSection id="levels" title="Level chip and switcher" description="Levels read as a three-step scale, so they don't depend on color. The switcher filters the outline; All levels shows every item with its chip.">
        <div class="space-y-4 rounded-lg border p-6">
          <div class="flex flex-wrap gap-2">
            <PathwayLevelChip level="Beginner" />
            <PathwayLevelChip level="Intermediate" />
            <PathwayLevelChip level="Advanced" />
          </div>
          <PathwayLevelSwitcher v-model="level" :levels="data.gameArtist.levels" />
          <p class="text-sm text-muted-foreground">Selected: {{ level ?? 'All levels' }}</p>
        </div>
      </DesignSection>

      <DesignSection id="item-row" title="Outline item" description="components/pathway/OutlineItemRow. Type, link, level, and status: in development, planned (no content yet) or missing (a broken link).">
        <div class="divide-y rounded-lg border px-4">
          <PathwayOutlineItemRow v-for="item in sampleItems" :key="item!.title" :item="item!" />
          <PathwayOutlineItemRow :item="{ title: 'A planned item with no file yet', placeholder: true, missing: false }" />
          <PathwayOutlineItemRow :item="{ title: 'exercises/renamed-exercise', collection: 'exercises', placeholder: false, missing: true }" />
        </div>
      </DesignSection>

      <DesignSection id="modules" title="Module outline" description="components/pathway/ModuleOutline, filtered by the switcher above.">
        <PathwayModuleOutline :modules="firstModules" :level="level" />
      </DesignSection>

      <DesignSection id="matrix" title="Level matrix" description="components/pathway/LevelMatrix. Modules as rows, levels as columns; items for every level span the row.">
        <PathwayLevelMatrix :modules="data.gameArtist.modules" :levels="data.gameArtist.levels" />
      </DesignSection>

      <DesignSection id="objectives" title="Objectives">
        <PathwayObjectives :objectives="data.foundations.learningObjectives" :columns="2" />
      </DesignSection>

      <DesignSection id="test-out" title="Test-out panel" description="Shown when a pathway has test-out criteria (CGI Foundations). Students ask the instructor; nothing is enforced.">
        <PathwayTestOutPanel :criteria="data.foundations.testOutCriteria" />
      </DesignSection>
    </template>
  </DesignShell>
</template>
