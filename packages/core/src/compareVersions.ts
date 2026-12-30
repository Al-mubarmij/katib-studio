/**
 * A deliberately small, read-only comparison between two saved snapshots.
 *
 * This is not a writing aid: it only names exact section/text additions and
 * deletions.  Section ids are the alignment contract.  If that contract cannot be
 * trusted, the result is explicitly unsafe rather than guessing by title or order.
 */
import { type Section } from './document'
import { isNamedVersion, type DocumentVersion } from './version'
// TYPE ONLY, and deliberately so: `publish.ts` already imports half of core, and a
// runtime edge from here to there would drag the whole packet engine into every
// chunk that only wanted to compare two versions. `import type` is erased.
import type { PublishVersionPanel } from './publishArchive'

export const MAX_VERSION_DIFF_CELLS = 250_000

/**
 * WHERE A VERSION SITS IN THE SAVED RUN — "V2 of 3" (ADR 0198). Counted in creation
 * order over the versions given, oldest first, so V1 is the first save this document
 * ever had. That number is a plain fact about what is stored (ADR 0004): the copy
 * deck's own convention writes a total of versions PLANNED, which the studio cannot
 * know and therefore does not claim.
 *
 * Null when the id is not among them.
 */
export function versionPosition(
  versions: readonly DocumentVersion[],
  id: string,
): { number: number; total: number } | null {
  const oldestFirst = [...versions].sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0))
  const index = oldestFirst.findIndex((v) => v.id === id)
  if (index === -1) return null
  return { number: index + 1, total: oldestFirst.length }
}

/** The version saved immediately before `id`, or null when it is the first. */
export function versionBefore(
  versions: readonly DocumentVersion[],
  id: string,
): DocumentVersion | null {
  const oldestFirst = [...versions].sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0))
  const index = oldestFirst.findIndex((v) => v.id === id)
  return index > 0 ? (oldestFirst[index - 1] ?? null) : null
}

export type DiffPart =
  | { kind: 'unchanged'; text: string }
  | { kind: 'addition'; text: string }
  | { kind: 'deletion'; text: string }

export interface TextDifference {
  before: string
  after: string
  /** Exact source text, including unchanged context, in reading order. */
  parts: DiffPart[]
}

export interface ChangedSection {
  id: string
  before: Section
  after: Section
  title?: TextDifference
  body?: TextDifference
}

export interface SafeVersionComparison {
  kind: 'comparison'
  before: DocumentVersion
  after: DocumentVersion
  addedSections: Section[]
  removedSections: Section[]
  changedSections: ChangedSection[]
}

export interface UnsafeVersionComparison {
  kind: 'unsafe'
  /** Plain copy for a writer; callers must not attempt a partial comparison. */
  reason: string
}

export type VersionComparison = SafeVersionComparison | UnsafeVersionComparison

/**
 * WHAT CHANGED, AS PLAIN COUNTS (ADR 0198) — the "Since V1" line the copy deck prints,
 * derived from the comparison rather than written by hand.
 *
 * Facts and nothing else (ADR 0004): how many sections arrived, how many went, how many
 * were edited, and the word count either side. No score, no percentage, no judgement
 * about whether the change was large — the writer's own note beside it is where the
 * meaning goes. The red page stays in the compare lens, which is where the trade puts
 * it too: a deck past the first draft states what changed in prose, because inline
 * track changes stop being readable
 * (`research/copywriting-deliverables-and-tools.md` §1).
 *
 * Null when the comparison could not be made at all, so a caller prints nothing rather
 * than zeros that would read as "nothing changed".
 */
export interface VersionChangeSummary {
  addedSections: number
  removedSections: number
  changedSections: number
  wordsBefore: number
  wordsAfter: number
}

export function changeSummary(comparison: VersionComparison): VersionChangeSummary | null {
  if (comparison.kind !== 'comparison') return null
  return {
    addedSections: comparison.addedSections.length,
    removedSections: comparison.removedSections.length,
    changedSections: comparison.changedSections.length,
    wordsBefore: comparison.before.wordCount,
    wordsAfter: comparison.after.wordCount,
  }
}

let sharedSegmenter: Intl.Segmenter | undefined

