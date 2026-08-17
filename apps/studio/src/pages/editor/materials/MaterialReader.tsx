/**
 * THE RESEARCH READING SURFACE (ADR 0031) — a Material's body at the size a research
 * document actually is, in two mounts of one component.
 *
 * The problem this answers, measured rather than assumed (QA finding 16): a Material's
 * Notes field was a card field in a 232px dock column, and a 522-word note rendered
 * 3,024px tall and pushed the whole project tree below the fold. N1 bounded that field;
 * this is the other half — the place where the length is supposed to live.
 *
 * R1 found that every tool solving this does the same two things: the long document is
 * a real addressable document inside the project (Scrivener's Research folder, Ulysses'
 * sheet), and the editor can show it beside the draft (Scrivener's split editor,
 * Ulysses' Split View / Second Editor, Word's View Side by Side). So there are two
 * mounts and one component:
 *
 *  - **`MaterialView`** — the full view in the Centre, opened from the Material's own
 *    row in the project tree. Editable, because this is where a 10,000-word document is
 *    PASTED IN (R1: "paste-in is enough, import can follow").
 *  - **`ReadBesidePane`** — the same surface, READ-ONLY, beside the manuscript. The
 *    manuscript stays the only editable canvas, so ADR 0003 is untouched.
 *
 * THE SURFACE IS STILL A `<textarea>`, and that is a decision, not laziness. R1's own
 * smallest conventional design is that "the content model does not change, only how
 * much of it is shown at once"; what changes here is the shape and size, not the text
 * engine. Keeping the control means a selection is `selectionStart`/`selectionEnd` into
 * the very string the anchor is measured against, so ADR 0020's link-completion path is
 * LITERALLY the same code it already was — rendering prose nodes and mapping DOM ranges
 * back to UTF-16 offsets would have been a second, subtly different way to measure one
 * selection, which is the duplication ADR 0025 refused when it kept one anchor lifecycle
 * for two note kinds.
 *
 * Nothing here imports, fetches, clips, matches or checks anything.
 */
import { useEffect, useRef, useState } from 'react'
import { graphemeBoundaries, type MaterialItem, type MaterialPassageLink } from '@katib/core'
import { Bidi } from '@katib/ui'
import './materials.css'

export interface MaterialReaderProps {
  material: MaterialItem
  /** Patch the record — the one route the dock card already uses; one undo ledger. */
  onEdit: (id: string, patch: MaterialPatch) => void
  /** Every exact passage link this Material owns (ADR 0020). */
  passageLinks: readonly MaterialPassageLink[]
  /** The pending manuscript target, when `Link source passage` is waiting for a source. */
  passageTarget: { sectionId: string; start: number; end: number; quote: string } | null
  onCancelPassageTarget: () => void
  /** Complete the link from a selection in this Material. Returns the new link's id. */
  onLinkPassage: (materialId: string, start: number, end: number) => string | null
  onJumpPassage: (link: MaterialPassageLink) => void
  onUnlinkPassage: (linkId: string) => void
  /** Open this Material beside the manuscript (or close the pane, from the pane). */
  onReadBeside: (materialId: string) => void
}

export interface MaterialPatch {
  title?: string
  source?: string
  body?: string
  quotation?: string
  rights?: string
}

/** The name a Material shows under. Never an id — ADR 0013's "internal names never render". */
export const materialName = (material: MaterialItem): string =>
  material.title.trim() || 'Untitled material'

/* ---- the shared body: read it, and select in it to finish a link -------------- */

interface BodyProps {
  material: MaterialItem
  readOnly: boolean
  onEdit: MaterialReaderProps['onEdit']
  passageTarget: MaterialReaderProps['passageTarget']
  onCancelPassageTarget: () => void
  onLinkPassage: MaterialReaderProps['onLinkPassage']
  /** Focus the body when a link is started while this surface is showing. */
  focusToken: number
}

