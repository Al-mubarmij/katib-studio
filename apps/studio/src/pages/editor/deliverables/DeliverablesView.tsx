import { useMemo, useState } from 'react'
import {
  addPronunciationTerm,
  captionsText,
  derivedCaptions,
  documentPlayableRuntimeMinutes,
  formatSeconds,
  longestCaptionLine,
  pronunciationCsv,
  removePronunciationTerm,
  setPronunciationField,
  setShortPlanField,
  setShotRowField,
  shortDuration,
  shortRows,
  shortsCsv,
  shotListCsv,
  shotListHtml,
  shotListRows,
  paceBasis,
  spokenWpm,
  type Deliverables,
  type ExportedFile,
  type Format,
  type ScreenNote,
  type ScreenNoteQuoteState,
  type StudioDocument,
} from '@katib/core'
import { type DeliverablesProfile } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { downloadFile } from '@/shared/download'
import { ScreenNotesView } from './ScreenNotesView'
import { HandoffView } from './HandoffView'
import { ShortFrame } from './ShortFrame'
import { exportLabelsFor } from './exportLabels'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { HelpLink } from '@/shared/helpLink'

/**
 * The DELIVERABLES node and its children (ADR 0025) — what the edit needs, derived from
 * the script that is already written.
 *
 * ONE RULE ABOVE THE REST, and it decides the shape of every view below: **the studio
 * makes words, data and specs — never a visual design.** A lower third here is two
 * lines of text. A quote card is a quote, a speaker and a source. There is no image, no
 * font, no colour and no layout anywhere in this feature, and the preview frames are
 * plainly-labelled drawings that never become a file.
 *
 * Everything that can be derived IS derived, from the writing that already exists: the
 * shot list's rows are the script's sections, the caption draft is the script's own
 * prose re-chunked, the shorts list is the sections already marked. None of it is a
 * second copy to keep in step.
 *
 * Every number, column name and norm below is read from the deliverables PROFILE in the
 * packs (ADR 0002). Nothing about YouTube, Netflix or the BBC is hardcoded here.
 */

export interface DeliverablesViewProps {
  document: StudioDocument
  format: Format | null
  profile: DeliverablesProfile
  deliverables: Deliverables
  /** Which child node is showing; null for the overview. */
  activeId: string | null
  onEdit: (updater: (deliverables: Deliverables) => Deliverables, coalesceKey?: string) => void
  onEditScreenNote: (id: string, field: 'primary' | 'secondary' | 'quoteText', value: string) => void
  /** Choose which of a quote card's three texts it shows (ADR 0032). */
  onSetScreenNoteQuoteState: (id: string, from: ScreenNoteQuoteState) => void
  onRemoveScreenNote: (id: string) => void
  /** Jump to a section in the manuscript and pulse it — the tree's own locator route. */
  onLocateSection: (sectionId: string) => void
  /**
   * Start `Link source passage` over this card's own words (ADR 0020, unchanged) — the
   * way out of the "not linked to a source yet" reason the D6 chooser gives.
   */
  onLinkSourcePassage: (note: ScreenNote) => void
  /** Open a Material's reading view (ADR 0031) — the way to a missing Direct quotation. */
  onOpenMaterial: (materialId: string) => void
  /**
   * The screen note created a moment ago, so the view can reveal it and put the caret
   * in its chooser. A card IS its own composer here — the note is made from the
   * selection and this view opens on it — so the reveal is what makes the D6 control
   * findable at the moment it matters (the recorded comment-discoverability lesson).
   */
  newScreenNoteId?: string | null
  onNewScreenNoteRevealed?: () => void
  /** Open a child node by id, from the overview's own list. */
  onOpen: (id: string) => void
}

/** A download button that names the file it will produce. */
function DownloadButton({ file, label }: { file: () => ExportedFile; label: string }) {
  return (
    <button type="button" className="ed-control dl-btn" onClick={() => downloadFile(file())}>
      {label}
    </button>
  )
}

function Head({
  title,
  blurb,
  doc,
  helpTopic,
}: {
  title: string
  blurb: string
  doc: StudioDocument
  /**
   * The Help page holding the paragraphs this view used to print permanently (N6).
   * The node's own one-line `blurb` stays here — a label is not an instruction — while
   * the conventions, the citations and the reasoning are one click away instead of
   * being re-read every time the view opens.
   */
  helpTopic?: string
}) {
  return (
    <header className="dl-head">
      <h2 className="w-page-title dl-head__title">{title}</h2>
      <p className="w-meta dl-head__meta">
        For <Bidi>{doc.title || 'Untitled'}</Bidi>
        {helpTopic ? (
          <>
            {' '}
            <HelpLink topic={helpTopic} />
          </>
        ) : null}
      </p>
      <p className="w-note dl-head__blurb">{blurb}</p>
    </header>
  )
}