/** Same explicit runtime guard used by search normalization: never fall back to code units. */
function graphemeSegmenter(): Intl.Segmenter {
  if (typeof Intl.Segmenter !== 'function') {
    throw new Error('Version comparison requires Intl.Segmenter for grapheme-safe text.')
  }
  sharedSegmenter ??= new Intl.Segmenter('und', { granularity: 'grapheme' })
  return sharedSegmenter
}

/** Input with an unpaired surrogate cannot be represented as safe display text. */
function hasLoneSurrogate(text: string): boolean {
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index)
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = text.charCodeAt(index + 1)
      if (next < 0xdc00 || next > 0xdfff) return true
      index += 1
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return true
    }
  }
  return false
}

function graphemes(text: string): string[] | UnsafeVersionComparison {
  if (hasLoneSurrogate(text)) return unsafe('one changed field contains invalid text.')
  return [...graphemeSegmenter().segment(text)].map((part) => part.segment)
}

function unsafe(reason: string): UnsafeVersionComparison {
  return { kind: 'unsafe', reason: `Cannot compare these versions safely: ${reason}` }
}

function sectionMap(sections: unknown, side: 'A' | 'B'): Map<string, Section> | UnsafeVersionComparison {
  if (!Array.isArray(sections)) return unsafe(`version ${side} has no valid section list.`)
  const found = new Map<string, Section>()
  for (const section of sections) {
    if (
      !section ||
      typeof section !== 'object' ||
      typeof (section as Section).id !== 'string' ||
      (section as Section).id.trim() === '' ||
      typeof (section as Section).title !== 'string' ||
      typeof (section as Section).body !== 'string'
    ) {
      return unsafe(`version ${side} has a section without a valid id, title, or body.`)
    }
    const id = (section as Section).id
    if (found.has(id)) return unsafe(`version ${side} has duplicate section id "${id}".`)
    found.set(id, section as Section)
  }
  return found
}

function isUnsafe(value: unknown): value is UnsafeVersionComparison {
  return typeof value === 'object' && value !== null && (value as { kind?: unknown }).kind === 'unsafe'
}

/** Combine neighbouring pieces so the renderer receives useful, exact text runs. */
function pushPart(parts: DiffPart[], kind: DiffPart['kind'], text: string): void {
  if (!text) return
  const previous = parts[parts.length - 1]
  if (previous && previous.kind === kind) previous.text += text
  else parts.push({ kind, text })
}

/**
 * Grapheme LCS with a hard cell budget. The bound prevents a pathological pair of
 * snapshots from turning a local History view into an unbounded quadratic operation.
 * It intentionally works on raw JS text: no case, Arabic, digit, bidi, or whitespace
 * normalization is performed.
 */
function diffText(before: string, after: string): TextDifference | UnsafeVersionComparison {
  const beforeTokens = graphemes(before)
  if (isUnsafe(beforeTokens)) return beforeTokens
  const afterTokens = graphemes(after)
  if (isUnsafe(afterTokens)) return afterTokens
  const cells = (beforeTokens.length + 1) * (afterTokens.length + 1)
  if (!Number.isSafeInteger(cells) || cells > MAX_VERSION_DIFF_CELLS) {
    return unsafe('one changed field is too large for this local comparison.')
  }

  const width = afterTokens.length + 1
  const table = new Uint32Array(cells)
  for (let i = beforeTokens.length - 1; i >= 0; i -= 1) {
    for (let j = afterTokens.length - 1; j >= 0; j -= 1) {
      const at = i * width + j
      table[at] = beforeTokens[i] === afterTokens[j]
        ? table[(i + 1) * width + j + 1]! + 1
        : Math.max(table[(i + 1) * width + j]!, table[i * width + j + 1]!)
    }
  }

  const parts: DiffPart[] = []
  let i = 0
  let j = 0
  while (i < beforeTokens.length && j < afterTokens.length) {
    if (beforeTokens[i] === afterTokens[j]) {
      pushPart(parts, 'unchanged', beforeTokens[i]!)
      i += 1
      j += 1
    } else if (table[(i + 1) * width + j]! >= table[i * width + j + 1]!) {
      pushPart(parts, 'deletion', beforeTokens[i]!)
      i += 1
    } else {
      pushPart(parts, 'addition', afterTokens[j]!)
      j += 1
    }
  }
  while (i < beforeTokens.length) pushPart(parts, 'deletion', beforeTokens[i++]!)
  while (j < afterTokens.length) pushPart(parts, 'addition', afterTokens[j++]!)
  return { before, after, parts }
}

