<script setup lang="ts">
/**
 * Content pages overview: what lessons, lectures, tutorials and articles
 * are for, the templates that lay them out, how a page picks one (with
 * what the current content resolves to), and the blocks they share.
 */
import { ArrowRight } from 'lucide-vue-next'
import { ITEM_TEMPLATE_GUIDE } from '~/lib/item-templates'
import { resolveItemTemplate, type ItemCollection } from '~/composables/useItemData'

definePageMeta({ layout: 'docs' })
useHead({ title: 'Content pages · Design system' })

const collections: ItemCollection[] = ['lessons', 'lectures', 'tutorials', 'articles']

const types = [
  { collection: 'lessons', type: 'Lesson', purpose: 'A unit of study: why it matters, what you\'ll be able to do, and what to work through, in order.' },
  { collection: 'lectures', type: 'Lecture', purpose: 'A talk: slides, then the screenings, readings and terms that go with them.' },
  { collection: 'tutorials', type: 'Tutorial', purpose: 'Something to follow along with and make: written steps, or a series of videos.' },
  { collection: 'articles', type: 'Article', purpose: 'Something to read, respond to or listen to: essays and course pages, reading responses, podcast episodes.' },
]

// How the current content resolves: frontmatter template, else the type's rules
const { data: resolved } = await useAsyncData('design-content-resolved', async () => {
  const counts: Record<string, Record<string, number>> = {}
  for (const c of collections) {
    const rows: any[] = await queryCollection(c).all()
    counts[c] = {}
    for (const row of rows.filter(r => !/\/v\/[^/]+$/.test(r.path))) {
      const t = resolveItemTemplate(c, row)
      counts[c]![t] = (counts[c]![t] ?? 0) + 1
    }
  }
  return counts
})

// A lesson topic, to show "Part of" and previous/next with real data
const { data: sample } = await useAsyncData('design-content-context', () => loadItem('articles', 'dmd100-lesson-1-topics-design-thinking'))

const rules = [
  ['Frontmatter', 'A template field names one the type offers (template: playlist). Tutorials and articles have it in the CMS as "Page template"; left empty, the rules below decide.'],
  ['Articles', 'Tagged reading → prompt. Tagged listening → listen. Otherwise essay.'],
  ['Tutorials', 'Two or more videos and under 150 words of text → playlist. Otherwise steps.'],
  ['Lessons, lectures', 'One template each: hub and slides.'],
]

const blocks = [
  ['ItemHero', 'Type and course, title, In development badge and summary; for essays a byline with reading time; an archived-version notice.'],
  ['ItemFacts', 'Course, time, difficulty, counts. A row under the title or a stack in a sidebar.'],
  ['ItemContext', '"Part of": the lessons and pathways that include the item, the group it\'s under and its place in the order; a lesson\'s place in its course.'],
  ['ItemSequenceNav', 'Previous and next in the tightest context, so a lesson can be worked through in order.'],
  ['ItemToc', '"On this page", marking the section being read. Numbered for tutorial steps.'],
  ['ItemBody', 'The markdown, or part of it, in the prose styles. size="lg" is the essay reading size.'],
  ['ItemSlidesStage', 'A slide deck at 16:9 with a link to open it on its own.'],
  ['ItemVideoFrame, ItemVideoPlaylist', 'One video, or a series to watch in order with thumbnails and credits.'],
  ['ItemVideoList', 'The list beside a player (below it when the block is under 48rem wide): numbered thumbnails, titles over two lines, the one playing marked. The markdown video component uses it for YouTube playlists too.'],
  ['ItemEpisode', 'A podcast episode: show, episode, running time and a link to listen.'],
  ['ItemSectionCards', 'An assignment\'s sections as cards: the prompt stands out, guidelines and policy follow.'],
  ['ItemPrerequisites', 'Typed prerequisites, linked.'],
  ['PathwayModuleOutline, PathwayObjectives', 'Shared with pathways: a lesson\'s contents and its objectives.'],
]

