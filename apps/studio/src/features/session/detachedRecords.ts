import { deliverablesOf, type StudioDocument } from '@katib/core'

/**
 * Editing a section's BODY can move a captured range out from under an anchored record —
 * a comment, an on-screen text card, a quote card, or a source link — and `updateSection`
 * (packages/core) never deletes one for that: it marks the anchor 'detached' and leaves
 * the record exactly where it was (ADR 0019). That is correct and silent BY DESIGN, right
 * up until production showed what silent actually looks like: a quote card vanished off
 * the canvas (detached records are not drawn) with nothing said (C-018).
 *
 * This is the seam that says so. It diffs which records were attached immediately before
 * an edit against which are attached immediately after, by IDENTITY rather than by a bare
 * count — so a record that reattaches in the very same edit (the writer retypes the exact
 * phrase) is never miscounted as lost, and a record that was already detached stays quiet.
 */

type Kind = 'comment' | 'onScreenText' | 'quoteCard' | 'shotRow' | 'sourceLink'

const KINDS: readonly Kind[] = ['comment', 'onScreenText', 'quoteCard', 'shotRow', 'sourceLink']

/** The writer's own words for each kind — never the internal id. */
const LABELS: Record<Kind, { one: string; many: string }> = {
  comment: { one: 'comment', many: 'comments' },
  // On-screen text is a mass-noun label in this studio's own vocabulary (`addScreenNote`'s
  // own notice: "On-screen text added."), so it does not pluralise.
  onScreenText: { one: 'on-screen text', many: 'on-screen text' },
  quoteCard: { one: 'quote card', many: 'quote cards' },
  shotRow: { one: 'shot-list row', many: 'shot-list rows' },
  sourceLink: { one: 'source link', many: 'source links' },
}

/** Every record's id, per kind, for whichever ones are currently attached. */
function attachedIds(doc: StudioDocument): Record<Kind, Set<string>> {
  const deliverables = deliverablesOf(doc)
  const notes = deliverables.screenNotes ?? []
  return {
    comment: new Set(
      (doc.comments ?? []).filter((c) => c.anchor.state === 'attached').map((c) => c.id),
    ),
    onScreenText: new Set(
      notes.filter((n) => n.kind === 'lower-third' && n.anchor.state === 'attached').map((n) => n.id),
    ),
    quoteCard: new Set(
      notes.filter((n) => n.kind === 'quote-card' && n.anchor.state === 'attached').map((n) => n.id),
    ),
    shotRow: new Set(
      (deliverables.shots ?? []).filter((row) => row.anchor.state === 'attached').map((row) => row.id),
    ),
    sourceLink: new Set(
      (doc.passageLinks ?? [])
        .filter((link) => link.manuscript.state === 'attached')
        .map((link) => link.id),
    ),
  }
}

/** How many ids present in `before` are missing from `after` — lost, not merely absent. */
function lost(before: Set<string>, after: Set<string>): number {
  let count = 0
  for (const id of before) if (!after.has(id)) count += 1
  return count
}

/**
 * The one-line, count- and kind-aware notice for an edit batch that newly detached one or
 * more anchored records — several kinds joined into one sentence — or `null` when the
 * edit detached nothing, so an ordinary edit stays silent.
 */
export function newlyDetachedMessage(before: StudioDocument, after: StudioDocument): string | null {
  if (before === after) return null
  const b = attachedIds(before)
  const a = attachedIds(after)
  const counts = KINDS.map((kind) => ({ kind, count: lost(b[kind], a[kind]) })).filter(
    (row) => row.count > 0,
  )
  if (counts.length === 0) return null
  const total = counts.reduce((sum, row) => sum + row.count, 0)
  const parts = counts.map(
    ({ kind, count }) => `${count} ${count === 1 ? LABELS[kind].one : LABELS[kind].many}`,
  )
  const joined =
    parts.length === 1
      ? parts[0]!
      : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
  // Where each kind is answered: a comment whose words are gone stays in the Comments tab
  // with its quoted words (ADR 0237 C-4); every other kind is a row of Findings.
  const homes = [...new Set(counts.map(({ kind }) => (kind === 'comment' ? 'Comments' : 'Findings')))]
  return `${joined} lost ${total === 1 ? 'its' : 'their'} place — see ${homes.join(' and ')}`
}