/**
 * Compare two selected History snapshots.  A is the earlier/reference text and B is
 * the later/compared text; the caller chooses their dates, not this function.
 */
export function compareVersions(before: DocumentVersion, after: DocumentVersion): VersionComparison {
  const beforeById = sectionMap(before?.snapshot?.sections, 'A')
  if (isUnsafe(beforeById)) return beforeById
  const afterById = sectionMap(after?.snapshot?.sections, 'B')
  if (isUnsafe(afterById)) return afterById

  const addedSections = after.snapshot.sections.filter((section) => !beforeById.has(section.id))
  const removedSections = before.snapshot.sections.filter((section) => !afterById.has(section.id))
  const changedSections: ChangedSection[] = []

  // Iterate A's section order so a pure reorder produces no changes at all.
  for (const beforeSection of before.snapshot.sections) {
    const afterSection = afterById.get(beforeSection.id)
    if (!afterSection) continue
    let title: TextDifference | undefined
    let body: TextDifference | undefined
    if (beforeSection.title !== afterSection.title) {
      const diff = diffText(beforeSection.title, afterSection.title)
      if (isUnsafe(diff)) return diff
      title = diff
    }
    if (beforeSection.body !== afterSection.body) {
      const diff = diffText(beforeSection.body, afterSection.body)
      if (isUnsafe(diff)) return diff
      body = diff
    }
    if (title || body) changedSections.push({ id: beforeSection.id, before: beforeSection, after: afterSection, title, body })
  }

  return { kind: 'comparison', before, after, addedSections, removedSections, changedSections }
}

/**
 * THE PANEL A HANDED-OFF FOLDER PRINTS (ADR 0198) — everything `pages.html`
 * says about the version a page is at, assembled from what is stored and nothing
 * else. The one place that decision is made, so the view has no version logic of its own.
 *
 * `versionId` is the version the folder was handed off AT (the writer's latest save).
 * `unsaved` is the caller's own answer to "has the live document moved on since?" — the
 * view already holds it, and this stays pure rather than re-deriving it from a snapshot
 * comparison that would say the same thing more slowly.
 *
 * Null when the id is not among `versions`, so a caller prints no panel rather than a
 * half-filled one. A version the writer never NAMED carries no `label`: its stored label
 * is its own ISO `createdAt` (the same line `isNamedVersion` draws, `version.ts`),
 * and printing it would put a machine timestamp in front of the humanised date.
 *
 * `since` is dropped for the first save, which has no version before it to count against,
 * and for a comparison that came back unsafe — `changeSummary` returns null there, and
 * zeros would read as "nothing changed" (ADR 0004).
 */
export function versionPanelFrom(
  versions: readonly DocumentVersion[],
  versionId: string,
  unsaved: boolean,
): PublishVersionPanel | null {
  const version = versions.find((candidate) => candidate.id === versionId)
  const position = versionPosition(versions, versionId)
  if (!version || !position) return null

  const panel: PublishVersionPanel = {
    number: position.number,
    total: position.total,
    savedAt: version.createdAt,
    note: version.note ?? '',
    unsaved,
  }
  if (isNamedVersion(version)) panel.label = version.label

  const previous = versionBefore(versions, versionId)
  const previousPosition = previous ? versionPosition(versions, previous.id) : null
  const summary = previous ? changeSummary(compareVersions(previous, version)) : null
  if (summary && previousPosition) panel.since = { number: previousPosition.number, ...summary }

  return panel
}

/** The panel of a document's last save; none when it was never saved. */
export function lastVersionPanel(versions: readonly DocumentVersion[], unsaved: boolean): PublishVersionPanel | undefined {
  const last = versions.reduce<DocumentVersion | undefined>((held, version) => (held && held.createdAt >= version.createdAt ? held : version), undefined)
  return last && (versionPanelFrom(versions, last.id, unsaved) ?? undefined)
}
