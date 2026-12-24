/**
 * The Cuts tab — the "nothing is lost" tray (Charter). Removing a section only opens a
 * 6-second undo toast; after that the section would be gone. Instead every removed
 * section is kept here, so it can be searched by its words and restored back into the
 * manuscript at any time — the PERSISTENT layer beyond that toast.
 *
 * A flat search field filters by title/preview; each row shows the section's title, a
 * short body preview, and how long ago it was cut, with a Restore button. Flat fields
 * (borders live on the panel, never on the field), `--w-*` tokens, logical properties.
 * `dir="auto"` so EN and AR both read correctly. No scores, no colour verdicts (ADR 0004).
 *
 * Removed TAKES (stacked alternate versions of a section, surface brief 001) belong in
 * this same tray, not only in the Inspector's Takes group — "nothing is lost, one place
 * to look". They come straight off `useStudio()` (the takes filed against the open
 * document + `restoreTake`), so this second group needs no new props threaded through
 * from above. Putting one back restores it as an alternate take (`restoreTake` flips it
 * back to `kept`) — it never lands in the body.
 *
 * Precedent: research/trash-and-version-history-patterns.md — Notion's Trash, the
 * searchable, restorable tray this tab transcribes.
 */
import { useMemo, useState } from 'react'
import { type DocTakes, type Section, type Take } from '@katib/core'
import { autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { type Cut } from '@/shared/persistence/cutsStore'
import './takes.css'
import { FailedLine } from '@/shared/NoticeToast'
import { useWrites } from '@/shared/projectLimit'

interface CutsTabProps {
  /** The active document's cuts, newest first. */
  cuts: Cut[]
  /** Put one back; why it could not come back, or null. */
  onRestore: (cutId: string) => string | null
}

/** "3 minutes ago" — a plain relative time, computed at render (no live ticking). */
export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const seconds = Math.round((Date.now() - then) / 1000)
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
  if (seconds < 60) return rtf.format(-seconds, 'second')
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return rtf.format(-minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (hours < 24) return rtf.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return rtf.format(-days, 'day')
}

/**
 * Where a removed take belonged, for the row's second line: the CURRENT title of the
 * section its anchor still points at, or the honest "orphaned" wording once that
 * section itself is gone (removed, or never re-pinned to one). Matches on
 * `anchor.sectionId` against the live section list — the same identity the takes model
 * (`packages/core/src/takes.ts`) uses everywhere else.
 */
export function takeSectionLabel(take: Take, takes: DocTakes, sections: Section[]): string {
  const anchor = takes.anchors.find((a) => a.id === take.anchorId)
  const section = anchor?.sectionId ? sections.find((s) => s.id === anchor.sectionId) : undefined
  return section ? `from “${section.title.trim() || 'Untitled section'}”` : 'from a removed section'
}

export function CutsTab({ cuts, onRestore }: CutsTabProps) {
  const edits = useWrites()
  const [query, setQuery] = useState('')
  /** A Restore that did not go through: the cut, and why, said under its row (ADR 0237 C-4). */
  const [stopped, setStopped] = useState<{ cutId: string; why: string } | null>(null)
  const restore = (cutId: string) => {
    const why = onRestore(cutId)
    setStopped(why === null ? null : { cutId, why })
  }
  const { takes, activeDocument, restoreTake } = useStudio()
  const sections = activeDocument?.sections ?? []

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return cuts
    return cuts.filter(
      (c) => c.title.toLowerCase().includes(q) || c.preview.toLowerCase().includes(q),
    )
  }, [cuts, query])

  // Removed takes — flagged `cut`, never deleted (packages/core/src/takes.ts), and kept
  // out of the Inspector alone per the "nothing is lost, one place to look" rule.
  const cutTakes = useMemo(() => takes.takes.filter((t) => t.state === 'cut'), [takes])

  const filteredTakes = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return cutTakes
    return cutTakes.filter((t) => t.preview.toLowerCase().includes(q))
  }, [cutTakes, query])

  const hasAnyCuts = cuts.length > 0 || cutTakes.length > 0

  return (
    <div className="ed-cuts">
      {hasAnyCuts && (
        <input
          className="ed-input ed-cuts-search"
          type="search"
          value={query}
          aria-label="Search cuts"
          placeholder="Search cuts"
          {...autoDir(query)}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}

      {!hasAnyCuts ? (
        <p className="w-empty ed-cuts-empty">
          No cuts yet. Removed sections are kept here so nothing is lost.
        </p>
      ) : (
        <>
          {cuts.length > 0 &&
            (filtered.length === 0 ? (
              <p className="w-empty ed-cuts-empty">No cuts match your search.</p>
            ) : (
              <ul className="ed-cuts-list">
                {filtered.map((cut) => (
                  <li key={cut.id} className="ed-cuts-item">
                    <div className="w-row-title ed-cuts-title" {...autoDir(cut.title.trim() || 'Untitled section')}>
                      {cut.title.trim() || 'Untitled section'}
                    </div>
                    {cut.preview && (
                      <p className="w-prose ed-cuts-preview" {...autoDir(cut.preview)}>
                        {cut.preview}
                      </p>
                    )}
                    <div className="w-meta ed-cuts-when">Cut {relativeTime(cut.cutAt)}</div>
                    <button
                      type="button"
                      className="ed-control ed-cuts-restore"
                      {...edits.press(() => restore(cut.id))}
                    >
                      Restore
                    </button>
                    {/* Why it did not come back, under the Restore pressed (`notices-that-pass.md`
                        step 6), in the loud note a field's error takes. */}
                    <FailedLine why={stopped?.cutId === cut.id && stopped.why} className="ed-cuts-stopped" />
                  </li>
                ))}
              </ul>
            ))}

          {cutTakes.length > 0 && (
            <div>
              <h3 className="w-sub ed-takes-sub">Removed takes</h3>
              <ul className="ed-cuts-list">
                {filteredTakes.map((take) => {
                  const when = relativeTime(take.createdAt)
                  const whereFrom = takeSectionLabel(take, takes, sections)
                  return (
                    <li key={take.id} className="ed-cuts-item">
                      <p className="w-prose ed-cuts-preview" {...autoDir(take.preview || '—')}>
                        {take.preview || '—'}
                      </p>
                      <div className="w-meta ed-cuts-when">
                        {when ? `${whereFrom} · Cut ${when}` : whereFrom}
                      </div>
                      <button
                        type="button"
                        className="ed-control ed-cuts-restore"
                        aria-label={`Restore take: ${take.preview}`}
                        {...edits.press(() => restoreTake(take.id))}
                      >
                        Restore
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  )
}