export function DeliverablesView(props: DeliverablesViewProps) {
  const { profile, activeId } = props
  const node = profile.nodes.find((candidate) => candidate.id === activeId)
  if (!node) return <Overview {...props} />
  switch (node.id) {
    case 'deliverable.shot-list':
      return <ShotList {...props} node={node} />
    case 'deliverable.on-screen-text':
      return <ScreenNotesView {...props} node={node} kind="lower-third" />
    case 'deliverable.quote-cards':
      return <ScreenNotesView {...props} node={node} kind="quote-card" />
    case 'deliverable.captions':
      return <Captions {...props} node={node} />
    case 'deliverable.pronunciation':
      return <Pronunciation {...props} node={node} />
    case 'deliverable.shorts':
      return <Shorts {...props} node={node} />
    case 'deliverable.handoff':
      return <HandoffView {...props} node={node} />
    default:
      return <Overview {...props} />
  }
}

/* ---- the overview ---------------------------------------------------------- */

function Overview({ document: doc, profile, onOpen }: DeliverablesViewProps) {
  return (
    <div className="dl-view">
      <Head
        title="Deliverables"
        blurb="What the edit needs, derived from the script you already wrote. Each one below is words, data or a spec — the studio never makes the picture itself."
        doc={doc}
      />
      <ul className="dl-overview">
        {profile.nodes.map((node) => (
          <li key={node.id}>
            <button type="button" className="dl-overview__row" onClick={() => onOpen(node.id)}>
              <span className="w-subject dl-overview__label">{node.label}</span>
              <span className="w-note dl-overview__blurb">{node.blurb}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

interface NodeProps extends DeliverablesViewProps {
  node: { id: string; label: string; blurb: string }
}

/* ---- the shot / B-roll list ------------------------------------------------ */

function ShotList({ document: doc, profile, deliverables, node, onEdit, onLocateSection }: NodeProps) {
  const rows = useMemo(() => shotListRows(doc, deliverables), [doc, deliverables])
  const columns = profile.shotColumns
  const labels = useMemo(() => exportLabelsFor(profile), [profile])
  const hasDelivery = profile.deliveryMarks.length > 0

  return (
    <div className="dl-view">
      <Head title={node.label} blurb={node.blurb} doc={doc} helpTopic="deliverable.shot-list" />

      <div className="dl-actions">
        <DownloadButton label="Download CSV" file={() => shotListCsv(doc, labels)} />
        <DownloadButton label="Download a readable page" file={() => shotListHtml(doc, labels)} />
      </div>

      {rows.length === 0 ? (
        <p className="w-empty dl-empty">Your script has no sections yet, so there are no rows to fill in.</p>
      ) : (
        <div className="dl-table-scroll">
          <table className="dl-table">
            <thead>
              <tr>
                <th scope="col" className="w-meta dl-table__num">{columns.ordinal}</th>
                <th scope="col" className="w-label">{columns.section}</th>
                {/* Delivery comes FIRST among the row's own columns, before what is seen
                    over it: it is how the part is performed, and a presenter or an editor
                    reads that before the B-roll. The whole column disappears when this
                    production declares no delivery vocabulary (`FR-U264`, ADR 0036 §2). */}
                {hasDelivery && <th scope="col" className="w-label">{columns.delivery}</th>}
                <th scope="col" className="w-label">{columns.visual}</th>
                <th scope="col" className="w-label">{columns.footageType}</th>
                <th scope="col" className="w-label">{columns.source}</th>
                <th scope="col" className="w-label">{columns.notes}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.sectionId}>
                  <td className="w-meta dl-table__num">{row.ordinal}</td>
                  <th scope="row" className="w-value dl-table__section">
                    {/* The section name is a LOCATOR, exactly as it is in the tree: it
                        jumps to the writing and pulses it, rather than opening a copy. */}
                    <button
                      type="button"
                      className="dl-locator"
                      onClick={() => onLocateSection(row.sectionId)}
                    >
                      <Bidi>{row.sectionTitle}</Bidi>
                    </button>
                  </th>
                  {hasDelivery && (
                    <td>
                      <select
                        className="dl-select"
                        value={row.row.delivery}
                        aria-label={`${columns.delivery} for ${row.sectionTitle}`}
                        onChange={(event) =>
                          onEdit((current) =>
                            setShotRowField(current, row.sectionId, 'delivery', event.target.value),
                          )
                        }
                      >
                        <option value="">—</option>
                        {profile.deliveryMarks.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  )}
                  <td>
                    <input
                      className="ed-input ed-input--well dl-input"
                      dir="auto"
                      value={row.row.visual}
                      aria-label={`${columns.visual} for ${row.sectionTitle}`}
                      onChange={(event) =>
                        onEdit(
                          (current) => setShotRowField(current, row.sectionId, 'visual', event.target.value),
                          `deliverables:shot:${row.sectionId}:visual`,
                        )
                      }
                    />
                  </td>
                  <td>
                    <select
                      className="dl-select"
                      value={row.row.footageType}
                      aria-label={`${columns.footageType} for ${row.sectionTitle}`}
                      onChange={(event) =>
                        onEdit((current) =>
                          setShotRowField(current, row.sectionId, 'footageType', event.target.value),
                        )
                      }
                    >
                      <option value="">—</option>
                      {profile.footageTypes.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      className="ed-input ed-input--well dl-input"
                      dir="auto"
                      value={row.row.source}
                      aria-label={`${columns.source} for ${row.sectionTitle}`}
                      onChange={(event) =>
                        onEdit(
                          (current) => setShotRowField(current, row.sectionId, 'source', event.target.value),
                          `deliverables:shot:${row.sectionId}:source`,
                        )
                      }
                    />
                  </td>
                  <td>
                    <input
                      className="ed-input ed-input--well dl-input"
                      dir="auto"
                      value={row.row.notes}
                      aria-label={`${columns.notes} for ${row.sectionTitle}`}
                      onChange={(event) =>
                        onEdit(
                          (current) => setShotRowField(current, row.sectionId, 'notes', event.target.value),
                          `deliverables:shot:${row.sectionId}:notes`,
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

/* ---- captions --------------------------------------------------------------- */

function Captions({ document: doc, format, profile, node }: NodeProps) {
  const { pace } = usePreferences()
  const norms = profile.captions
  const cues = useMemo(
    () =>
      derivedCaptions(doc, {
        charactersPerLine: norms.charactersPerLine.value,
        linesPerCaption: norms.linesPerCaption.value,
      }),
    [doc, norms.charactersPerLine.value, norms.linesPerCaption.value],
  )
  const labels = useMemo(() => exportLabelsFor(profile), [profile])
  // `spokenWpm` (ADR 0042 §3), not the bare Format clock — this document's own runtime
  // target, when it has one, is nearer the work than the writer's studio-wide pace.
  const speakingWpm = spokenWpm(doc, format, pace)
  const speaking = formatSeconds(documentPlayableRuntimeMinutes(doc, speakingWpm, format) * 60)
  // The honest clock (ADR 0042 §1): the SAME sentence every other pace-bearing surface
  // states. `basis.wpm` always equals `speakingWpm` above.
  const basis = paceBasis(doc, format, pace)

  return (
    <div className="dl-view">
      <header className="dl-head">
        {/* The header IS the honesty. Whoever opens this must read "Untimed draft"
            before they read a single caption line (ADR 0004). */}
        <h2 className="w-page-title dl-head__title">
          {node.label} <span className="w-stamp dl-head__stamp">Untimed draft</span>
        </h2>
        <p className="w-meta dl-head__meta">
          For <Bidi>{doc.title || 'Untitled'}</Bidi> · {cues.length}{' '}
          {cues.length === 1 ? 'caption' : 'captions'} · longest line{' '}
          {longestCaptionLine(cues)} characters <HelpLink topic="deliverable.captions" />
        </p>
        <p className="w-note dl-head__blurb">{node.blurb}</p>
      </header>

      {/* The one sentence that must never move: whoever opens this has to read WHY
          there are no timecodes before they read a caption line (ADR 0004, ADR 0025).
          What the file is for, and the broadcasters' warning about automatic line
          breaking, are explanation — they are in Help now (N6). */}
      <p className="w-note w-note--loud dl-warn">{norms.untimedNote}</p>

      <div className="dl-actions">
        <DownloadButton label="Download the untimed draft" file={() => captionsText(doc, labels)} />
      </div>

      <dl className="dl-facts">
        <div>
          <dt className="w-label">Characters a line</dt>
          <dd className="w-value">
            {norms.charactersPerLine.value} <span className="w-note dl-facts__src">{norms.charactersPerLine.source}</span>
          </dd>
        </div>
        <div>
          <dt className="w-label">Lines a caption</dt>
          <dd className="w-value">
            {norms.linesPerCaption.value} <span className="w-note dl-facts__src">{norms.linesPerCaption.source}</span>
          </dd>
        </div>
        <div>
          <dt className="w-label">Reading speed</dt>
          <dd className="w-value">
            {norms.charactersPerSecond.value} characters a second ·{' '}
            {norms.wordsPerMinute.low}–{norms.wordsPerMinute.high} words a minute{' '}
            <span className="w-note dl-facts__src">{norms.charactersPerSecond.source}</span>
          </dd>
        </div>
        <div>
          <dt className="w-label">Speaking clock</dt>
          <dd className="w-value">
            {speaking}{' '}
            <span className="w-note dl-facts__src">
              Counted from your words, not from audio, {basis.sentence}
            </span>
          </dd>
        </div>
      </dl>

      {cues.length === 0 ? (
        <p className="w-empty dl-empty">There is no prose in the script yet, so there is nothing to caption.</p>
      ) : (
        <ol className="dl-cues">
          {cues.map((cue) => (
            <li className="dl-cue" key={cue.index}>
              <span className="w-meta dl-cue__num">{cue.index}</span>
              {/* Each LINE resolves its own direction: WebVTT does the same, and it is
                  what stops an Arabic caption dragging a Latin line around with it. */}
              <p className="w-prose dl-cue__lines">
                {cue.lines.map((line, index) => (
                  <span className="dl-cue__line" key={index}>
                    {line}
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

/* ---- pronunciation ---------------------------------------------------------- */

function Pronunciation({ document: doc, deliverables, node, onEdit }: NodeProps) {
  const terms = deliverables.terms ?? []
  return (
    <div className="dl-view">
      <Head title={node.label} blurb={node.blurb} doc={doc} helpTopic="deliverable.pronunciation" />

      <div className="dl-actions">
        <button
          type="button"
          className="ed-control dl-btn"
          onClick={() => onEdit((current) => addPronunciationTerm(current, crypto.randomUUID()))}
        >
          Add a term
        </button>
        <DownloadButton label="Download CSV" file={() => pronunciationCsv(doc)} />
      </div>

      {terms.length === 0 ? (
        <p className="w-empty dl-empty">No terms yet. Add the names this script would be read wrong without.</p>
      ) : (
        <ul className="dl-terms">
          {terms.map((term) => (
            <li className="dl-term" key={term.id}>
              <input
                className="ed-input ed-input--well dl-input"
                dir="auto"
                value={term.term}
                placeholder="Term"
                aria-label="Term"
                onChange={(event) =>
                  onEdit(
                    (current) => setPronunciationField(current, term.id, 'term', event.target.value),
                    `deliverables:term:${term.id}:term`,
                  )
                }
              />
              <input
                className="ed-input ed-input--well dl-input"
                dir="auto"
                value={term.respelling}
                placeholder="Say it like"
                aria-label="Say it like"
                onChange={(event) =>
                  onEdit(
                    (current) => setPronunciationField(current, term.id, 'respelling', event.target.value),
                    `deliverables:term:${term.id}:respelling`,
                  )
                }
              />
              <input
                className="ed-input ed-input--well dl-input"
                dir="auto"
                value={term.ipa ?? ''}
                placeholder="IPA (optional)"
                aria-label="IPA"
                onChange={(event) =>
                  onEdit(
                    (current) => setPronunciationField(current, term.id, 'ipa', event.target.value),
                    `deliverables:term:${term.id}:ipa`,
                  )
                }
              />
              <button
                type="button"
                className="ed-control dl-btn dl-btn--quiet"
                aria-label={`Remove ${term.term || 'this term'}`}
                onClick={() => onEdit((current) => removePronunciationTerm(current, term.id))}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ---- shorts ------------------------------------------------------------------ */

/** The four plain fields a marked short carries, in the order the export lists them. */
const SHORT_FIELDS: readonly { field: 'title' | 'hook' | 'coverLine' | 'caption'; label: string; help: string }[] = [
  {
    field: 'title',
    label: 'Title',
    help: 'This short’s own title — not the video’s, and not the caption.',
  },
  { field: 'hook', label: 'Hook', help: 'How it opens — its first seconds.' },
  {
    field: 'coverLine',
    label: 'Cover line',
    help: 'Which moment is the cover, in words. The studio holds the decision, never the picture.',
  },
  {
    field: 'caption',
    label: 'Caption',
    help: 'The line it is posted with. Hashtags go in here, as they do on every platform.',
  },
]

function Shorts({
  document: doc,
  format,
  profile,
  deliverables,
  node,
  onEdit,
  onLocateSection,
}: NodeProps) {
  const { pace, requestPaceFocus } = usePreferences()
  const rows = useMemo(() => shortRows(doc, deliverables), [doc, deliverables])
  const labels = useMemo(() => exportLabelsFor(profile), [profile])
  // Which short the frame is drawing. The row the writer last touched, falling back to
  // the first — the same "one selected thing, previewed beside its fields" shape
  // Packaging uses, rather than a frame per row shouting at once.
  const [previewId, setPreviewId] = useState<string | null>(null)
  const current = rows.find((row) => row.sectionId === previewId) ?? rows[0]
  // The honest clock (ADR 0042 §1/§3): the SAME sentence the CSV/HTML export states,
  // shown here too — a writer choosing whether to download should not have to open the
  // file to learn what pace it counted at.
  const basis = paceBasis(doc, format, pace)

  return (
    <div className="dl-view">
      <Head title={node.label} blurb={node.blurb} doc={doc} helpTopic="shorts" />

      <div className="dl-actions">
        <DownloadButton label="Download CSV" file={() => shortsCsv(doc, labels, format, pace)} />
      </div>
      <p className="w-note dl-facts__src">
        Each duration is counted {basis.sentence}
        {basis.caution ? (
          <>
            {' '}
            <button type="button" className="ed-link" onClick={requestPaceFocus}>
              Set your own pace
            </button>
          </>
        ) : null}
      </p>

      {rows.length === 0 ? (
        <p className="w-empty dl-empty">
          Nothing marked yet. Mark a section as a Short in the manuscript and it will show here.
        </p>
      ) : (
        <div className="dl-shorts-layout">
          <ul className="dl-shorts">
            {rows.map((row) => (
              // A preview follower, not a command: focusing anything inside the row
              // previews it, which is what onFocusCapture does, so the keyboard route
              // is Tab itself. The click handler only saves a mouse user the trip.
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
              <li
                className="dl-short"
                key={row.sectionId}
                aria-current={row.sectionId === current?.sectionId ? 'true' : undefined}
                onFocusCapture={() => setPreviewId(row.sectionId)}
                onClick={() => setPreviewId(row.sectionId)}
              >
                <div className="dl-short__head">
                  <h3 className="w-subject dl-short__title">
                    <button
                      type="button"
                      className="dl-locator"
                      onClick={() => onLocateSection(row.sectionId)}
                    >
                      <Bidi>{row.sectionTitle}</Bidi>
                    </button>
                  </h3>
                  {/* The script read at this format's speaking pace, for THIS section
                      alone — the same clock the status bar and the chapters read, never
                      a measurement of a recording that does not exist (ADR 0030). */}
                  <span className="w-stamp dl-short__clock">
                    {shortDuration(doc, row.sectionId, format, pace)}
                  </span>
                </div>
                <p className="w-prose dl-short__text" dir="auto">
                  {row.text || 'Nothing written in this section yet.'}
                </p>
                {SHORT_FIELDS.map((entry) => (
                  <label className="dl-labelled" key={entry.field}>
                    <span className="w-label">{entry.label}</span>
                    <input
                      className="ed-input ed-input--well dl-input"
                      dir="auto"
                      value={row.plan[entry.field]}
                      title={entry.help}
                      onChange={(event) =>
                        onEdit(
                          (current) =>
                            setShortPlanField(current, row.sectionId, entry.field, event.target.value),
                          `deliverables:short:${row.sectionId}:${entry.field}`,
                        )
                      }
                    />
                  </label>
                ))}
              </li>
            ))}
          </ul>

          {current && (
            <aside className="dl-preview" aria-labelledby="dl-sframe-label">
              <h3 className="w-view-title dl-preview__title" id="dl-sframe-label">
                Preview
              </h3>
              {/* ADR 0024's rule, applied again: the frame SAYS it is a drawing. That
                  stays; why real surfaces cannot be drawn faithfully is in Help (N6). */}
              <p className="w-note dl-preview__note">
                A drawing, not the real thing — and never a file.
              </p>
              <p className="w-meta dl-preview__for">
                <Bidi>{current.sectionTitle}</Bidi>
              </p>
              <ShortFrame
                frame={profile.shortFrame}
                title={current.plan.title}
                coverLine={current.plan.coverLine}
                caption={current.plan.caption}
                duration={shortDuration(doc, current.sectionId, format, pace)}
              />

            </aside>
          )}
        </div>
      )}
    </div>
  )
}

