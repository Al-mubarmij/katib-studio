import { useMemo } from 'react'
import {
  onScreenTextCsv,
  quoteCardsText,
  screenNoteSource,
  screenNotesOfKind,
  type ScreenNote,
  type ScreenNoteKind,
} from '@katib/core'
import { screenNoteSpecFor } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { downloadFile } from '@/shared/download'
import { type DeliverablesViewProps } from './DeliverablesView'
import { exportLabelsFor } from './exportLabels'

/**
 * ON-SCREEN TEXT and QUOTE CARDS (ADR 0025) — one view, two kinds, because they are
 * the same thing seen twice: words that go on screen, belonging to an exact line of the
 * script. They share one record, one anchor lifecycle and this one component; what
 * differs is the two field labels and the shape of the preview frame, and both of those
 * come from the pack.
 *
 * WHAT THE STUDIO WILL NOT DO here, stated because it is the whole design: it does not
 * make the graphic. There is no font, no colour, no size, no logo and no safe-area
 * geometry. A lower third is a name and a role; a quote card is a quote, a speaker and
 * a source. The frame beside them is a labelled DRAWING of where those words sit, and
 * it never becomes a file — the same posture as the packaging preview (ADR 0024).
 *
 * The quote is never a field. It is the anchor's own captured text, so it cannot drift
 * from what the script says: rewriting the line either moves the note with it or shows
 * it as detached, exactly as a comment does (ADR 0019).
 */

interface ScreenNotesViewProps extends DeliverablesViewProps {
  node: { id: string; label: string; blurb: string }
  kind: ScreenNoteKind
}

