import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  onScreenTextCsv,
  quoteCardsText,
  quoteSourceLookup,
  screenNoteQuote,
  screenNoteQuoteStatement,
  screenNoteSource,
  screenNotesOfKind,
  type ScreenNote,
  type ScreenNoteKind,
  type ScreenNoteQuoteChoice,
  type ScreenNoteQuoteState,
} from '@katib/core'
import { screenNoteSpecFor } from '@katib/packs'
import { Bidi, cn } from '@katib/ui'
import { downloadFile } from '@/shared/download'
import { HelpLink } from '@/shared/helpLink'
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
 * The ANCHOR is never a field. It is the anchor's own captured text, so it cannot drift
 * from what the script says: rewriting the line either moves the note with it or shows
 * it as detached, exactly as a comment does (ADR 0019).
 *
 * WHICH TEXT A QUOTE CARD PRINTS is, since ADR 0032 (D6), the writer's own per-card
 * choice among three labelled states — the script's words, the linked source's Direct
 * quotation (`FR-U166`), or the writer's own. The chooser is VISIBLE with both texts on
 * screen above it, because the recorded lesson of this product is that a capability
 * whose only entry is a menu is a capability nobody finds. Nothing here matches, checks
 * or compares the two texts, and a Material's Rights (`FR-U251`) still do not travel.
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
  onSetScreenNoteQuoteState,
  onRemoveScreenNote,
  onLocateSection,
  onLinkSourcePassage,
  onOpenMaterial,
  newScreenNoteId,
  onNewScreenNoteRevealed,
}: ScreenNotesViewProps) {
  const spec = screenNoteSpecFor(profile, kind)
  const notes = useMemo(() => screenNotesOfKind(deliverables, kind), [deliverables, kind])
  const labels = useMemo(() => exportLabelsFor(profile), [profile])
  const listRef = useRef<HTMLUListElement>(null)
  /**
   * Which entry the one preview is showing. Absent until the writer touches a row, and
   * then it is simply the row they are in — resolved against the LIVE list every render
   * so removing an entry falls back to the first rather than leaving the frame drawing a
   * record that is gone.
   */
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null)
  const shown = notes.find((note) => note.id === selectedNoteId) ?? notes[0] ?? null
  const shownId = shown?.id ?? null

  // A card IS its own composer: the note is made from the manuscript selection and this
  // view opens on it. So a just-created card reveals itself and takes the caret in its
  // first control — N1's reveal rule for a new section, applied to the surface where the
  // writer has to make a choice they have never been shown before.
  useEffect(() => {
    if (!newScreenNoteId) return
    const card = listRef.current?.querySelector<HTMLElement>(`[data-note-id="${newScreenNoteId}"]`)
    if (!card) return
    card.scrollIntoView({ block: 'nearest' })
    card.querySelector<HTMLElement>('input, textarea, button')?.focus()
    setSelectedNoteId(newScreenNoteId)
    onNewScreenNoteRevealed?.()
  }, [newScreenNoteId, notes, onNewScreenNoteRevealed])

  /** What a linked Material offers a card — the one lookup core, the views and every
   *  export share, so a card cannot be named one thing here and another in a file. */
  const quotedMaterial = useMemo(() => quoteSourceLookup(doc.materials ?? []), [doc.materials])
  const quoteChoiceFor = (note: ScreenNote): ScreenNoteQuoteChoice =>
    screenNoteQuote(note, doc.passageLinks ?? [], quotedMaterial)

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
          {notes.length === 1 ? 'entry' : 'entries'}{' '}
          <HelpLink topic={kind === 'quote-card' ? 'deliverable.quote-card' : 'deliverable.lower-third'} />
        </p>
        <p className="w-note dl-head__blurb">{node.blurb}</p>
      </header>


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
          line — a convention, not a rule.
        </p>
      )}
      {spec?.screenSeconds && (
        <p className="w-note dl-note">
          Usually on screen {spec.screenSeconds.low}–{spec.screenSeconds.high} seconds —
          a convention, not a rule.
        </p>
      )}

      {/* The one instruction that stays IN the view, and only while the list is empty:
          NN/g's rule is that a blank container says what will appear there and offers
          the action that fills it, then gets out of the way the moment real content
          exists (N6). It does exactly that — it is inside this `length === 0` branch. */}
      {notes.length === 0 ? (
        <p className="w-empty dl-empty">
          Nothing here yet. Select the words in the script this should go with, then add it.
        </p>
      ) : (
        /* THE LIST AND ONE PREVIEW, which is how every tool that does this really does
           it: a list of cues in one area and the preview fixed in ANOTHER, showing the
           one you are on. Subtitle Edit ships twelve layouts for arranging those two
           areas — which only means anything because they are two areas, not one preview
           per row; Sublarr, Smartcat and the browser SRT/VTT editors are all the same
           shape; Premiere splits it Browse-list / Edit-properties with the program
           monitor as the one preview (and in v25 into Graphics Templates + Properties,
           still list + selected-item detail). This studio had already decided it twice —
           Packaging's frame is one frame for the open document (ADR 0024) and N3's
           short frame is "one selected short at a time, beside its fields, the shape
           Packaging uses" (ADR 0030). This view was the one place drawing a frame per
           row, which left a small frame floating at the top of every tall form. */
        <div className="dl-notes-split">
        <ul className="dl-notes" ref={listRef}>
          {notes.map((note) => (
            // Same shape as the shorts row: working on an entry is what previews it,
            // so the keyboard route is onFocusCapture and Tab, not an activation this
            // row owns.
            // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
            <li
              className={cn('dl-note-card', note.id === shownId && 'is-shown')}
              key={note.id}
              data-note-id={note.id}
              // Working on an entry is what puts it in the preview — no second
              // "select" control, and the caret never has to leave the field.
              onFocusCapture={() => setSelectedNoteId(note.id)}
              onMouseDown={() => setSelectedNoteId(note.id)}
            >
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

                {kind === 'quote-card' && (
                  <QuoteTextChooser
                    note={note}
                    choice={quoteChoiceFor(note)}
                    onSetState={onSetScreenNoteQuoteState}
                    onEditText={(value) => onEditScreenNote(note.id, 'quoteText', value)}
                    onLink={() => onLinkSourcePassage(note)}
                    onOpenMaterial={onOpenMaterial}
                  />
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
            </li>
          ))}
        </ul>
        {/* One preview, in one place, for the entry being worked on. It stays put while
            the list scrolls past it, which is what makes it a preview rather than a
            decoration on a row. */}
        {shown && (
          <aside className="dl-preview" aria-labelledby="dl-note-preview-label">
            <h3 className="w-view-title dl-preview__title" id="dl-note-preview-label">
              Preview
            </h3>
            {/* Which entry it is drawing, said in the entry's own words — the same line
                the shorts preview carries, so two previews in one view name their
                subject the same way. */}
            <p className="w-meta dl-preview__for">
              For <Bidi>“{shown.anchor.quote}”</Bidi>
            </p>
            {kind === 'quote-card' ? (
              <QuoteCardFrame
                note={shown}
                choice={quoteChoiceFor(shown)}
                doc={doc}
                materialSource={materialSource}
              />
            ) : (
              <LowerThirdFrame note={shown} />
            )}
          </aside>
        )}
        </div>
      )}
    </div>
  )
}