function MaterialBody({
  material,
  readOnly,
  onEdit,
  passageTarget,
  onCancelPassageTarget,
  onLinkPassage,
  focusToken,
}: BodyProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const [selection, setSelection] = useState<{ start: number; end: number } | null>(null)

  /**
   * A valid source selection, by exactly the rule the dock card uses: non-empty and
   * grapheme-aligned at both ends, so a link can never be pinned inside a combining
   * sequence or half an emoji.
   */
  const readSelection = (): { start: number; end: number } | null => {
    const field = bodyRef.current
    if (!field) return null
    const { selectionStart: start, selectionEnd: end } = field
    const boundaries = graphemeBoundaries(material.body)
    return end > start && boundaries.has(start) && boundaries.has(end) ? { start, end } : null
  }

  // THE DETERMINISTIC FOCUS ORDER (ADR 0019's own practice, applied to this route):
  // starting `Link source passage` while this surface is showing puts the caret in the
  // text, so the writer's next act is selecting the words — never hunting for where the
  // studio put them.
  useEffect(() => {
    if (focusToken > 0) bodyRef.current?.focus()
  }, [focusToken])

  return (
    <div className="mr-body">
      {passageTarget && (
        <div className="mr-target" role="status">
          <p className="w-label mr-target__label">Linking from the script</p>
          <p className="mr-target__quote">
            <Bidi className="w-prose">“{passageTarget.quote}”</Bidi>
          </p>
          <p className="w-note mr-target__how">
            Select the words in this source that those words rest on, then link them.
          </p>
          <div className="mr-target__actions">
            <button
              type="button"
              className="ed-control ed-control--accent"
              disabled={!selection}
              onClick={() => {
                if (!selection) return
                onLinkPassage(material.id, selection.start, selection.end)
              }}
            >
              Link selection
            </button>
            <button type="button" className="ed-control" onClick={onCancelPassageTarget}>
              Cancel
            </button>
          </div>
        </div>
      )}
      <textarea
        ref={bodyRef}
        className="w-prose mr-text"
        aria-label={`${materialName(material)} — the source’s text`}
        dir="auto"
        readOnly={readOnly}
        value={material.body}
        placeholder={
          readOnly
            ? 'This source has no text yet.'
            : 'Paste the research document here — it can be as long as it needs to be.'
        }
        onChange={(event) => {
          setSelection(null)
          onEdit(material.id, { body: event.target.value })
        }}
        onSelect={() => setSelection(readSelection())}
      />
    </div>
  )
}

/* ---- the passage links this Material already owns ---------------------------- */

