/**
 * The content page templates: the component for each (the live pages and
 * the workbench both render through this map), and how the /design
 * workbench presents them: what each is for, when a page gets it, and
 * real items that show it off.
 */
import type { Component } from 'vue'
import type { ItemCollection, ItemTemplate } from '~/composables/useItemData'
import LessonHub from '~/components/item/template/LessonHub.vue'
import LectureSlides from '~/components/item/template/LectureSlides.vue'
import TutorialSteps from '~/components/item/template/TutorialSteps.vue'
import TutorialPlaylist from '~/components/item/template/TutorialPlaylist.vue'
import ArticleEssay from '~/components/item/template/ArticleEssay.vue'
import ArticlePrompt from '~/components/item/template/ArticlePrompt.vue'
import ArticleListen from '~/components/item/template/ArticleListen.vue'

export const ITEM_TEMPLATE_COMPONENTS: Record<ItemTemplate, Component> = {
  hub: LessonHub,
  slides: LectureSlides,
  steps: TutorialSteps,
  playlist: TutorialPlaylist,
  essay: ArticleEssay,
  prompt: ArticlePrompt,
  listen: ArticleListen,
}

export interface ItemTemplateGuide {
  /** URL id, e.g. /design/content/lesson-hub */
  id: string
  collection: ItemCollection
  template: ItemTemplate
  type: string
  name: string
  /** What the page is for, and what it leads with */
  job: string
  /** Which items get it */
  when: string
  samples: { slug: string, note: string }[]
}

export const ITEM_TEMPLATE_GUIDE: ItemTemplateGuide[] = [
  {
    id: 'lesson-hub',
    collection: 'lessons',
    template: 'hub',
    type: 'Lesson',
    name: 'Hub',
    job: 'A unit of study. The instructor\'s introduction and what you\'ll learn lead; the page\'s main job is the list of things to work through, in order, grouped the way the lesson groups them. Facts, where the lesson sits and what comes first stay beside it.',
    when: 'Every lesson.',
    samples: [
      { slug: 'dmd100-lesson-1-what-is-design', note: 'DMD 100 · grouped contents' },
      { slug: '3d-modeling-fundamentals', note: 'DART · objectives, in a pathway' },
      { slug: 'dmd400-capstone-project', note: 'DMD 400 · long outline' },
    ],
  },
  {
    id: 'lecture-slides',
    collection: 'lectures',
    template: 'slides',
    type: 'Lecture',
    name: 'Slides',
    job: 'A talk. The deck leads at full width with a link to open it on its own; the notes and resources (screenings, readings, terms, books) follow, with the lesson it belongs to beside them.',
    when: 'Every lecture. The deck comes from googleSlidesID, or the first slides embed in the body.',
    samples: [
      { slug: 'introduction-to-modeling', note: 'In a lesson and a pathway' },
      { slug: 'introduction-to-animation', note: 'Long resource list' },
      { slug: 'introduction-to-cameras-lighting-and-rendering', note: 'Nested notes' },
    ],
  },
  {
    id: 'tutorial-steps',
    collection: 'tutorials',
    template: 'steps',
    type: 'Tutorial',
    name: 'Steps',
    job: 'A written walkthrough. The steps stay in view beside the instructions and "Step 2: …" headings get a number; a Prerequisites section is pulled up top as "Before you start"; a video before the first heading leads.',
    when: 'Tutorials by default.',
    samples: [
      { slug: 'setting-up-ollama', note: 'Intro video, per-platform steps' },
      { slug: 'building-your-first-nuxt-app', note: 'Code at every step' },
      { slug: 'working-with-decapcms', note: 'Steps inside sections' },
    ],
  },
  {
    id: 'tutorial-playlist',
    collection: 'tutorials',
    template: 'playlist',
    type: 'Tutorial',
    name: 'Playlist',
    job: 'A short series of videos. The player leads, with the list to watch in order and who made each one; any text follows.',
    when: 'Tutorials that are mostly videos: two or more, with under 150 words of text.',
    samples: [
      { slug: 'creating-blockouts-for-games', note: 'Three videos with credits' },
      { slug: 'poster-design', note: 'Three videos with credits' },
      { slug: 'animation-color-grading', note: 'No credits' },
    ],
  },
  {
    id: 'article-essay',
    collection: 'articles',
    template: 'essay',
    type: 'Article',
    name: 'Essay',
    job: 'Long-form reading. A comfortable measure and size, the byline and reading time up top, "On this page" beside pieces with three or more sections, and the next thing to read at the end.',
    when: 'Articles by default: lesson topics, course pages and standalone articles.',
    samples: [
      { slug: 'dmd100-lesson-4-topics-the-generative-bedrock-of-open-design', note: 'Lesson topic · 3,700 words' },
      { slug: 'getting-started-in-3d-animation', note: 'Standalone article' },
      { slug: 'dmd100-introduction-about-this-course', note: 'Course page' },
    ],
  },
  {
    id: 'article-prompt',
    collection: 'articles',
    template: 'prompt',
    type: 'Article',
    name: 'Prompt',
    job: 'A reading response, which is an assignment: what to read, the writing prompt, the guidelines and the AI policy, each as its own card so the task is unmistakable.',
    when: 'Articles tagged reading.',
    samples: [
      { slug: 'dmd100-lesson-4-readings-chapter-14-designing-time', note: 'DMD 100 · lesson 4' },
      { slug: 'dmd100-lesson-3-readings-chapter-10-in-jeffersons-footsteps-modes-of-self-design', note: 'With an image' },
    ],
  },
  {
    id: 'article-listen',
    collection: 'articles',
    template: 'listen',
    type: 'Article',
    name: 'Listen',
    job: 'A podcast episode. The episode card leads with its show, running time and a link to listen; the note about why it\'s worth your time follows.',
    when: 'Articles tagged listening.',
    samples: [
      { slug: 'dmd100-lesson-2-listening-99-percent-invisible-on-average', note: '99 Percent Invisible' },
      { slug: 'dmd100-lesson-1-listening-creative-mornings-design-is-magical', note: 'Creative Mornings' },
    ],
  },
]
