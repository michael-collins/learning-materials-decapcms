<script setup lang="ts">
import tailwindCss from '~/assets/css/tailwind.css?raw'
import { parseTokens, tokenShortName } from '~/lib/design-tokens'
import { themes } from '~/composables/useBookTheme'

definePageMeta({ layout: 'docs' })
useHead({ title: 'Tokens · Design system' })

const tokens = parseTokens(tailwindCss)

const colorNames = Object.keys(tokens.light).filter(n => n.startsWith('--color-'))
const radiusNames = Object.keys(tokens.light).filter(n => n.startsWith('--radius-'))

/** Whether a token colors surfaces, text, or lines. */
function roleOf(short: string) {
  if (['border', 'input', 'ring'].includes(short)) return 'line'
  return short === 'foreground' || short.endsWith('-foreground') ? 'text' : 'surface'
}

/**
 * Tokens of the same role with the identical value in the same theme.
 * Surfaces sharing white is expected; text sharing a value with
 * `foreground`, or warning matching destructive, is worth knowing.
 */
function twins(name: string, set: Record<string, string>) {
  const role = roleOf(tokenShortName(name))
  return colorNames
    .filter(n => n !== name && set[n] === set[name] && roleOf(tokenShortName(n)) === role)
    .map(tokenShortName)
}

/** The Tailwind utility that usually applies a token. */
function utilityFor(short: string) {
  if (short === 'border') return 'border-border'
  if (short === 'input') return 'border-input'
  if (short === 'ring') return 'ring-ring'
  return roleOf(short) === 'text' ? `text-${short}` : `bg-${short}`
}

const colorRows = colorNames.map((name) => {
  const light = tokens.light[name]!
  const dark = tokens.dark[name] ?? light
  const short = tokenShortName(name)
  return {
    name,
    short,
    utility: utilityFor(short),
    light,
    dark,
    lightTwins: twins(name, tokens.light),
    darkTwins: twins(name, tokens.dark),
  }
})

// Known gaps, raised for a decision rather than changed silently.
const flags = [
  { title: 'Warning is the same red as destructive', text: '--color-warning equals --color-destructive in both themes, yet it styles the Archived badges. A warning amber would separate "check this" from "this failed".' },
  { title: 'Muted text is not muted in light mode', text: '--color-muted-foreground equals --color-foreground in light mode, so secondary text has no hierarchy there. In dark mode it is a mid grey.' },
  { title: 'Fonts are not tokens', text: 'Inter and JetBrains Mono load on every page but only the Lambda book theme uses them; everything else renders in the system font stack. A --font-sans / --font-mono pair would make the choice explicit.' },
  { title: 'Open/close animations do nothing', text: 'Dialog, popover, select and tooltip use animate-in / fade-in classes from tw-animate-css, which is not installed.' },
  { title: 'Lambda theme copy is out of date', text: 'The book export keeps its own copy of the Lambda colors (purple); the site theme is blue.' },
]

const callouts = ['info', 'tip', 'warning', 'danger', 'definition', 'objective'] as const
// Rendered from real markdown with <MDC>, as authors write them
const calloutSources = callouts.map(type => ({
  type,
  source: `:::callout{type="${type}" title="${type[0]!.toUpperCase()}${type.slice(1)}"}\nWritten in markdown as \`:::callout{type="${type}"}\`.\n:::`,
}))
const radiusRows = radiusNames.map(name => ({ name, short: tokenShortName(name), value: tokens.light[name]! }))
const shadows = ['shadow-sm', 'shadow', 'shadow-md', 'shadow-lg', 'shadow-xl']

const bookThemeKeys = ['background', 'foreground', 'primary', 'accent', 'muted', 'border']
const bookThemes = (['default', 'lambda', 'minimal'] as const).map((key) => {
  const t = themes[key]
  const value = (mode: 'light' | 'dark', k: string) =>
    t[mode][`--color-${k}`] ?? tokens[mode][`--color-${k}`] ?? ''
  return { key, label: t.label, light: bookThemeKeys.map(k => [k, value('light', k)]), dark: bookThemeKeys.map(k => [k, value('dark', k)]) }
})
</script>