function PassageLinks({
  material,
  links,
  onJumpPassage,
  onUnlinkPassage,
}: {
  material: MaterialItem
  links: readonly MaterialPassageLink[]
  onJumpPassage: (link: MaterialPassageLink) => void
  onUnlinkPassage: (linkId: string) => void
}) {
  if (links.length === 0) return null
  const label = materialName(material)
  return (
    <section className="mr-links">
      <h3 className="w-card-title mr-links__title">
        {links.length} {links.length === 1 ? 'linked passage' : 'linked passages'}
      </h3>
      <ul className="mr-links__list" aria-label={`Passage links for ${label}`}>
        {links.map((link, index) => (
          <li key={link.id} className="mr-link" data-passage-link-id={link.id}>
            <p className="mr-link__quote">
              <span className="w-label">In this source</span>
              <Bidi className="w-prose">“{link.material.quote}”</Bidi>
            </p>
            <p className="mr-link__quote">
              <span className="w-label">In the script</span>
              <Bidi className="w-prose">“{link.manuscript.quote}”</Bidi>
            </p>
            {/* Both endpoints detach independently, and a detached one says so rather
                than pretending it still points somewhere (ADR 0020). */}
            <p className="w-meta mr-link__state">
              {link.material.state === 'attached' ? 'Source attached' : 'Source detached'} ·{' '}
              {link.manuscript.state === 'attached' ? 'Script attached' : 'Script detached'}
            </p>
            <div className="mr-link__actions">
              <button
                type="button"
                className="ed-control"
                aria-label={`Go to the script words linked from “${link.material.quote}”, link ${index + 1}`}
                onClick={() => onJumpPassage(link)}
              >
                Go to the script
              </button>
              <button
                type="button"
                className="ed-control"
                aria-label={`Unlink “${link.material.quote}” in ${label} from the script, link ${index + 1}`}
                onClick={() => onUnlinkPassage(link.id)}
              >
                Unlink
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---- mount 1: the full view -------------------------------------------------- */

/**
 * One Material as a page: its record's fields around one reading column at the
 * manuscript's own measure. This is where a long document is pasted in, and the only
 * surface sized to read one back.
 */
export function MaterialView({
  material,
  onEdit,
  passageLinks,
  passageTarget,
  onCancelPassageTarget,
  onLinkPassage,
  onJumpPassage,
  onUnlinkPassage,
  onReadBeside,
  focusToken,
  besideOpen,
}: MaterialReaderProps & { focusToken: number; besideOpen: boolean }) {
  const titleId = `mv-${material.id}-title`
  const sourceId = `mv-${material.id}-source`
  const quotationId = `mv-${material.id}-quotation`
  const rightsId = `mv-${material.id}-rights`

  return (
    <div className="mr-view">
      <header className="mr-head">
        <div className="mr-field mr-field--title">
          <label className="w-label mr-field__label" htmlFor={titleId}>
            Title
          </label>
          <input
            id={titleId}
            className="w-page-title mr-field__input"
            value={material.title}
            dir="auto"
            placeholder="e.g. a report or interview"
            onChange={(event) => onEdit(material.id, { title: event.target.value })}
          />
        </div>
        {/* A VISIBLE way into the second pane, beside the View menu and the palette —
            the recorded comment-discoverability lesson applied before the fact. */}
        <button
          type="button"
          className="ed-control mr-head__beside"
          aria-pressed={besideOpen}
          onClick={() => onReadBeside(material.id)}
        >
          {besideOpen ? 'Stop reading beside the script' : 'Read beside the script'}
        </button>
      </header>

      <div className="mr-field">
        <label className="w-label mr-field__label" htmlFor={sourceId}>
          Source
        </label>
        <input
          id={sourceId}
          className="w-meta mr-field__input"
          value={material.source}
          dir="auto"
          placeholder="Link or citation"
          onChange={(event) => onEdit(material.id, { source: event.target.value })}
        />
      </div>

      <MaterialBody
        material={material}
        readOnly={false}
        onEdit={onEdit}
        passageTarget={passageTarget}
        onCancelPassageTarget={onCancelPassageTarget}
        onLinkPassage={onLinkPassage}
        focusToken={focusToken}
      />

      {/* What the source ACTUALLY SAID, word for word (`FR-U166`), kept apart from the
          text above: that is the writer's working document and gets rewritten, this is
          the source's own words and does not. Since ADR 0032 a quote card may show
          these words while the script paraphrases — which is the whole reason the field
          is here on the reading surface and not only in the dock. Recording what was
          said is still not checking whether it is true. */}
      <div className="mr-field">
        <label className="w-label mr-field__label" htmlFor={quotationId}>
          Direct quotation
        </label>
        <textarea
          id={quotationId}
          className="w-prose mr-field__area"
          value={material.quotation ?? ''}
          dir="auto"
          rows={3}
          placeholder="What the source said, word for word…"
          onChange={(event) => onEdit(material.id, { quotation: event.target.value })}
        />
        <p className="w-note mr-field__note">
          A quote card can be set to show these exact words while your script paraphrases.
          Nothing compares the two.
        </p>
      </div>

      {/* Free text on purpose: a licence identifier would imply the studio checks it,
          and nothing here permits or refuses anything. Rights do NOT travel onto a quote
          card or into an export (`FR-U251`, deliberately still out — ADR 0032). */}
      <div className="mr-field">
        <label className="w-label mr-field__label" htmlFor={rightsId}>
          Rights
        </label>
        <input
          id={rightsId}
          className="w-meta mr-field__input"
          value={material.rights ?? ''}
          dir="auto"
          placeholder="Licence, permission, embargo — in your words"
          onChange={(event) => onEdit(material.id, { rights: event.target.value })}
        />
        <p className="w-note mr-field__note">
          Recorded here and read by nothing. It does not travel with a quote.
        </p>
      </div>

      <PassageLinks
        material={material}
        links={passageLinks}
        onJumpPassage={onJumpPassage}
        onUnlinkPassage={onUnlinkPassage}
      />
    </div>
  )
}

/* ---- mount 2: the pane beside the manuscript --------------------------------- */

/**
 * The same surface, read-only, in the Centre's one companion slot (ADR 0031).
 *
 * READ-ONLY is the whole promise: the manuscript is the only editable canvas, so there
 * is never a question of which caret ⌘Z belongs to. Selection still works, because
 * selecting is how a link is finished.
 */
export function ReadBesidePane({
  material,
  onEdit,
  passageLinks,
  passageTarget,
  onCancelPassageTarget,
  onLinkPassage,
  onJumpPassage,
  onUnlinkPassage,
  onClose,
  onOpenFull,
  focusToken,
}: Omit<MaterialReaderProps, 'onReadBeside'> & {
  onClose: () => void
  onOpenFull: (materialId: string) => void
  focusToken: number
}) {
  return (
    <aside
      className="mr-pane"
      aria-label={`Reading beside the script: ${materialName(material)}`}
    >
      <header className="mr-pane__head">
        <h2 className="w-view-title mr-pane__title">
          <Bidi>{materialName(material)}</Bidi>
        </h2>
        <p className="w-meta mr-pane__note">Reading only — the script is where you write.</p>
        <div className="mr-pane__actions">
          <button type="button" className="ed-link" onClick={() => onOpenFull(material.id)}>
            Open in full
          </button>
          <button
            type="button"
            className="ed-control mr-pane__close"
            aria-label={`Close ${materialName(material)}`}
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </header>
      {material.source.trim() && (
        <p className="w-meta mr-pane__source">
          <Bidi>{material.source}</Bidi>
        </p>
      )}
      <MaterialBody
        material={material}
        readOnly
        onEdit={onEdit}
        passageTarget={passageTarget}
        onCancelPassageTarget={onCancelPassageTarget}
        onLinkPassage={onLinkPassage}
        focusToken={focusToken}
      />
      {(material.quotation ?? '').trim() && (
        <section className="mr-pane__quotation">
          <h3 className="w-card-title">Direct quotation</h3>
          <Bidi className="w-prose mr-pane__quotation-text">{material.quotation}</Bidi>
        </section>
      )}
      <PassageLinks
        material={material}
        links={passageLinks}
        onJumpPassage={onJumpPassage}
        onUnlinkPassage={onUnlinkPassage}
      />
    </aside>
  )
}
