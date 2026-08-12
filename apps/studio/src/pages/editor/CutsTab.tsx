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
 */
import { useMemo, useState } from 'react'
import { type Cut } from '@/shared/persistence/cutsStore'

interface CutsTabProps {
  /** The active document's cuts, newest first. */
  cuts: Cut[]
  onRestore: (cutId: string) => void
}

/** "3 minutes ago" — a plain relative time, computed at render (no live ticking). */
function relativeTime(iso: string): string {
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

export function CutsTab({ cuts, onRestore }: CutsTabProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return cuts
    return cuts.filter(
      (c) => c.title.toLowerCase().includes(q) || c.preview.toLowerCase().includes(q),
    )
  }, [cuts, query])

  return (
    <div className="ed-cuts">
      {cuts.length > 0 && (
        <input
          className="ed-cuts-search"
          type="search"
          value={query}
          aria-label="Search cuts"
          placeholder="Search cuts"
          dir="auto"
          onChange={(e) => setQuery(e.target.value)}
        />
      )}

      {cuts.length === 0 ? (
        <p className="ed-cuts-empty">
          No cuts yet. Removed sections are kept here so nothing is lost.
        </p>
      ) : filtered.length === 0 ? (
        <p className="ed-cuts-empty">No cuts match your search.</p>
      ) : (
        <ul className="ed-cuts-list">
          {filtered.map((cut) => (
            <li key={cut.id} className="ed-cuts-item">
              <div className="ed-cuts-title" dir="auto">
                {cut.title.trim() || 'Untitled section'}
              </div>
              {cut.preview && (
                <p className="ed-cuts-preview" dir="auto">
                  {cut.preview}
                </p>
              )}
              <div className="ed-cuts-when">Cut {relativeTime(cut.cutAt)}</div>
              <button
                type="button"
                className="ed-cuts-restore"
                onClick={() => onRestore(cut.id)}
              >
                Restore
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