const gaps = [
  ['Lectures', 'The deck is embedded in the body, but the schema already has googleSlidesID. Moving it there (four files) makes it a CMS field. A recording link and running time would let the stage offer the video too.'],
  ['Tutorials', 'No time estimate or software list, and "Step N:" headings are the only structure the steps template can read.'],
  ['Articles', 'Reading responses and podcasts are recognized by their tags. Fields for the source (book, pages), response length and the episode (link, show, running time) would replace reading them out of the text.'],
  ['Descriptions', 'Most DMD items have an empty description, so their titles and outline rows have no summary under them.'],
  ['Lessons', 'DMD lessons have outlines but no objectives; DART lessons have objectives but mostly empty outlines (their pathway lists the work).'],
]
</script>

<template>
  <DesignShell
    title="Content pages"
    description="What each kind of content page is for, the templates that lay it out, and the blocks they share. Each template is shown with real content."
  >
    <DesignSection id="types" title="Four types, seven templates" description="Each type does a different job, so each gets a layout that leads with what matters for that job.">
      <div class="space-y-4">
        <div v-for="t in types" :key="t.type" class="rounded-lg border p-5">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h3 class="text-lg font-semibold">{{ t.type }}</h3>
            <p class="text-sm text-muted-foreground">{{ t.purpose }}</p>
          </div>
          <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <NuxtLink
              v-for="g in ITEM_TEMPLATE_GUIDE.filter(g => g.collection === t.collection)"
              :key="g.id"
              :to="`/design/content/${g.id}`"
              class="group flex flex-col rounded-md border bg-card p-4 transition-colors hover:border-primary/50"
            >
              <span class="flex items-center justify-between font-medium group-hover:text-primary">
                {{ g.name }}
                <ArrowRight class="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
              </span>
              <span class="mt-1 text-sm text-muted-foreground">{{ g.when }}</span>
              <span v-if="resolved?.[t.collection]?.[g.template]" class="mt-3 text-xs text-muted-foreground">
                {{ resolved[t.collection]![g.template] }} {{ t.type.toLowerCase() }}{{ resolved[t.collection]![g.template] === 1 ? '' : 's' }} today
              </span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </DesignSection>

    <DesignSection id="choosing" title="How a page picks its template" description="The first rule that applies wins. The counts above are what today's content resolves to.">
      <dl class="divide-y rounded-lg border">
        <div v-for="[term, text] in rules" :key="term" class="grid gap-1 p-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
          <dt class="text-sm font-semibold">{{ term }}</dt>
          <dd class="text-sm text-muted-foreground">{{ text }}</dd>
        </div>
      </dl>
    </DesignSection>

    <DesignSection id="context" title="Part of, previous and next" description="Every template shows where the item sits and what comes before and after it, worked out from lesson and pathway outlines. Here for a DMD 100 lesson topic.">
      <div v-if="sample" class="space-y-8 rounded-xl border bg-background p-6 sm:p-8">
        <ItemContext :contexts="sample.contexts" />
        <ItemSequenceNav :contexts="sample.contexts" />
      </div>
    </DesignSection>

    <DesignSection id="blocks" title="Shared blocks" description="components/item/, with data from loadItem() in composables/useItemData.ts and the body helpers in lib/content-body.ts.">
      <dl class="divide-y rounded-lg border">
        <div v-for="[name, text] in blocks" :key="name" class="grid gap-1 p-4 sm:grid-cols-[16rem_1fr] sm:gap-6">
          <dt class="font-mono text-sm">{{ name }}</dt>
          <dd class="text-sm text-muted-foreground">{{ text }}</dd>
        </div>
      </dl>
    </DesignSection>

    <DesignSection id="gaps" title="What the content could add" description="The templates work with today's content. These fields would make them sturdier and fuller.">
      <dl class="divide-y rounded-lg border">
        <div v-for="[term, text] in gaps" :key="term" class="grid gap-1 p-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
          <dt class="text-sm font-semibold">{{ term }}</dt>
          <dd class="text-sm text-muted-foreground">{{ text }}</dd>
        </div>
      </dl>
    </DesignSection>
  </DesignShell>
</template>