<template>
  <DesignShell
    title="Tokens"
    description="Read directly from assets/css/tailwind.css (light: @theme, dark: .dark). Both columns always show their literal values, whatever mode this page is in."
  >
    <DesignSection id="flags" title="Open questions" description="Gaps found while documenting the tokens. Nothing here has been changed yet.">
      <ul class="grid gap-3 md:grid-cols-2">
        <li v-for="f in flags" :key="f.title" class="rounded-lg border bg-card p-4">
          <p class="font-semibold">{{ f.title }}</p>
          <p class="mt-1 text-sm text-muted-foreground">{{ f.text }}</p>
        </li>
      </ul>
    </DesignSection>

    <DesignSection id="color" title="Color" description="Semantic tokens. Use them through Tailwind utilities (bg-primary, text-muted-foreground, border-border…).">
      <div class="overflow-x-auto rounded-lg border">
        <table class="w-full min-w-[640px] text-sm">
          <thead class="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th class="px-4 py-2 font-semibold">Token</th>
              <th class="px-4 py-2 font-semibold">Light</th>
              <th class="px-4 py-2 font-semibold">Dark</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="row in colorRows" :key="row.name">
              <td class="px-4 py-3 align-top">
                <code class="whitespace-nowrap font-mono text-xs">{{ row.name }}</code>
                <p class="mt-1 font-mono text-[11px] text-muted-foreground">{{ row.utility }}</p>
              </td>
              <td v-for="mode in (['light', 'dark'] as const)" :key="mode" class="px-4 py-3 align-top">
                <div class="flex items-start gap-3">
                  <span class="h-9 w-14 shrink-0 rounded-md border border-black/10 shadow-sm dark:border-white/15" :style="{ background: row[mode] }" />
                  <div class="min-w-0">
                    <code class="font-mono text-[11px] text-muted-foreground">{{ row[mode] }}</code>
                    <p v-if="(mode === 'light' ? row.lightTwins : row.darkTwins).length" class="mt-1 text-[11px] text-muted-foreground">
                      Same as {{ (mode === 'light' ? row.lightTwins : row.darkTwins).join(', ') }}
                    </p>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </DesignSection>

    <DesignSection id="callouts" title="Callout palette" description="From assets/css/mdc-layout.css, rendered live with the Callout component in the current mode.">
      <div class="grid gap-3 md:grid-cols-2">
        <DesignMdcExample v-for="c in calloutSources" :key="c.type" :source="c.source" />
      </div>
    </DesignSection>

    <DesignSection id="radius" title="Radius" description="rounded-sm / rounded-md / rounded-lg use these; rounded-full and rounded-xl are Tailwind defaults.">
      <div class="flex flex-wrap gap-6">
        <div v-for="r in radiusRows" :key="r.name" class="text-center">
          <div class="h-16 w-24 border-2 border-primary bg-primary/10" :style="{ borderRadius: r.value }" />
          <p class="mt-2 font-mono text-xs">{{ r.name }}</p>
          <p class="font-mono text-[11px] text-muted-foreground">{{ r.value }}</p>
        </div>
      </div>
    </DesignSection>

    <DesignSection id="shadows" title="Shadows" description="Tailwind defaults; nothing custom is defined.">
      <div class="flex flex-wrap gap-6">
        <div v-for="s in shadows" :key="s" class="flex h-20 w-32 items-center justify-center rounded-lg border bg-card font-mono text-xs" :class="s">
          {{ s }}
        </div>
      </div>
    </DesignSection>

    <DesignSection id="book-themes" title="Book themes" description="Books can pick a theme (composables/useBookTheme.ts). Default uses the site tokens; Lambda and Minimal override them.">
      <div class="grid gap-4 md:grid-cols-3">
        <div v-for="t in bookThemes" :key="t.key" class="rounded-lg border p-4">
          <p class="font-semibold">{{ t.label }}</p>
          <div v-for="mode in (['light', 'dark'] as const)" :key="mode" class="mt-3">
            <p class="text-xs uppercase tracking-wide text-muted-foreground">{{ mode }}</p>
            <div class="mt-1 flex flex-wrap gap-1.5">
              <span
                v-for="[k, v] in t[mode]"
                :key="k"
                class="h-8 w-8 rounded border border-black/10 dark:border-white/15"
                :style="{ background: v }"
                :title="`${k}: ${v}`"
              />
            </div>
          </div>
        </div>
      </div>
    </DesignSection>
  </DesignShell>
</template>
