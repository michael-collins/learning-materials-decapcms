<script setup lang="ts">
import { themes } from '~/composables/useBookTheme'

definePageMeta({ layout: 'docs' })
useHead({ title: 'Type · Design system' })

const families = [
  { name: 'Sans (site default)', cls: 'font-sans', note: 'Tailwind\'s system stack. Used for everything outside the Lambda book theme.' },
  { name: 'Mono', cls: 'font-mono', note: 'Code, keyboard hints and the book sidebar.' },
  { name: 'Serif', cls: 'font-serif', note: 'Only the Minimal book theme uses it.' },
  { name: 'Inter', style: { fontFamily: '\'Inter\', ui-sans-serif, system-ui, sans-serif' }, note: 'Loaded on every page; only the Lambda book theme uses it.' },
  { name: 'JetBrains Mono', style: { fontFamily: '\'JetBrains Mono\', ui-monospace, monospace' }, note: 'Loaded on every page; Lambda theme UI chrome.' },
]

const scale = [
  { cls: 'text-xs', px: 12 }, { cls: 'text-sm', px: 14 }, { cls: 'text-base', px: 16 }, { cls: 'text-lg', px: 18 },
  { cls: 'text-xl', px: 20 }, { cls: 'text-2xl', px: 24 }, { cls: 'text-3xl', px: 30 }, { cls: 'text-4xl', px: 36 },
]

const roles = [
  { role: 'Page title', cls: 'text-4xl font-bold tracking-tight', sample: 'Texturing the Airline Chair' },
  { role: 'Section heading', cls: 'text-2xl font-bold tracking-tight', sample: 'Learning Objectives' },
  { role: 'Card title', cls: 'text-lg font-semibold', sample: 'CGI Foundations' },
  { role: 'Lead / description', cls: 'text-lg text-muted-foreground', sample: 'Master the fundamental concepts and techniques of computer-generated imagery.' },
  { role: 'Body', cls: 'text-base', sample: 'Unwrap the chair\'s UVs, export a UV map and paint its textures.' },
  { role: 'Meta / caption', cls: 'text-sm text-muted-foreground', sample: 'Exercise · Beginner · 4 hours' },
  { role: 'Eyebrow label', cls: 'text-xs font-semibold uppercase tracking-widest text-muted-foreground', sample: 'Design system' },
]

// The article styles content pages use (same string as CollectionItem and the default book theme)
const proseClass = themes.default.content.proseClass
</script>

<template>
  <DesignShell title="Type" description="Font families, the size scale, the roles text plays on the site, and the article styles used for content bodies.">
    <DesignSection id="families" title="Families">
      <div class="divide-y rounded-lg border">
        <div v-for="f in families" :key="f.name" class="grid gap-2 p-4 md:grid-cols-[12rem_1fr]">
          <div>
            <p class="font-semibold">{{ f.name }}</p>
            <p class="text-xs text-muted-foreground">{{ f.note }}</p>
          </div>
          <p class="text-2xl" :class="f.cls" :style="f.style">The quick brown fox models a low-poly chair — 0123456789</p>
        </div>
      </div>
    </DesignSection>

    <DesignSection id="scale" title="Scale" description="Tailwind's default scale; nothing is customized.">
      <div class="space-y-3">
        <div v-for="s in scale" :key="s.cls" class="flex items-baseline gap-4">
          <code class="w-24 shrink-0 font-mono text-xs text-muted-foreground">{{ s.cls }} · {{ s.px }}px</code>
          <p :class="s.cls" class="truncate">Polygons, textures, lights and cameras</p>
        </div>
      </div>
    </DesignSection>

    <DesignSection id="roles" title="Roles" description="How the scale is used on content pages.">
      <div class="divide-y rounded-lg border">
        <div v-for="r in roles" :key="r.role" class="grid gap-2 p-4 md:grid-cols-[12rem_1fr]">
          <div>
            <p class="font-semibold">{{ r.role }}</p>
            <code class="font-mono text-[11px] text-muted-foreground">{{ r.cls }}</code>
          </div>
          <p :class="r.cls">{{ r.sample }}</p>
        </div>
      </div>
    </DesignSection>

    <DesignSection id="prose" title="Article body" description="The prose styles content pages apply to markdown bodies.">
      <div class="rounded-lg border p-6">
        <div :class="proseClass" class="max-w-none">
          <h2>Instructions</h2>
          <p>Duplicate the modeling folder on your computer. <strong>This will be your project folder.</strong> See the <a href="#prose">texturing tutorial</a> if you are unsure how to unwrap UVs.</p>
          <ol>
            <li>Apply the scale transforms so each object's scale is 1, 1, 1.</li>
            <li>Create optimized UV layouts for every object in the scene.</li>
            <li>Save the file as <code>LASTNAME-texturing-room.blend</code>.</li>
          </ol>
          <h3>Submission</h3>
          <blockquote>Double check that your .zip file can be downloaded and opened.</blockquote>
          <pre><code>LASTNAME-texturing-room.zip
├── LASTNAME-texturing-room.blend
└── textures/</code></pre>
        </div>
      </div>
    </DesignSection>
  </DesignShell>
</template>
