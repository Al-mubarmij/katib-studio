/**
 * Katib core — the bidi-isolation TEXT helper (P10 §3, ADR 0094).
 *
 * `packages/ui/src/bidi.tsx`'s `<Bidi>`/`<Ltr>` isolate a rendered React run inside a
 * DOM `<bdi>` element, so the browser's own bidi algorithm cannot let a mixed-direction
 * run reorder the words around it (Charter principle 7 — real bidi for English + Arabic).
 * A plain-text, CSV or HTML EXPORT has no DOM to isolate at read time — a mixed
 * Arabic+English run written straight into a file can still reorder wrongly in whatever
 * app the reader opens it in. This module is the SAME isolation, done with the two
 * Unicode ISOLATE control characters instead of an element, so a pure serializer (no
 * DOM, no clock — `deliverableExports.ts`'s own standing rule) can protect a run of
 * writer text the same way the editor already does.
 *
 * WHERE THE CHARACTERS COME FROM. Unicode's Bidirectional Algorithm (UAX #9) defines
 * paired isolate controls: a start control opens a run whose own internal direction
 * cannot leak out and influence anything outside it, closed by POP DIRECTIONAL ISOLATE
 * (PDI, U+2069).
 *   · First Strong Isolate (FSI, U+2068) — the run's direction is inferred from its OWN
 *     first strongly-directional character, exactly what a bare `<bdi>` element (no
 *     `dir` attribute) does. This is `isolateAuto`, for writer-authored text of unknown
 *     or mixed direction: a title, a quote, a name, a note.
 *     Where the text holds both scripts it is told its direction instead, the one most of its
 *     words are in (`passageLanguage.ts`), by LRI or by RIGHT-TO-LEFT ISOLATE (RLI, U+2067).
 *   · Left-to-Right Isolate (LRI, U+2066) — the run is forced left-to-right regardless
 *     of its own content, exactly what `<Ltr>`'s `dir="ltr"` does. This is `isolateLtr`,
 *     for the same class of content `<Ltr>` documents: IDs, timestamps, filenames —
 *     content that must never take on the surrounding text's direction.
 * Both close with the same PDI.
 *
 * This is the EXACT scheme `apps/studio/src/features/session/StudioProvider.tsx`'s own
 * `isolateNoticeText` already used inline (`` `⁨${text}⁩` ``) — promoted here,
 * not reinvented, so a pure export function can reach it too. `isolateNoticeText` now
 * points at `isolateAuto` rather than carrying its own copy of the same characters.
 */

import { dirOfText } from './passageLanguage'

const FSI = '\u2068'
const LRI = '\u2066'
const RLI = '\u2067'
const PDI = '\u2069'

/**
 * Isolate a run whose direction should be inferred from its own content — the
 * plain-text equivalent of `<Bidi>`/`<bdi>`. Wrap a field of free writer text before it
 * is embedded inside a fixed-direction sentence (an English notice, a CSV column, a
 * caption header) so the run's own direction cannot drag the surrounding words with it.
 */
export function isolateAuto(text: string): string {
  return `${{ auto: FSI, rtl: RLI, ltr: LRI }[dirOfText(text)]}${text}${PDI}`
}

/**
 * Isolate a run that is definitionally left-to-right — the plain-text equivalent of
 * `<Ltr>`. For IDs, timestamps, filenames: content that must display left-to-right no
 * matter what characters it contains.
 */
export function isolateLtr(text: string): string {
  return `${LRI}${text}${PDI}`
}
