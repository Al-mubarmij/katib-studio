import { useEffect, useMemo, useRef, useState } from 'react'
import {
  outgoingOf,
  shownFile,
  handoffSpans,
  GRAPHIC_HOLD_FALLBACK_SECONDS,
  materialAttribution,
  onScreenTextCsv,
  quoteCardsText,
  quoteOfCard,
  quoteSourceLookup,
  screenNotesOfKind,
  screenNoteSource,
  screenNoteSourcePull,
  writtenTranslations,
  type MaterialPassageLink,
  type ScreenNote,
  type ScreenNoteKind,
  type ScreenNoteSourcePull,
} from '@katib/core'
import { screenNoteSpecFor } from '@katib/packs'
import { Bidi, cn, autoDir } from '@katib/ui'
import { downloadFile } from '@/shared/download'
import { HelpLink } from '@/shared/helpLink'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { type DeliverablesViewProps } from './DeliverablesView'
import { useExactQuotes } from '../useExactQuotes'
import { deliveredIn } from './exportLabels'
import { useWrites } from '@/shared/projectLimit'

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
 * a source. The frame beside them is a labelled DRAWING of where those words sit — with
 * a picture SLOT that says "picture here", never a picture — and it never becomes a file,
 * the same posture as the packaging preview (ADR 0024).
 *
 * The ANCHOR is never a field. It is the anchor's own captured text, so it detaches
 * visibly when the line is rewritten (ADR 0019). For a quote card the anchor is a
 * POSITION — WHERE the card appears in the script, not what it says.
 *
 * WHAT A QUOTE CARD SAYS is `quoteText`: one editable field carrying an outside voice's
 * own words, which the writer types or copies in from a linked source Material with one
 * "pull" (de-personalization #5, superseding ADR 0032's three-state chooser). The pull is
 * a one-time COPY the writer then owns and edits, not a live link. Nothing here matches,
 * checks or compares any text, and a Material's Rights (`FR-U251`) still do not travel.
 *
 * Precedent: research/on-screen-text-and-quote-graphics.md — the labelled-drawing/slot
 * form (never a finished graphic), extensively confirmed there, including the
 * 2026-08-22 ADR 0052 as-shipped record.
 */

interface ScreenNotesViewProps extends DeliverablesViewProps {
  node: { id: string; label: string; blurb: string }
  kind: ScreenNoteKind
}

export function ScreenNotesView({
  document: doc,
  language,
  project,
  format,
  profile,
  deliverables,
  node,
  kind,
  onEditScreenNote,
  onSetScreenNoteHold,
  onPullSourceQuote,
  onRemoveScreenNote,
  onLocateSection,
  onLinkSourcePassage,
  onOpenMaterial,
  newScreenNoteId,
  onNewScreenNoteRevealed,
}: ScreenNotesViewProps) {
  const edits = useWrites()
  const spec = screenNoteSpecFor(profile, kind)
  // A profile declares the hold only if it puts words over a picture (ADR 0213), and only
  // such a profile offers this node; core's own last-resort window stands in for a profile
  // that somehow reaches here without one, exactly as the preview lens's read always has.
  const holdSeconds = profile.defaultGraphicHoldSeconds ?? GRAPHIC_HOLD_FALLBACK_SECONDS
  const notes = useMemo(() => screenNotesOfKind(deliverables, kind), [deliverables, kind])
  const own = useMemo(() => deliveredIn(profile, { document: doc, language, project }), [profile, doc, language, project])
  // The downloaded file states each graphic's own display window — the SAME one deriver
  // the hand-off packet reads (ADR 0172), counted at the SAME pace (ADR 0042 §1's ladder,
  // through `handoffSpans`), so the file this button writes and the file the packet writes
  // cannot disagree.
  const { pace } = usePreferences()
  const spans = useMemo(
    () => handoffSpans(doc, format, pace, holdSeconds),
    [doc, format, pace, holdSeconds],
  )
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
  const sourcePullFor = (note: ScreenNote): ScreenNoteSourcePull =>
    screenNoteSourcePull(note, doc.passageLinks ?? [], quotedMaterial)

  // A quote card's source is the one the script already records for that passage,
  // unless the writer has written their own over it. Attribution, never fact checking.
  const materialSource = useMemo(() => {
    const byId = new Map((doc.materials ?? []).map((material) => [material.id, material]))
    return (materialId: string): string => {
      const material = byId.get(materialId)
      return material ? materialAttribution(material) : ''
    }
  }, [doc.materials])

  const primaryLabel = spec?.primaryLabel ?? 'Line 1'
  const secondaryLabel = spec?.secondaryLabel ?? 'Line 2'

  return (
    <div className="dl-view">
      <header className="dl-head">
        <h1 className="w-page-title dl-head__title">{node.label}</h1>
        <p className="w-meta dl-head__meta">
          {notes.length} {notes.length === 1 ? 'entry' : 'entries'}{' '}
          <HelpLink topic={kind === 'quote-card' ? 'deliverable.quote-card' : 'deliverable.lower-third'} />
        </p>
      </header>


      <div className="dl-actions">
        <button
          type="button"
          className="ed-control dl-btn"
          onClick={() =>
            downloadFile(
              shownFile(doc, outgoingOf(project).numerals, (shown) =>
                kind === 'quote-card' ? quoteCardsText(shown, own.labels, own.language, own.chrome, spans) : onScreenTextCsv(shown, own.labels, own.language, own.chrome, spans),
              ),
            )
          }
        >
          {kind === 'quote-card' ? 'Download the text list' : 'Download CSV'}
        </button>
      </div>

      {/* The two convention notes that used to sit here (about how many characters fit
          on a line; how long a card is usually on screen) qualified no value on the
          page — the numbers were not shown anywhere near them — so they were standing
          explanation, not a value qualifier (ADR 0034 §5). Both are already in the
          on-screen-text / quote-card Help pages, WITH their real citation, which this
          view's own short "a convention, not a rule" never carried
          (research/view-headers-and-standing-explainers.md, 2026-08-21). */}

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
                    when you marked it. Check it before this is used.
                  </p>
                )}

                {kind === 'quote-card' && (
                  <QuoteCardText
                    note={note}
                    link={quoteOfCard(note, doc.passageLinks)}
                    pull={sourcePullFor(note)}
                    onEditText={(value) => onEditScreenNote(note.id, 'quoteText', value)}
                    onPull={() => onPullSourceQuote(note.id)}
                    onLink={() => onLinkSourcePassage(note)}
                    onOpenMaterial={onOpenMaterial}
                  />
                )}

                <label className="dl-labelled">
                  <span className="w-label">{primaryLabel}</span>
                  <input
                    className="ed-input ed-input--well dl-input"
                    {...autoDir(note.primary)}
                    value={note.primary}
                    {...edits.type((event) => onEditScreenNote(note.id, 'primary', event.target.value))}
                  />
                </label>
                <label className="dl-labelled">
                  <span className="w-label">{secondaryLabel}</span>
                  <input
                    className="ed-input ed-input--well dl-input"
                    {...autoDir(note.secondary)}
                    value={note.secondary}
                    placeholder={
                      kind === 'quote-card'
                        ? screenNoteSource(note, doc.passageLinks ?? [], materialSource).text ||
                          undefined
                        : undefined
                    }
                    {...edits.type((event) => onEditScreenNote(note.id, 'secondary', event.target.value))}
                  />
                </label>
                {kind === 'quote-card' && (
                  <SourceOrigin note={note} doc={doc} materialSource={materialSource} />
                )}

                {/* The authored hold (ADR 0078): how long this graphic stays up. Its shape is
                    transcribed from the Held Beat "Duration in seconds" input (InspectorTab) —
                    a numeric field, LTR, decimal input mode — not invented. Blank means "use the
                    pack's default hold", so the graphic falls back to the convention rather than
                    a guessed constant; a value the writer sets is an authored fact, no `~`.
                    Grouped in its own container (not a bare `.dl-labelled` slot) because it is
                    not one of the two pack-driven slots the fields above are. */}
                <div className="dl-note-hold">
                  <label className="dl-labelled">
                    <span className="w-label">Hold on screen (seconds)</span>
                    <input
                      className="ed-input ed-input--well dl-input"
                      type="number"
                      min="0.5"
                      step="0.5"
                      inputMode="decimal"
                      dir="ltr"
                      value={note.holdSeconds ?? ''}
                      placeholder={String(holdSeconds)}
                      {...edits.type((event) =>
                        onSetScreenNoteHold(
                          note.id,
                          event.target.value.trim() === '' ? null : Number(event.target.value),
                        ))}
                    />
                  </label>
                  {/* Only while the field is BLANK: the hint says what the blank state means,
                      so it is a genuine conditional, not standing explanation. */}
                  {note.holdSeconds === undefined && (
                    <p className="w-note dl-note">
                      How long it stays up. Blank uses the default{' '}
                      {holdSeconds} seconds.
                    </p>
                  )}
                </div>

                <div className="dl-actions">
                  <button
                    type="button"
                    className="ed-control dl-btn dl-btn--quiet"
                    {...edits.press(() => onRemoveScreenNote(note.id))}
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
            <h2 className="w-view-title dl-preview__title" id="dl-note-preview-label">
              Preview
            </h2>
            {/* Which entry it is drawing, said in the entry's own words — the same line
                the shorts preview carries, so two previews in one view name their
                subject the same way. */}
            <p className="w-meta dl-preview__for">
              For <Bidi>“{shown.anchor.quote}”</Bidi>
            </p>
            {kind === 'quote-card' ? (
              <QuoteCardFrame note={shown} doc={doc} materialSource={materialSource} />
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

/* ---- a quote card's one authored field and source pull (de-personalization #5) --- */

/**
 * A quote card's own words (de-personalization #5, superseding ADR 0032). ONE editable
 * field — an outside voice's words the writer authors — with an optional "pull" that
 * copies a linked source Material's exact words in, which the writer can then edit. The
 * anchor above marks WHERE the card appears in the script; this is WHAT it says.
 */
function QuoteCardText({
  note,
  link,
  pull,
  onEditText,
  onPull,
  onLink,
  onOpenMaterial,
}: {
  note: ScreenNote
  link: MaterialPassageLink | undefined
  pull: ScreenNoteSourcePull
  onEditText: (value: string) => void
  onPull: () => void
  onLink: () => void
  onOpenMaterial: (materialId: string) => void
}) {
  const edits = useWrites()
  const quotes = useExactQuotes(pull.status === 'available' || link !== undefined)
  return (
    <div className="dl-quote-edit">
      <label className="dl-labelled">
        <span className="w-label">The quote</span>
        <textarea
          className="ed-input ed-input--well dl-input dl-quote-edit__field"
          aria-label="The words on the card"
          {...autoDir(note.quoteText ?? '')}
          rows={2}
          value={note.quoteText ?? ''}
          placeholder="The words shown on the card"
          {...edits.type((event) => onEditText(event.target.value))}
        />
      </label>
      {/* The source pull — a one-time COPY of the linked Material's exact words, which the
          writer then owns and edits (the owner's call, 2026-08-21: a copy, not a live
          link). Its two blockers are fixed in two different places, so each says which:
          link the passage in the script, or record the quotation in the Material. */}
      {quotes && pull.status === 'available' ? <quotes.CardWords note={note} link={pull.link} className="w-note" /> : null}
      {pull.status === 'available' ? (
        <p className="w-note dl-quote-edit__pull">
          <button type="button" className="ed-link" {...edits.press(onPull)}>
            Pull the source’s exact words
          </button>{' '}
          from <Bidi>{pull.materialTitle}</Bidi>
        </p>
      ) : pull.status === 'no-quotation' ? (
        <p className="w-note dl-quote-edit__pull">
          <Bidi>{pull.materialTitle}</Bidi> records no direct quotation to pull yet.{' '}
          <button
            type="button"
            className="ed-link"
            onClick={() => onOpenMaterial(pull.materialId)}
          >
            Open the source
          </button>
        </p>
      ) : (
        <p className="w-note dl-quote-edit__pull">
          Link these words to a source passage to pull its exact words.{' '}
          <button type="button" className="ed-link" {...edits.press(onLink)}>
            Link source passage
          </button>
        </p>
      )}
      {quotes && link ? <quotes.QuoteTranslations link={link} /> : null}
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
        <Bidi>{source.text}</Bidi>.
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
 * The lower third's INNER markup — the name/role slot alone, no stage frame and no
 * figcaption. The standalone {@link LowerThirdFrame} and the Preview lens's composited
 * overlay (ADR 0074) both draw from this ONE definition, so the two can never diverge; the
 * Preview lens supplies its own containing frame (the stage), rather than nesting a second
 * 16:9 frame inside the player.
 */
export function LowerThirdContent({ note }: { note: ScreenNote }) {
  return (
    <div className="dl-frame__lower">
      <span className="w-row-title dl-frame__line1" {...autoDir(note.primary || 'Name')}>
        {note.primary || 'Name'}
      </span>
      <span className="w-meta dl-frame__line2" {...autoDir(note.secondary || 'Role')}>
        {note.secondary || 'Role'}
      </span>
    </div>
  )
}

/**
 * A lower third, drawn as a frame with two slots. Deliberately crude: an obvious
 * placeholder rectangle, a stated aspect, and the words where they would sit — it
 * draws nothing it does not know. The caption that used to spell this out was cut
 * studio-wide (direction 16, register row 45): the crude drawn look already says
 * what it is, the same way a wireframe or a thumbnail template needs no label.
 */
export function LowerThirdFrame({ note }: { note: ScreenNote }) {
  return (
    <figure className="dl-frame">
      <div className="dl-frame__stage" aria-hidden="true">
        <LowerThirdContent note={note} />
      </div>
    </figure>
  )
}

/**
 * The quote card's INNER markup — the photo slot, quote, speaker and source, no stage
 * frame and no figcaption. Shared by the standalone {@link QuoteCardFrame} and the Preview
 * lens's overlay (ADR 0074) from one definition; the words are `quoteText`, the outside
 * voice the writer authored — never `anchor.quote`, which is the POSITION, not the text.
 */
export function QuoteCardContent({
  note,
  doc,
  materialSource,
}: {
  note: ScreenNote
  doc: DeliverablesViewProps['document']
  materialSource: (materialId: string) => string
}) {
  const source = screenNoteSource(note, doc.passageLinks ?? [], materialSource)
  const speaker = note.primary.trim()
  const quote = note.quoteText?.trim() ?? ''
  const link = quoteOfCard(note, doc.passageLinks)
  const quotes = useExactQuotes(writtenTranslations(link).length > 0)
  return (
    <div className="dl-frame__card">
      <div className="dl-frame__slot">{speaker ? `Photo of ${speaker}` : 'Photo'}</div>
      <div className="dl-frame__card-text">
        <span className="w-prose dl-frame__quote" {...autoDir(quote ? `“${quote}”` : 'The quote goes here')}>
          {quote ? `“${quote}”` : 'The quote goes here'}
        </span>
        {quotes && link ? <quotes.CardTranslations link={link} /> : null}
        {speaker && (
          <span className="w-row-title dl-frame__speaker" {...autoDir(speaker)}>
            {speaker}
          </span>
        )}
        {source.text && (
          <span className="w-meta dl-frame__source" {...autoDir(source.text)}>
            {source.text}
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * A quote card, drawn the same honest way: a picture slot, the quote, who said it, and
 * where from. The picture SLOT is a labelled placeholder — the standard quote-graphic
 * look (a portrait beside the quotation) shown as a template, never a picture and never a
 * file (de-personalization #5, refining ADR 0025).
 */
export function QuoteCardFrame({
  note,
  doc,
  materialSource,
}: {
  note: ScreenNote
  doc: DeliverablesViewProps['document']
  materialSource: (materialId: string) => string
}) {
  return (
    <figure className="dl-frame">
      <div className="dl-frame__stage" aria-hidden="true">
        <QuoteCardContent note={note} doc={doc} materialSource={materialSource} />
      </div>
    </figure>
  )
}
