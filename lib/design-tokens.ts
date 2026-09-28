/**
 * Read design tokens straight from the stylesheet source so the design
 * workbench can't drift from it. Light values come from the `@theme { … }`
 * block and dark values from `.dark { … }` in assets/css/tailwind.css.
 */

export interface TokenSets {
  light: Record<string, string>
  dark: Record<string, string>
}

/** Custom properties declared inside the first `selector { … }` block. */
function readBlock(css: string, selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`)
  if (start === -1) return {}
  const open = css.indexOf('{', start)
  const close = css.indexOf('}', open)
  const body = css.slice(open + 1, close)
  const vars: Record<string, string> = {}
  for (const match of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    vars[match[1]!] = match[2]!.trim()
  }
  return vars
}

export function parseTokens(css: string): TokenSets {
  return { light: readBlock(css, '@theme'), dark: readBlock(css, '.dark') }
}

/** `--color-primary-foreground` → `primary-foreground` */
export const tokenShortName = (name: string) => name.replace(/^--(color|radius)-/, '')
