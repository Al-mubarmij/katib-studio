/**
 * The library's two PROJECT rules, as pure functions — no React, no storage — so the
 * page stays thin and the rules can be tested on their own (the same shape as
 * `sortFilter.ts` next door).
 *
 * Everything here is plain, honest text (ADR 0004): counts are words, never a badge,
 * a pill or a coloured dot.
 */
import { type Project } from '@katib/core'

/**
 * THE ZERO-STATE RULE (surface brief 003), given a name so it can be tested and can
 * never quietly drift: with only the default project there is nothing to group by, so
 * the library shows NO project chrome at all — no headers, no "Move to", no +
 * affordance — and looks exactly as it did before projects existed. Projects become
 * visible from the second one onwards.
 */
export function showsProjectChrome(projects: readonly Project[]): boolean {
  return projects.length > 1
}

/**
 * What a group header says about how much is in it.
 *
 * `count` is what is showing after the format filter; `total` is what the project
 * actually holds. While a filter is on they differ, and the label says so — a header
 * must never read "No documents" over a project holding five. The filter is about the
 * view; the count is about the project.
 */
export function projectCountLabel(count: number, total: number): string {
  if (count !== total) return `${count} of ${total} documents`
  if (total === 0) return 'No documents'
  return `${total} document${total === 1 ? '' : 's'}`
}
