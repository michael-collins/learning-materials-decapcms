import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * "March 1, 2026" for a frontmatter date. Formatted in UTC, so a date-only
 * value ("2026-03-01", read as UTC midnight) doesn't show as the day before
 * in American time zones, and the server and browser agree.
 */
export function formatDate(value?: string | Date | null): string {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}
