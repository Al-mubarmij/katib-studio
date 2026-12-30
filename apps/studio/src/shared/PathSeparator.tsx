/**
 * THE PATH SEPARATOR'S ACCESSIBLE FORM — Google's own markup, one home (ADR 0147).
 *
 * ADR 0108 standardised every rendered menu-path separator to a spaced, unbolded `>`
 * and deferred the second half of the same published recipe: a screen reader may skip
 * the bare bracket and read "Menu > Go To > Folders" as "Menu Go To Folders" —
 * Microsoft's own named risk. Google's documented fix is exact markup:
 * `<span aria-label="and then">></span>` — the glyph stays visible, and the words
 * "and then" become the separator's accessible name. Proven here in all three real
 * engines before shipping (e2e/pathSeparator.spec.ts carries the positive control: a
 * raw `>` in the same page must FAIL the same accessible-name assertion).
 *
 * Precedent: research/pointing-at-a-fact-that-lives-elsewhere.md (Google's developer
 * documentation style guide, the markup transcribed verbatim; Microsoft's warning
 * beside it) and research/rtl-path-separator-conventions.md (the same `>` is a
 * Bidi_Mirrored character under UAX #9 rule L4, so inside RTL-resolved Arabic prose
 * the glyph flips itself; an unstyled inline span does not isolate the bidi run, so
 * this wrapper changes nothing about that). Google's recipe also asks for a
 * non-breaking space before each bracket; ADR 0108 shipped plain spaces and this
 * component deliberately does not change the visible text it wraps.
 *
 * `patterns.test.ts` names this file the ONE home of the form — a second hand-rolled
 * `aria-label="and then"` span anywhere else fails the build (ADR 0046).
 */
import { quotesApart } from '@katib/ui'
import { Fragment, type ReactNode } from 'react'

/** Google's accessible path separator, exactly: the visible `>` named "and then". */
export function PathSeparator() {
  return <span aria-label="and then">{'>'}</span>
}

/**
 * A studio-authored sentence with its ` > ` path separators wrapped for a screen
 * reader. The visible text is IDENTICAL to the input string — only the separator
 * gains an accessible name. Strings with no separator pass through untouched.
 *
 * Honest limit, stated: every spaced ` > ` in the given string is treated as a path
 * separator, which is exactly what ADR 0108 made that spelling MEAN in the studio's
 * rendered chrome. Do not pass writer-authored content through this — a writer's own
 * `>` is their text, not a menu path (ProjectTree wraps only its empty-state rows for
 * this reason, and sinks that carry plain-text-only strings — an `aria-label`, the
 * seeded tutorial document's body — cannot carry this markup at all; ADR 0147 names
 * each exclusion).
 */
export function withPathSeparators(text: string): ReactNode {
  if (!text.includes(' > ')) return quotesApart(text)
  const parts = text.split(' > ')
  return parts.map((part, index) =>
    index === 0 ? (
      <Fragment key={index}>{quotesApart(part)}</Fragment>
    ) : (
      <Fragment key={index}>
        {' '}
        <PathSeparator />
        {' '}
        {quotesApart(part)}
      </Fragment>
    ),
  )
}