export function ScreenNotesView({
  document: doc,
  profile,
  deliverables,
  node,
  kind,
  onEditScreenNote,
  onRemoveScreenNote,
  onLocateSection,
}: ScreenNotesViewProps) {
  const spec = screenNoteSpecFor(profile, kind)
  const notes = useMemo(() => screenNotesOfKind(deliverables, kind), [deliverables, kind])
  const labels = useMemo(() => exportLabelsFor(profile), [profile])

  // A quote card's source is the one the script already records for that passage,
  // unless the writer has written their own over it. Attribution, never fact checking.
  const materialSource = useMemo(() => {
    const byId = new Map((doc.materials ?? []).map((material) => [material.id, material]))
    return (materialId: string): string => {
      const material = byId.get(materialId)
      if (!material) return ''
      const title = material.title.trim()
      const source = material.source.trim()
      if (title && source) return `${title} — ${source}`
      return title || source
    }
  }, [doc.materials])

  const primaryLabel = spec?.primaryLabel ?? 'Line 1'
  const secondaryLabel = spec?.secondaryLabel ?? 'Line 2'

  return (
    <div className="dl-view">
      <header className="dl-head">
        <h2 className="w-page-title dl-head__title">{node.label}</h2>
        <p className="w-meta dl-head__meta">
          For <Bidi>{doc.title || 'Untitled'}</Bidi> · {notes.length}{' '}
          {notes.length === 1 ? 'entry' : 'entries'}
        </p>
        <p className="w-note dl-head__blurb">{node.blurb}</p>
      </header>

      {spec && <p className="w-note dl-note">{spec.note}</p>}
      <p className="w-note dl-note">
        To add one, select the line it belongs to in the script and choose{' '}
        <strong>{node.label}</strong> from the button over your selection, or from the
        Edit menu.
      </p>

      <div className="dl-actions">
        <button
          type="button"
          className="ed-control dl-btn"
          onClick={() =>
            downloadFile(
              kind === 'quote-card' ? quoteCardsText(doc, labels) : onScreenTextCsv(doc, labels),
            )
          }
        >
          {kind === 'quote-card' ? 'Download the text list' : 'Download CSV'}
        </button>
      </div>

      {spec?.lineCharacters && (
        <p className="w-note dl-note">
          About {spec.lineCharacters.low}–{spec.lineCharacters.high} characters fit on a
          line. {spec.lineCharacters.source}
        </p>
      )}
      {spec?.screenSeconds && (
        <p className="w-note dl-note">
          Usually on screen {spec.screenSeconds.low}–{spec.screenSeconds.high} seconds.{' '}
          {spec.screenSeconds.source}
        </p>
      )}

      {notes.length === 0 ? (
        <p className="w-empty dl-empty">
          Nothing here yet. Select the words in the script this should go with, then add it.
        </p>
      ) : (
        <ul className="dl-notes">
          {notes.map((note) => (
            <li className="dl-note-card" key={note.id}>
              <div className="dl-note-card__fields">
                <p className="w-prose dl-quote">
                  <button
                    type="button"
                    className="dl-locator"
                    onClick={() => onLocateSection(note.anchor.sectionId)}
                  >
                    <Bidi>“{note.anchor.quote}”</Bidi>
                  </button>
                </p>
                {note.anchor.state !== 'attached' && (
                  <p className="w-note w-note--loud dl-warn dl-warn--inline">
                    These words are no longer in the script. The quote above is what it said
                    when you marked it — check it before this is used.
                  </p>
                )}

                <label className="dl-labelled">
                  <span className="w-label">{primaryLabel}</span>
                  <input
                    className="ed-input ed-input--well dl-input"
                    dir="auto"
                    value={note.primary}
                    onChange={(event) => onEditScreenNote(note.id, 'primary', event.target.value)}
                  />
                </label>
                <label className="dl-labelled">
                  <span className="w-label">{secondaryLabel}</span>
                  <input
                    className="ed-input ed-input--well dl-input"
                    dir="auto"
                    value={note.secondary}
                    placeholder={
                      kind === 'quote-card'
                        ? screenNoteSource(note, doc.passageLinks ?? [], materialSource).text ||
                          undefined
                        : undefined
                    }
                    onChange={(event) => onEditScreenNote(note.id, 'secondary', event.target.value)}
                  />
                </label>
                {kind === 'quote-card' && (
                  <SourceOrigin note={note} doc={doc} materialSource={materialSource} />
                )}

                <div className="dl-actions">
                  <button
                    type="button"
                    className="ed-control dl-btn dl-btn--quiet"
                    onClick={() => onRemoveScreenNote(note.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>

              {kind === 'quote-card' ? (
                <QuoteCardFrame note={note} doc={doc} materialSource={materialSource} />
              ) : (
                <LowerThirdFrame note={note} />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Says where a quote card's source line came from, rather than implying we wrote it. */
function SourceOrigin({
  note,
  doc,
  materialSource,
}: {
  note: ScreenNote
  doc: DeliverablesViewProps['document']
  materialSource: (materialId: string) => string
}) {
  const source = screenNoteSource(note, doc.passageLinks ?? [], materialSource)
  if (source.origin === 'linked') {
    return (
      <p className="w-note dl-note">
        Leave this blank to use the source the script already records for these words:{' '}
        <Bidi>{source.text}</Bidi>. That is what you recorded about where the passage came
        from — it is not a check that anything is true.
      </p>
    )
  }
  if (source.origin === 'none') {
    return (
      <p className="w-note dl-note">
        The script records no source for these words. Link the passage to a material, or
        write the source here.
      </p>
    )
  }
  return null
}

/**
 * A lower third, drawn as a frame with two slots. Deliberately crude: an obvious
 * placeholder rectangle, a stated aspect, and the words where they would sit. It says
 * it is a drawing, and it draws nothing it does not know.
 */
function LowerThirdFrame({ note }: { note: ScreenNote }) {
  return (
    <figure className="dl-frame">
      <div className="dl-frame__stage" aria-hidden="true">
        <div className="dl-frame__lower">
          <span className="w-row-title dl-frame__line1" dir="auto">
            {note.primary || 'Name'}
          </span>
          <span className="w-meta dl-frame__line2" dir="auto">
            {note.secondary || 'Role'}
          </span>
        </div>
      </div>
      <figcaption className="w-note dl-frame__caption">
        A drawing of where the words sit — not the graphic, and never a file. Two lines:
        the name, then the role. The separator on screen is the line break.
      </figcaption>
    </figure>
  )
}

/** A quote card, drawn the same honest way: the quote, then who said it, then where from. */
function QuoteCardFrame({
  note,
  doc,
  materialSource,
}: {
  note: ScreenNote
  doc: DeliverablesViewProps['document']
  materialSource: (materialId: string) => string
}) {
  const source = screenNoteSource(note, doc.passageLinks ?? [], materialSource)
  return (
    <figure className="dl-frame">
      <div className="dl-frame__stage" aria-hidden="true">
        <div className="dl-frame__card">
          <span className="w-prose dl-frame__quote" dir="auto">
            “{note.anchor.quote}”
          </span>
          {note.primary.trim() && (
            <span className="w-row-title dl-frame__speaker" dir="auto">
              {note.primary.trim()}
            </span>
          )}
          {source.text && (
            <span className="w-meta dl-frame__source" dir="auto">
              {source.text}
            </span>
          )}
        </div>
      </div>
      <figcaption className="w-note dl-frame__caption">
        A drawing of the words on a card — not the card, and never a file. In a newsroom
        this is a “fullscreen”.
      </figcaption>
    </figure>
  )
}