/* ---- D6: which of three texts this card shows (ADR 0032) --------------------- */

/**
 * The three states, in the order the writer meets them. Second person on purpose: this
 * is a control the WRITER operates. The sentence PRINTED on the card and in every
 * export is third person (`screenNoteQuoteStatement`), because that one goes to
 * somebody else — the same three states, named for whoever is reading them.
 */
const QUOTE_STATE_LABELS: Record<ScreenNoteQuoteState, string> = {
  script: 'The script’s words',
  source: 'The source’s exact words',
  edited: 'Your own words',
}


function QuoteTextChooser({
  note,
  choice,
  onSetState,
  onEditText,
  onLink,
  onOpenMaterial,
}: {
  note: ScreenNote
  choice: ScreenNoteQuoteChoice
  onSetState: (id: string, from: ScreenNoteQuoteState) => void
  onEditText: (value: string) => void
  onLink: () => void
  onOpenMaterial: (materialId: string) => void
}) {
  const groupId = `card-${note.id}-shows`
  // The source option is offered only when the words behind it exist. Greyed WITH ITS
  // REASON rather than hidden — ADR 0013's own rule for a control that does not apply,
  // and the difference between "there is nothing here" and "there is nothing here YET".
  const sourceDisabled = choice.source === null
  // Two reasons, two sentences, two ways on, because they are fixed in two different
  // places: an unlinked passage is fixed in the script, a missing Direct quotation is
  // fixed in the Material.
  const missingQuotation = choice.blocked?.reason === 'no-quotation' ? choice.blocked : null

  const name = `card-shows-${note.id}`
  /** Every option carries its own text, so both are read before either is chosen. */
  const pick = (state: ScreenNoteQuoteState, disabled: boolean, body: ReactNode) => (
    <li className="dl-shows__option" key={state}>
      <label className="w-label dl-shows__radio">
        <input
          type="radio"
          name={name}
          checked={choice.chosen === state}
          disabled={disabled}
          aria-describedby={disabled ? `${groupId}-why` : undefined}
          onChange={() => onSetState(note.id, state)}
        />
        <span className="dl-shows__radio-label">{QUOTE_STATE_LABELS[state]}</span>
      </label>
      <div className="dl-shows__value">{body}</div>
    </li>
  )

  return (
    <section className="dl-shows" aria-labelledby={groupId}>
      <h4 className="w-label dl-shows__legend" id={groupId}>
        Card shows
      </h4>
      <ul className="dl-shows__list" role="radiogroup" aria-labelledby={groupId}>
        {pick('script', false, <Bidi className="w-prose">“{choice.scriptText}”</Bidi>)}
        {pick(
          'source',
          sourceDisabled,
          choice.source ? (
            <>
              <Bidi className="w-prose">“{choice.source.text}”</Bidi>
              <span className="w-meta">
                from <Bidi>{choice.source.materialTitle}</Bidi>
              </span>
            </>
          ) : missingQuotation ? (
            <>
              <span className="w-note" id={`${groupId}-why`}>
                <Bidi>{missingQuotation.materialTitle}</Bidi> records no direct quotation
                yet.
              </span>
              <button
                type="button"
                className="ed-link"
                onClick={() => onOpenMaterial(missingQuotation.materialId)}
              >
                Open the source
              </button>
            </>
          ) : (
            <>
              <span className="w-note" id={`${groupId}-why`}>
                These words are not linked to a source passage yet.
              </span>
              <button type="button" className="ed-link" onClick={onLink}>
                Link source passage
              </button>
            </>
          ),
        )}
        {/* ALWAYS EDITABLE — the owner's condition. Typing here IS the third state: it
            moves the card to "your own words" and keeps what was typed, rather than
            making the writer pick a mode before they are allowed to write. The field
            shows what the card shows now, whichever row is chosen, so the writer edits
            the words in front of them. */}
        {pick(
          'edited',
          false,
          <textarea
            className="ed-input ed-input--well dl-input dl-shows__field"
            aria-label="The words on the card"
            dir="auto"
            rows={2}
            value={choice.text}
            onChange={(event) => onEditText(event.target.value)}
          />,
        )}
      </ul>
    </section>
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
        A drawing of where the words sit — not the graphic, and never a file.
      </figcaption>
    </figure>
  )
}

/** A quote card, drawn the same honest way: the quote, then who said it, then where from. */
function QuoteCardFrame({
  note,
  choice,
  doc,
  materialSource,
}: {
  note: ScreenNote
  choice: ScreenNoteQuoteChoice
  doc: DeliverablesViewProps['document']
  materialSource: (materialId: string) => string
}) {
  const source = screenNoteSource(note, doc.passageLinks ?? [], materialSource)
  return (
    <figure className="dl-frame">
      <div className="dl-frame__stage" aria-hidden="true">
        <div className="dl-frame__card">
          {/* The words the card actually shows — whichever of the three states it is
              in. Drawing `anchor.quote` here while the card carries the source's words
              would make the drawing disagree with the file (ADR 0032). */}
          <span className="w-prose dl-frame__quote" dir="auto">
            “{choice.text}”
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
        A drawing of the words on a card — not the card, and never a file.{' '}
        {/* WHICH of the three texts this card is showing is a labelled state, not an
            explanation: it must ride with the words wherever they go (ADR 0032). */}
        {screenNoteQuoteStatement(choice)}
      </figcaption>
    </figure>
  )
}
