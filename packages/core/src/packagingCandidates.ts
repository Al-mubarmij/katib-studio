/**
 * Katib core — THE SETS PACKAGING CHOOSES FROM (ADR 0257 VD-12): the candidates marked for the
 * destination's A/B test, and the hook's takes with how long each runs.
 *
 * The takes stay filed on their section (`./takes`); this reads them. Nothing here compares two
 * candidates or says one is better (ADR 0004). Reached only by the surfaces that draw Packaging,
 * so it is no part of the start (ADR 0129).
 */
import { validHeldBeats, type StudioDocument } from './document'
import { hookSection, type Packaging, type PackagingOptionKind } from './packaging'
import { wordsMark } from './rehearsal'
import { runtimeMinutesForText } from './runtime'
import { sectionReadOf, type SectionRead } from './sectionRead'
import { anchorForSection, orderedTakesFor, type DocTakes } from './takes'

/** Put a candidate in the test, or take it out. The same record where the test is full. */
export function toggleTest(packaging: Packaging, kind: PackagingOptionKind, id: string, max: number): Packaging {
  const key = kind === 'title' ? 'titles' : 'thumbnailTexts'
  const option = packaging[key].find((candidate) => candidate.id === id)
  if (!option || (!option.test && testFull(packaging, kind, max))) return packaging
  return {
    ...packaging,
    [key]: packaging[key].map(({ test, ...rest }) => ((rest.id === id) !== (test === true) ? { ...rest, test: true } : rest)),
  }
}

/** Whether a test takes no more candidates of this kind. */
export const testFull = (packaging: Packaging, kind: PackagingOptionKind, max: number): boolean =>
  packaging[kind === 'title' ? 'titles' : 'thumbnailTexts'].filter((option) => option.test).length >= max

export interface HookTake {
  /** Its take, or null for words no take has been kept of yet: what is in the section. */
  id: string | null
  text: string
  name: string
  /** In the section now. */
  live: boolean
  /** Whole seconds: measured where `read` is given, counted from the words where it is not. */
  seconds: number
  /** The kept read these words were timed by. */
  read?: SectionRead
}

/**
 * Every take of the section the video opens on, in its own stable order (ADR 0140), the one in
 * the section included. A kept read stands for whichever take has the words it was read from.
 * Held silence is the section's, so only the take in it runs it.
 */
export function hookTakes(doc: StudioDocument, takes: DocTakes, wpm: number, holdsBeats: boolean): HookTake[] {
  const section = hookSection(doc)
  if (!section) return []
  const anchor = anchorForSection(takes, section.id)
  const kept = anchor ? orderedTakesFor(takes, anchor.id) : []
  const read = sectionReadOf(section)
  const held = holdsBeats
    ? validHeldBeats(doc).reduce((sum, beat) => sum + (beat.sectionId === section.id ? beat.durationSeconds : 0), 0)
    : 0
  const row = (id: string | null, name: string, text: string, live: boolean): HookTake =>
    read && read.mark === wordsMark(text)
      ? { id, name, text, live, seconds: read.seconds, read }
      : { id, name, text, live, seconds: Math.round(runtimeMinutesForText(text, wpm) * 60 + (live ? held : 0)) }
  const rows = kept.map((take) => (take.id === anchor?.currentId ? row(take.id, take.name, section.body, true) : row(take.id, take.name, take.text, false)))
  return rows.some((take) => take.live) ? rows : [row(null, '', section.body, true), ...rows]
}
