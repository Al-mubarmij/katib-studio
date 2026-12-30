/**
 * The deliverable views — what the edit needs, one node at a time (ADR 0025, ADR 0037).
 *
 * Precedent: the note about ONE language's own version (the transcreation note, ADR 0203)
 * is the target-scoped segment comment Trados and memoQ both ship — "a reviewer note on
 * the French translation only … an additional, optional layer on top of the same
 * segment-level note, not a replacement for it"
 * (research/translator-notes-and-non-translatables.md, "Found along the way"). It is drawn
 * as the SAME revealed textarea the translator's note beside it already uses, and sits
 * directly under it, so the pair reads as what it is: one note about the source, one about
 * this language.
 * Precedent: the shot list is the trade's numbered, scene-grouped table
 * (research/shot-lists-av-scripts-and-paper-edits.md — StudioBinder, Boords, the
 * film-school templates; one row per writer-marked passage per its 2026-08-20 pass).
 * Precedent: the translations editor is the segment-pair grid every CAT/subtitle tool
 * shares (research/transcripts-captions-and-translation.md, "Translation editing UI" —
 * Crowdin, Lokalise, Trados, the YouTube subtitle editor; source beside target, one
 * language at a time, paired per paragraph). Its untranslated-sections readout (LANG-009)
 * is the same file's "Translation coverage / progress views" pass (Weblate/Crowdin: a
 * plain count + a per-unit present/absent list, never a score), drawn in the source-
 * lineage Source column's own "presence, not a verdict" form (ADR 0004, ADR 0250). Its source-
 * change staleness flag (LEX-035) is the same file's "Source-change staleness" pass —
 * gettext PO's `fuzzy` flag, Weblate's "Needs editing", Poedit's "Needs Work" — drawn in
 * the shot list's own detached-warning span (`.w-note--loud.dl-warn`, just below) with a
 * plain "Mark reviewed" button; never the jargon, never a colour or dot. Its marks-survive
 * reading (LEX-038) is the same file's "Marks survive translation" pass — XLIFF 2.0's
 * inline elements, whose target reuses the source's own ids ("a mark is an identity that
 * survives translation") — drawn as the shot list's own `.dl-locator` holding a `.w-stamp`
 * count on the source cell, PERSISTENT and CLICKABLE, never a hover icon
 * (research/annotated-text-interaction.md refutes hover for this exact surface). Its
 * translator's note (LEX-036) is XLIFF 2.0's `<note>` element and gettext PO's `#.`
 * comment — both attached to the SOURCE segment, never one target language
 * (research/translator-notes-and-non-translatables.md) — reusing the SAME textarea the
 * translations already use, revealed by an "Add a note" button in Pronunciation's own
 * "Add a term" shape (`.ed-control.dl-btn`), shown at the section group row. Its
 * do-not-translate "keep verbatim" list (LEX-037) is Weblate's read-only segment — source
 * shown, kept as-is, never an editable box
 * (research/translator-notes-and-non-translatables.md).
 * Precedent: "Add a language" is a curated BCP 47 picker (YouTube Studio, Amara), a native
 * `<select>` above a LIST of the added languages — one removable row each, its own name
 * selecting that language for the grid, never a hidden one-at-a-time switcher
 * (research/register-and-language-variety.md, "Managing the languages already added",
 * LANG-011). An Arabic row adds a register `<select>` (the Captions switcher's form) and a
 * numeral-family `<select>` with a live preview, mapping digits by CLDR's numbering systems
 * (research/rtl-and-localization.md, "Numeral display / CLDR numbering systems", LEX-015). Precedent: the
 * Pronunciation row's fields are the trade's own term+respelling(+IPA) entry
 * (research/pronunciation-guides.md — BBC Pronunciation Unit, AP; §A1/§C3 also ground ADR
 * 0073's stress-hint placeholder and Variant field), extended with a transliteration field
 * confirmed a distinct, standard written-form record by ALA-LC, MARC 21 field 880 and
 * BGN/PCGN (research/transliteration-and-romanization.md) — plain `<input>`s, no new control. Captions/shorts precedents
 * are per-surface work the feedback pass has not reached yet — see
 * app/precedents.test.ts for the standing rule this line answers to.
 * Precedent: the teaser post (ADR 0144) is the YouTube community post as the platform
 * really ships it (research/episode-teaser-and-announcement-assets.md §1a, §3) — an
 * image plus free caption text and nothing else, so the page asks for a picture SLOT in
 * words and for the caption, draws no title and no clock, and reads the premiere moment
 * back from Packaging rather than keeping a second copy of it. The frame's aspect is
 * **1:1**, the same entry's "Second pass, 2026-08-28" §2 — YouTube's own Community-post
 * Help page: "We suggest 1:1 ratio because that's how images are shown in the feed."
 * (Corrects the 16:9 premiere-thumbnail figure the frame first shipped with — that spec
 * belongs to the Premiere page, the mechanism this ADR deliberately does not model.)
 * Precedent: the shared `Head` is title plus one contextual device, never a generated
 * context sentence or a standing explanation (research/view-headers-and-standing-explainers.md
 * — VS Code's panel guidance, Notion's conditional breadcrumb, Premiere's header bar; no
 * tool checked in that 2026-08-21 pass prints a "For {document}" sentence or a permanent
 * explanatory paragraph under a title). The "How this works" link is the ADR 0034 door
 * and is the header's one remaining device.
 */
import { Fragment, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { splitBody } from '../canvas/sync'
import { translationRows, withTranslationRow } from './translationRows'
import { type AnchoredRecordRef } from '../canvas/chrome'
// The shot list's Start/End columns (ADR 0089) read these two pure, React-free
import {
  addPronunciationTerm,
  captionsFromSections,
  captionsText,
  derivedCaptions,
  documentPlayableRuntimeMinutes,
  doNotTranslateByParagraph,
  doNotTranslateForSection,
  formatFrontTime,
  formatSeconds,
  inItsVariety,
  inShownNumerals,
  outgoingOf,
  shownFile,
  isArabicCode,
  longestCaptionLine,
  passageLinksForSection,
  pronunciationCsv,
  quotesToPutIn,
  rangeCommentsForSection,
  screenNotesForSection,
  shotRowsForSection,
  sourceMarksByParagraph,
  spanEndSeconds,
  toNumerals,
  translationCaptionsText,
  translationCaptionBodies,
  translationStaleness,
  translationsOf,
  withRowsNamed,
  translatorNoteFor,
  translationNoteFor,
  translatorNotesOf,
  type NumeralSystem,
  type Project,
  removePronunciationTerm,
  setPronunciationField,
  setShortPlanField,
  shortDuration,
  handoffSpans,
  shortRows,
  shortsCsv,
  shotListCsv,
  shotListHtml,
  shotListRows,
  paceBasis,
  premiereTimeText,
  setTeaserField,
  spokenWpm,
  teaserPlanOf,
  type Deliverables,
  type DoNotTranslatePhrase,
  type ExportedFile,
  type Format,
  type ScreenNote,
  type ShotRowField,
  type SourceMarkRef,
  type LexiconEntry,
  type Packaging,
  type StudioDocument,
  type Translation,
  type Section,
  isolateAuto,
} from '@katib/core'
import { roomOf, roomSentence } from '@katib/core/room'
import {
  formatFor,
  NO_CAPTION_NORMS,
  NO_SHOT_COLUMNS,
  captionRulesOf,
  deliverableListNodes,
  deliverablesVocabOverlayFor,
  type DeliverableNodeSpec,
  type DeliverablesProfile,
  type PackagingProfile,
} from '@katib/packs'
import { autoDir, Bidi, fieldDir, passageLang, sideOf, translationDir, Words } from '@katib/ui'
import { downloadFile } from '@/shared/download'
import { ScreenNotesView } from './ScreenNotesView'
import { HandoffView } from './HandoffView'
import { ShortFrame, TeaserFrame } from './ShortFrame'
import { deliveredIn, translationCodeIn } from './exportLabels'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { HelpLink } from '@/shared/helpLink'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { useFetched } from '../useFetched'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { WriteBackHint } from '@/shared/WriteBackHint'

/** The dubbing script's table (ADR 0257 VD-14), fetched when it is opened. */
const DubbingScriptView = lazy(() => import('./DubbingScriptView').then((m) => ({ default: m.DubbingScriptView })))

/**
 * The phone's screens (ADR 0247 P3A; the phone design's Part 7): fetched only under 600,
 * where they are drawn (ADR 0129's budget); the desk never loads them.
 */
const PhoneDeliverables = lazy(() => import('./PhoneDeliverables').then((m) => ({ default: m.PhoneDeliverables })))

/**
 * What the editor page hands the phone's screens (ADR 0247 P3A): where the list's Back
 * goes, how a deliverable's screen closes, and the way to Packaging, the one home of the
 * premiere moment (ADR 0144). Absent on the desk, and the desk's views draw.
 */
export interface PhoneDeliverablesSeam {
  /** Back from the Deliverables list, and from the Shorts list: the project's own screen. */
  back: TopBarBack
  /** Closes the open deliverable's screen: the Deliverables list shows. */
  onClose: () => void
  /** Where a deliverable's Back goes when a name's record opened it (ADR 0257 VD-2), not the list. */
  from?: TopBarBack
  /** Opens Packaging. */
  openPackaging: () => void
}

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
  /**
   * The nodes THIS document actually has — the profile's list filtered by what each
   * node `requires` against this document's Format (`deliverableNodesFor`, ADR 0169).
   * The profile still carries every node the project TYPE declares, because the shot
   * columns, caption norms, languages and frames below are read from it whole; what a
   * Format decides is which nodes are OFFERED, and that answer has one home so the
   * overview here and the Navigator's tree can never disagree about it.
   */
  nodes: readonly DeliverableNodeSpec[]
  deliverables: Deliverables
  /**
   * What this kind of project calls its main document in a sentence — "script" in a
   * video job, "message" in a campaign (`documentWordFor`, pack data). Every line
   * on these pages that names the document reads it, so the translations grid a
   * copywriter opens stops saying the video's word (the surface audit of 2026-09-25).
   */
  documentWord: string
  /**
   * The document's packaging and its destination profile — READ-ONLY here (ADR 0144),
   * and only so the teaser page can say WHEN the video premieres. That moment is a
   * structured fact about the video, so Packaging owns it and Packaging's own view is
   * the only place it can be set; one fact, one home (ADR 0013). The mirror image of
   * `PackagingView`'s own read-only `deliverables` prop.
   *
   * Null when the project type declares no destination — the teaser then simply says
   * nothing about a premiere, rather than inventing one.
   */
  packaging: Packaging | null
  packagingProfile: PackagingProfile | null
  /**
   * The PROJECT's own names and terms (ADR 0186) — read-only here, exactly as `packaging`
   * above is: the record belongs to the project and its own view is the one place it can
   * be edited (ADR 0013). The Hand off page is the one reader, because the list exists to
   * reach whoever receives the script.
   */
  ownWords: readonly LexiconEntry[]
  /** Which child node is showing; null for the overview. */
  activeId: string | null
  /**
   * The project's language (ADR 0243 §2): the shot list's column heads take the pack's
   * words in it, the ones its files already carry. Absent, Automatic or both: English.
   */
  language?: string | null
  /** Which Arabic the script is in, which its files say (ADR 0257 VD-18). */
  scriptVariety?: string
  /** The open project: how its digits go out is on its record (ADR 0257 VD-19). */
  project?: Pick<Project, 'metadata'> | null
  onEdit: (updater: (deliverables: Deliverables) => Deliverables, coalesceKey?: string) => void
  onEditScreenNote: (id: string, field: 'primary' | 'secondary' | 'quoteText', value: string) => void
  /** Set (or clear, with null) a screen note's authored hold in seconds (ADR 0078). */
  onSetScreenNoteHold: (id: string, holdSeconds: number | null) => void
  /** Copy the linked source Material's exact words into a quote card (de-personalization #5). */
  onPullSourceQuote: (id: string) => void
  onRemoveScreenNote: (id: string) => void
  /** Patch one shot row's hand-typed fields, by its own id (ADR 0025 addendum) —
   *  `delivery` among them (`FR-U264`, on the row per ADR 0058). */
  onEditShotRow: (id: string, field: ShotRowField, value: string) => void
  onRemoveShotRow: (id: string) => void
  /** The shot row just created, so the list can reveal it and focus its first field. */
  newShotRowId?: string | null
  onNewShotRowRevealed?: () => void
  /** Jump to a section in the manuscript and pulse it — the tree's own locator route. */
  onLocateSection: (sectionId: string) => void
  /**
   * Start `Link source passage` over this card's anchor (ADR 0020, unchanged) — the way
   * to a source before the "pull the source's words" copy can offer anything.
   */
  onLinkSourcePassage: (note: ScreenNote) => void
  /** Open a Material's reading view (ADR 0031) — the way to a source when the
   *  quote-card pull has nothing to offer. */
  onOpenMaterial: (materialId: string) => void
  /**
   * The screen note created a moment ago, so the view can reveal it and put the caret in
   * its first field. A card IS its own composer here — the note is made from the
   * selection and this view opens on it — so the reveal is what makes the card's fields
   * findable at the moment it matters (the recorded comment-discoverability lesson).
   */
  newScreenNoteId?: string | null
  onNewScreenNoteRevealed?: () => void
  /** The script's per-section translations (de-personalization #6). Since LANG-011 the
   *  language is CHOSEN from the pack list — `onAddTranslation` takes the picked BCP 47
   *  code and its display name, and returns the new language's id so the view can reveal it. */
  onAddTranslation: (code: string, language: string) => string
  onRemoveTranslation: (id: string) => void
  onSetTranslationLanguage: (id: string, language: string) => void
  /** Tag an Arabic translation's register/variety subtag, or numeral display family
   *  (LANG-011, LEX-015). Shown only for an Arabic language; residue-free in core. */
  onSetTranslationRegister: (id: string, register: string) => void
  onSetTranslationNumerals: (id: string, numerals: string) => void
  /** `sourceBody` is the section's current source text, captured as this section's
   *  staleness fingerprint (LEX-035) — the writer just translated against it. */
  onSetTranslationSection: (id: string, sectionId: string, text: string, sourceBody: string) => void
  /** "Mark reviewed" (LEX-035): re-capture a section's fingerprint without touching its
   *  translated text — the human confirmation that clears "Source changed — re-check". */
  onMarkTranslationReviewed: (id: string, sectionId: string, sourceBody: string) => void
  /** A note for the translator, one per section (LEX-036) — document-owned, so it shows
   *  beside the pair for every language, not only the selected one. A blank note clears
   *  it (residue-free). */
  onSetTranslationNote: (translationId: string, sectionId: string, text: string) => void
  onSetTranslatorNote: (sectionId: string, text: string) => void
  /** Remove one do-not-translate mark (LEX-037, ADR 0072) — the grid is the mark's one
   *  home, so it is where a "keep verbatim" phrase is un-kept. */
  onRemoveDoNotTranslate: (id: string) => void
  /**
   * A click on a source paragraph's marks handle (LEX-038) — the SAME route a click on
   * an annotated canvas range already takes (`EditorPage`'s `onOpenAnchoredRecords`,
   * ADR 0054): one record opens its own home directly, several raise the pointer
   * chooser. No new navigation; this view only ever hands it records it already read.
   */
  onOpenAnchoredRecords: (records: readonly AnchoredRecordRef[], at: { x: number; y: number }) => void
  /** Open a child node by id, from the overview's own list. */
  onOpen: (id: string) => void
  /** Under 600, the phone's screens (ADR 0247 P3A); absent on the desk. */
  phone?: PhoneDeliverablesSeam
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
  helpTopic,
}: {
  title: string
  /**
   * The Help page holding the paragraphs this header used to print permanently (N6;
   * re-grounded 2026-08-21, research/view-headers-and-standing-explainers.md). A Head is
   * title plus this one quiet link — no generated "For {document}" sentence (context is
   * already ambient: the project bar and the tree name where you are) and no standing
   * blurb paragraph (no surveyed tool prints one; the explanation lives one click away).
   */
  helpTopic?: string
}) {
  return (
    <header className="dl-head">
      <h1 className="w-page-title dl-head__title">{title}</h1>
      {helpTopic ? (
        <p className="w-meta dl-head__meta">
          <HelpLink topic={helpTopic} />
        </p>
      ) : null}
    </header>
  )
}

export function DeliverablesView(props: DeliverablesViewProps) {
  const { nodes, activeId, phone } = props
  const node = nodes.find((candidate) => candidate.id === activeId)
  // Under 600 the phone's screens draw (ADR 0247 P3A).
  const compact = useCompactShell()
  if (compact && phone) {
    return (
      <Suspense fallback={null}>
        <PhoneDeliverables {...props} phone={phone} />
      </Suspense>
    )
  }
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
    case 'deliverable.translations':
      return <Translations {...props} node={node} />
    case 'deliverable.dubbing-script':
      return (
        <Suspense fallback={null}>
          <DubbingScriptView {...props} node={node} />
        </Suspense>
      )
    case 'deliverable.pronunciation':
      return <Pronunciation {...props} node={node} />
    case 'deliverable.shorts':
      return <Shorts {...props} node={node} />
    case 'deliverable.teaser':
      return <Teaser {...props} node={node} />
    case 'deliverable.handoff':
      return <HandoffView {...props} node={node} />
    default:
      return <Overview {...props} />
  }
}

/* ---- the overview ---------------------------------------------------------- */

function Overview({ nodes, onOpen }: DeliverablesViewProps) {
  return (
    <div className="dl-view">
      <Head title="Deliverables" helpTopic="deliverables" />
      <ul className="dl-overview">
        {/* The Shorts list's row stands with the document's own rows in the tree, not here
            (ADR 0247; `deliverableListNodes`). */}
        {deliverableListNodes(nodes).map((node) => (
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

/* ---- the shot list, as anchored passages ----------------------------------- */

const loadSpeakers = () => import('./SpeakerField')

function ShotList({
  document: doc,
  project,
  format,
  profile,
  deliverables,
  node,
  documentWord,
  onEditShotRow,
  onRemoveShotRow,
  onLocateSection,
  newShotRowId,
  onNewShotRowRevealed,
  language,
  ownWords,
  onEdit,
}: NodeProps) {
  const edits = useWrites()
  const rows = useMemo(() => shotListRows(doc, deliverables), [doc, deliverables])
  // A profile declares these only if it is shot (ADR 0213), and the shot-list node is
  // offered only by a profile that does — `profileDataGaps` fails the build otherwise.
  // In a project set to a language the pack has words for, the heads are those words,
  // the same ones the shot list's files carry (ADR 0243 §2).
  const columns =
    deliverablesVocabOverlayFor(profile.id, language)?.shotColumns ?? profile.shotColumns ?? NO_SHOT_COLUMNS
  const own = useMemo(() => deliveredIn(profile, { document: doc, language, project }), [profile, doc, language, project])
  const deliveryMarks = profile.deliveryMarks ?? []
  const hasDelivery = deliveryMarks.length > 0
  // Who speaks each row (ADR 0257 VD-13), where the profile has a word for it.
  const speakers = useFetched(columns.speaker !== undefined && rows.length > 0, loadSpeakers)
  const offers = useMemo(() => speakers?.speakerOffers(doc, ownWords) ?? [], [speakers, doc, ownWords])
  // Each row's estimated Start/End (ADR 0089) is the same DERIVED coverage span the
  // Preview lens already computes (`shotCoverage`, ADR 0078) — never a second formula.
  // `spokenWpm` is the studio's own pace ladder (ADR 0042 §1: this script's own runtime
  // target beats the writer's studio-wide pace beats the Format's clock), the exact
  // resolution `Captions`/`Shorts` below already use.
  const { pace } = usePreferences()
  // The DOWNLOADED files read `handoffSpans` — the same one deriver the hand-off packet
  // now reads (ADR 0172), so this button and the packet cannot disagree about a shot's
  // Start and End. The table drawn below reads `.shots` out of it rather than deriving a
  // second map, which is what it used to do.
  const spans = useMemo(
    () => handoffSpans(doc, format, pace, profile.defaultGraphicHoldSeconds),
    [doc, format, pace, profile.defaultGraphicHoldSeconds],
  )
  const coverageById = spans.shots
  // The columns a passage row fills: # · Passage · Start · End · Speaker · Delivery · Visual ·
  // Footage type · Source · Notes · (remove). Delivery is per-ROW (`FR-U264`, ADR 0058 —
  // the AV audio-column shape), sitting right after the passage as it does in the CSV, and the
  // whole column disappears when the production declares no delivery vocabulary. Speaker is before
  // it, as a script has the name over how the line is said.
  /** The side a column stands on, its head with it. */
  const side = (of: (entry: (typeof rows)[number]) => string) => sideOf(rows.map(of))
  const rowColumns = 9 + Number(hasDelivery) + Number(columns.speaker !== undefined)

  // One group per SECTION THAT HAS ROWS, in script order — the standard grouped-by-scene
  // shot list, populated on demand: no surveyed tool draws an empty scene group
  // (research/shot-lists-av-scripts-and-paper-edits.md, "UI and presentation"), and with
  // delivery on the row (ADR 0058) an empty group has nothing left to carry. Orphan rows
  // (a section since removed) trail at the end, kept so nothing the writer typed vanishes.
  const groups = useMemo(() => {
    const byId = new Map<string, typeof rows>()
    for (const entry of rows) {
      const list = byId.get(entry.sectionId)
      if (list) list.push(entry)
      else byId.set(entry.sectionId, [entry])
    }
    const known = new Set(doc.sections.map((section) => section.id))
    const out: { sectionId: string; sectionTitle: string; orphan: boolean; entries: typeof rows }[] = []
    for (const section of doc.sections) {
      const entries = byId.get(section.id)
      if (!entries) continue
      out.push({
        sectionId: section.id,
        sectionTitle: section.title || 'Untitled section',
        orphan: false,
        entries,
      })
    }
    for (const entry of rows) {
      if (known.has(entry.sectionId)) continue
      const existing = out.find((group) => group.orphan && group.sectionId === entry.sectionId)
      if (existing) existing.entries.push(entry)
      else out.push({ sectionId: entry.sectionId, sectionTitle: entry.sectionTitle, orphan: true, entries: [entry] })
    }
    return out
  }, [rows, doc.sections])

  // Reveal a freshly-marked row and put the caret in its first field — ADR 0028's rule for
  // a new section, applied to a shot row; a state-flag-plus-effect, never a timer.
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!newShotRowId) return
    const field = listRef.current?.querySelector<HTMLElement>(
      `[data-shot-row-id="${newShotRowId}"] :is(input:not([role]), select)`,
    )
    field?.scrollIntoView({ block: 'center' })
    field?.focus()
    onNewShotRowRevealed?.()
  }, [newShotRowId, onNewShotRowRevealed])

  return (
    <div className="dl-view">
      <Head title={node.label} helpTopic="deliverable.shot-list" />

      <div className="dl-actions">
        <DownloadButton label="Download CSV" file={() => shownFile(doc, outgoingOf(project).numerals, (shown) => shotListCsv(shown, own.labels, spans, own.language, own.chrome))} />
        <DownloadButton label="Download a readable page" file={() => shownFile(doc, outgoingOf(project).numerals, (shown) => shotListHtml(shown, own.labels, spans, own.language, own.chrome))} />
      </div>

      {/* The how-to note that used to sit here duplicated the shot-list blurb's own
          second sentence (2026-08-21 census) and named "the selection bar" — a route
          ADR 0055 removed. Corrected and moved to the "deliverable.shot-list" Help page
          rather than left stale and duplicated (research/view-headers-and-standing-explainers.md). */}

      {groups.length === 0 ? (
        <p className="w-empty dl-empty">
          {doc.sections.length === 0
            ? `Your ${documentWord} has no sections yet.`
            : `Nothing marked yet. Select the words in the ${documentWord} a shot goes over, then add it — from the Insert menu or the toolbar.`}
        </p>
      ) : (
        <div className="dl-table-scroll" ref={listRef}>
          <table className="dl-table dl-shot-table">
            <thead>
              <tr>
                <th scope="col" className="w-meta dl-table__num">{columns.ordinal}</th>
                <th scope="col" className="w-label" dir={side(({ passage }) => passage)} lang={passageLang(columns.passage)}>{columns.passage}</th>
                <th scope="col" className="w-label dl-table__time" lang={passageLang(columns.start)}>{columns.start}</th>
                <th scope="col" className="w-label dl-table__time" lang={passageLang(columns.end)}>{columns.end}</th>
                {columns.speaker !== undefined && (
                  <th scope="col" className="w-label" lang={passageLang(columns.speaker)}>{columns.speaker}</th>
                )}
                {hasDelivery && (
                  <th scope="col" className="w-label" lang={passageLang(columns.delivery)}>{columns.delivery}</th>
                )}
                <th scope="col" className="w-label" dir={side(({ row }) => row.visual)} lang={passageLang(columns.visual)}>{columns.visual}</th>
                <th scope="col" className="w-label" lang={passageLang(columns.footageType)}>{columns.footageType}</th>
                <th scope="col" className="w-label" dir={side(({ row }) => row.source)} lang={passageLang(columns.source)}>{columns.source}</th>
                <th scope="col" className="w-label" dir={side(({ row }) => row.notes)} lang={passageLang(columns.notes)}>{columns.notes}</th>
                <th scope="col" className="w-label dl-shot-remove-col">Remove</th>
              </tr>
            </thead>
            {groups.map((group) => (
              <tbody key={group.sectionId}>
                {/* One banner per section WITH rows: the section, as a locator — nothing
                    else, since delivery moved onto the rows below it (ADR 0058) and no
                    surveyed tool edits anything in a scene header. */}
                <tr className="dl-shot-group">
                  <th scope="colgroup" colSpan={rowColumns} className="dl-shot-group__head">
                    <button
                      type="button"
                      className="dl-locator dl-shot-group__section"
                      onClick={() => onLocateSection(group.sectionId)}
                      {...autoDir(group.orphan ? `${group.sectionTitle} (removed)` : group.sectionTitle)}
                    >
                      {group.orphan ? `${group.sectionTitle} (removed)` : group.sectionTitle}
                    </button>
                  </th>
                </tr>
                {group.entries.map((entry) => (
                  <tr key={entry.id} data-shot-row-id={entry.id}>
                    <td className="w-meta dl-table__num">{entry.ordinal}</td>
                    <th scope="row" className="w-value dl-table__passage" dir={side(({ passage }) => passage)}>
                      {/* The marked passage IS the anchor's own quote (never retyped), and
                          it is a LOCATOR: it jumps to the section and pulses it. */}
                      <button
                        type="button"
                        className="dl-locator"
                        onClick={() => onLocateSection(entry.sectionId)}
                        {...autoDir(entry.passage.trim() ? `“${entry.passage}”` : '(empty passage)')}
                      >
                        {entry.passage.trim() ? `“${entry.passage}”` : '(empty passage)'}
                      </button>
                      {entry.detached && (
                        <span className="w-note w-note--loud dl-warn dl-warn--inline">
                          These words are no longer in the script — check the line before this is used.
                        </span>
                      )}
                    </th>
                    {/* When this shot's own marked passage estimates to start/end on the
                        video's own clock (ADR 0089) — the same derived, `~`-carrying
                        coverage span the Preview lens already draws (ADR 0078). A row
                        whose section has no clock (an orphaned anchor) shows a dash
                        rather than a fabricated time. */}
                    <td className="w-meta dl-table__num dl-table__time">
                      {coverageById.has(entry.id) ? formatFrontTime(coverageById.get(entry.id)!.start) : '—'}
                    </td>
                    <td className="w-meta dl-table__num dl-table__time">
                      {coverageById.has(entry.id) ? formatFrontTime(spanEndSeconds(coverageById.get(entry.id)!)) : '—'}
                    </td>
                    {columns.speaker !== undefined && (
                      <td>
                        {speakers ? (
                          <speakers.SpeakerField row={entry.row} label={columns.speaker} offers={offers} deliverables={deliverables} onEdit={onEdit} />
                        ) : (
                          <Bidi>{entry.row.speaker}</Bidi>
                        )}
                      </td>
                    )}
                    {hasDelivery && (
                      <td>
                        {/* How THIS passage is performed (`FR-U264`, ADR 0058) — the same
                            select, options and pack labels the group banner carried while
                            delivery was per-section, now one per row like every other
                            per-row fact beside it. */}
                        <select
                          className="dl-select"
                          value={entry.row.delivery ?? ''}
                          aria-label={`${columns.delivery} for this shot`}
                          {...edits.choose((event) => onEditShotRow(entry.id, 'delivery', event.target.value))}
                        >
                          <option value="">—</option>
                          {deliveryMarks.map((option) => (
                            <option key={option.id} value={option.id}>{option.label}</option>
                          ))}
                        </select>
                      </td>
                    )}
                    <td>
                      <input
                        className="ed-input ed-input--well dl-input"
                        {...fieldDir(entry.row.visual)}
                        value={entry.row.visual}
                        aria-label={`${columns.visual} for this shot`}
                        {...edits.type((event) => onEditShotRow(entry.id, 'visual', event.target.value))}
                      />
                    </td>
                    <td>
                      <select
                        className="dl-select"
                        value={entry.row.footageType}
                        aria-label={`${columns.footageType} for this shot`}
                        {...edits.choose((event) => onEditShotRow(entry.id, 'footageType', event.target.value))}
                      >
                        <option value="">—</option>
                        {(profile.footageTypes ?? []).map((option) => (
                          <option key={option.id} value={option.id}>{option.label}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        className="ed-input ed-input--well dl-input"
                        {...fieldDir(entry.row.source)}
                        value={entry.row.source}
                        aria-label={`${columns.source} for this shot`}
                        {...edits.type((event) => onEditShotRow(entry.id, 'source', event.target.value))}
                      />
                    </td>
                    <td>
                      <input
                        className="ed-input ed-input--well dl-input"
                        {...fieldDir(entry.row.notes)}
                        value={entry.row.notes}
                        aria-label={`${columns.notes} for this shot`}
                        {...edits.type((event) => onEditShotRow(entry.id, 'notes', event.target.value))}
                      />
                    </td>
                    <td className="dl-shot-remove-col">
                      <button
                        type="button"
                        className="ed-control dl-btn dl-btn--quiet dl-shot-remove"
                        aria-label="Remove this shot row"
                        {...edits.press(() => onRemoveShotRow(entry.id))}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      )}
    </div>
  )
}

/* ---- captions --------------------------------------------------------------- */

function Captions({ document: doc, language, scriptVariety, project, format, profile, node, documentWord }: NodeProps) {
  const { pace } = usePreferences()
  const norms = profile.captions ?? NO_CAPTION_NORMS
  const rules = useMemo(() => captionRulesOf(norms), [norms])
  // Captions fall out per language (de-personalization #6). `null` is the script's own —
  // the original — and each translation is one language's per-section text run through the
  // SAME chunker, so only the words differ. Authored over on the Translations page.
  const translations = useMemo(() => translationsOf(doc), [doc])
  const [languageId, setLanguageId] = useState<string | null>(null)
  const shown = translations.find((item) => item.id === languageId) ?? null
  const { numerals } = outgoingOf(project)
  const cues = useMemo(
    () =>
      shown
        ? captionsFromSections(translationCaptionBodies(doc, shown), rules)
        : derivedCaptions(inShownNumerals(doc, numerals), rules),
    [doc, shown, rules, numerals],
  )
  const own = useMemo(() => deliveredIn(profile, { document: doc, language, project }), [profile, doc, language, project])
  // A shown translation's numeral display profile (LEX-015): the family its caption cue
  // lines render their digits in. DISPLAY only — the stored translation string is never
  // touched, so the downloaded draft stays canonical; this maps what a reader sees here.
  const numeralSystem: NumeralSystem | null = shown?.numerals ?? null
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
        <h1 className="w-page-title dl-head__title">
          {node.label} <span className="w-stamp dl-head__stamp">Untimed draft</span>
        </h1>
        <p className="w-meta dl-head__meta">
          {cues.length} {cues.length === 1 ? 'caption' : 'captions'} · longest line{' '}
          {longestCaptionLine(cues)} characters <HelpLink topic="deliverable.captions" />
        </p>
        <p className="w-note dl-head__blurb">{node.blurb}</p>
      </header>

      {/* The paragraph explaining WHY there are no timecodes used to sit here (N6 had
          called it the one sentence that must never move). Re-grounded 2026-08-21,
          research/view-headers-and-standing-explainers.md: the header's own "Untimed
          draft" stamp and title already carry the fact where ADR 0004 needs it read
          first; the explanatory paragraph is standing explanation like any other and
          moved to the Captions Help page, asserted there in helpContent.test.ts. */}

      {/* Captions per language (de-personalization #6): the original, plus any language
          the writer has translated on the Translations page. The switcher only appears
          once there IS a translation, so an untranslated script reads exactly as before. */}
      {translations.length > 0 && (
        <label className="dl-lang">
          <span className="w-label">Language</span>
          <select
            className="ed-input dl-lang__select"
            value={languageId ?? ''}
            onChange={(event) => setLanguageId(event.target.value || null)}
          >
            <option value="">Original (the {documentWord})</option>
            {translations.map((item) => (
              <option key={item.id} value={item.id}>
                {item.language.trim() || 'Untitled language'}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="dl-actions">
        <DownloadButton
          label="Download the untimed draft"
          file={() => (shown ? translationCaptionsText(doc, shown, own.labels, own.chrome) : shownFile(inItsVariety(doc, scriptVariety), numerals, (out) => captionsText(out, own.labels, own.chrome)))}
        />
      </div>

      {/* Each fact below used to carry its own citation sentence inline (`dl-facts__src`
          — Netflix's/BBC's own published standards). Re-grounded 2026-08-21,
          research/view-headers-and-standing-explainers.md: the SHORT qualifier stays
          with its value; the explanatory citation prose is Help's job, and the Captions
          Help page already carries these three verbatim (N6) — nothing new to write,
          only the duplicate copy here to remove. The Speaking clock's own basis sentence
          is a live derived-value method line (ADR 0034 §5's own named example), not an
          external citation, so it is untouched. */}
      <dl className="dl-facts">
        <div>
          <dt className="w-label">Characters a line</dt>
          <dd className="w-value">{norms.charactersPerLine.value}</dd>
        </div>
        <div>
          <dt className="w-label">Lines a caption</dt>
          <dd className="w-value">{norms.linesPerCaption.value}</dd>
        </div>
        <div>
          <dt className="w-label">Reading speed</dt>
          <dd className="w-value">
            {norms.charactersPerSecond.value} characters a second ·{' '}
            {norms.wordsPerMinute.low}–{norms.wordsPerMinute.high} words a minute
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
        <p className="w-empty dl-empty">
          {shown
            ? 'This language has no translated prose yet — add it on the Translations page.'
            : `There is no prose in the ${documentWord} yet, so there is nothing to caption.`}
        </p>
      ) : (
        <ol className="dl-cues">
          {cues.map((cue) => (
            <li className="dl-cue" key={cue.index}>
              <span className="w-meta dl-cue__num">{cue.index}</span>
              {/* Each LINE resolves its own direction: WebVTT does the same, and it is
                  what stops an Arabic caption dragging a Latin line around with it. */}
              <p
                className="w-prose dl-cue__lines"
                lang={shown ? translationDir(shown, cue.lines.join(' ')).lang : passageLang(cue.lines.join(' '))}
              >
                {cue.lines.map((line, index) => (
                  <span className="dl-cue__line" {...autoDir(line)} key={index}>
                    {numeralSystem ? toNumerals(line, numeralSystem) : line}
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

/* ---- translations (de-personalization #6) ----------------------------------- */

/**
 * One script section's rows in a translation editor — a source/target PAIR PER
 * PARAGRAPH, not one per section (the owner's own correction, live, to the pairing
 * this whole feature exists for). A section can be a wall of text, and pairing it
 * whole against one box is still translating blind, only at a smaller scale.
 *
 * The stored translation is still ONE STRING per section (ADR 0053 — nothing about the
 * data shape changes). A "paragraph" here is exactly what the canvas itself calls one:
 * `splitBody`/`joinBody` (`../canvas/sync.ts`) cut on a BLANK LINE, keeping each
 * paragraph's own trailing separator, and a single `\n` inside one is a soft break
 * (⇧⏎, ADR 0036 §4) that stays inside its one row — rendered, never split, because
 * `.dl-tr-source`'s `white-space: pre-wrap` already shows it as a line break in place.
 * Reading and writing both go through the same splitter the editor uses (`translationRows.ts`),
 * so nothing a writer typed into a translation is reformatted by round-tripping it here.
 *
 * Renders as a flat run of grid CELLS (source, target, source, target…), one child
 * pair per row — the caller places them inside its own CSS grid so every source lands
 * in column 1 and every target in column 2, tops aligned, by ordinary grid
 * auto-placement. No nested grid here; the alignment is the parent's job.
 *
 * `marksByParagraph[i]` (LEX-038) is paragraph `i`'s own already-anchored records — a
 * comment, a shot-list passage, a screen note or an exact source link — read by
 * `sourceMarksByParagraph` in the SAME `splitBody` order as `sourceChunks` below, so
 * index `i` names the same paragraph on both sides. Source-side only, read-only: no
 * new data, and the target string carries no marks of its own.
 */
function TranslationSectionRows({
  section,
  translation,
  marksByParagraph,
  dntByParagraph,
  quotes,
  onRemoveDoNotTranslate,
  onOpenAnchoredRecords,
  onSetSection,
}: {
  section: Pick<Section, 'id' | 'title' | 'body' | 'room'>
  translation: Translation
  marksByParagraph: readonly (readonly SourceMarkRef[])[]
  /** This section's do-not-translate phrases per paragraph (LEX-037), same split order. */
  dntByParagraph: readonly (readonly DoNotTranslatePhrase[])[]
  /** Quotes with an attested translation this language's own words do not have (ADR 0257 VD-6). */
  quotes: ReturnType<typeof quotesToPutIn>
  onRemoveDoNotTranslate: (id: string) => void
  onOpenAnchoredRecords: (records: readonly AnchoredRecordRef[], at: { x: number; y: number }) => void
  onSetSection: (sectionId: string, text: string) => void
}) {
  const edits = useWrites()
  const label = section.title || 'Untitled section'

  if (!section.body.trim()) {
    return (
      <>
        <div className="dl-tr-cell">
          <p className="w-empty dl-empty dl-tr-source">Nothing written in this section yet.</p>
        </div>
        <div className="dl-tr-cell">
          <textarea
            className="ed-input ed-input--well dl-input dl-tr-field"
            {...fieldDir(translation.sections[section.id] ?? '')}
            lang={translationDir(translation, translation.sections[section.id] ?? '').lang}
            rows={3}
            aria-label={`${label}, in this language`}
            value={translation.sections[section.id] ?? ''}
            {...edits.type((event) => onSetSection(section.id, event.target.value))}
          />
        </div>
      </>
    )
  }

  const sourceChunks = splitBody(section.body)
  const written = translation.sections[section.id] ?? ''
  const room = roomOf(section)
  const storedChunks = translationRows(written)
  const rowCount = Math.max(sourceChunks.length, storedChunks.length)

  return (
    <>
      {Array.from({ length: rowCount }, (_, i) => {
        const source = sourceChunks[i]
        const target = storedChunks[i]
        const marks = marksByParagraph[i] ?? []
        const kept = dntByParagraph[i] ?? []
        return (
          <Fragment key={i}>
            <div className="dl-tr-cell">
              {/* The stored translation outran the script — it shrank after this line was
                  written. The row still shows, still holds the words, still edits; there
                  is just nothing left on the script's side to align it to (ADR 0008 — the
                  words are never silently dropped). No coined sentence: an empty cell. */}
              {source && (
                <Words as="p" className="w-prose dl-tr-source">{source.text}</Words>
              )}
              {/* Marks survive translation (LEX-038): this paragraph's own already-
                  anchored records, read-only — a comment, a shot-list passage, a screen
                  note or an exact source link, so translating the line beside it doesn't
                  hide the notes already sitting on it. The shot list's own locator button
                  plus a `w-stamp` count, PERSISTENT and CLICKABLE (never a hover icon,
                  never a colour tint — `research/annotated-text-interaction.md` refutes
                  hover; the record side disambiguates several at once, ADR 0054). One
                  click opens it directly; several raise the same pointer chooser a
                  canvas mark click already does — no new navigation. */}
              {source && marks.length > 0 && (
                <button
                  type="button"
                  className="dl-locator dl-tr-marks"
                  onClick={(event) => onOpenAnchoredRecords(marks, { x: event.clientX, y: event.clientY })}
                >
                  <span className="w-stamp dl-tr-marks__stamp">
                    {marks.length} {marks.length === 1 ? 'mark' : 'marks'}
                  </span>
                </button>
              )}
              {/* Do-not-translate (LEX-037): a plain "keep verbatim" reference listing the
                  phrases the writer marked keep-as-is in this paragraph — a textarea cannot
                  protect an inline span, so the translator is REMINDED (Weblate's read-only
                  segment shows the source the same way). Each phrase carries a plain remove
                  control, because this grid is the mark's one home. Never a lock icon or a
                  colour verdict (ADR 0004). */}
              {source && kept.length > 0 && (
                <p className="w-meta dl-tr-dnt">
                  <span className="dl-tr-dnt__label">keep verbatim:</span>{' '}
                  {kept.map((phrase, k) => (
                    <span className="dl-tr-dnt__item" key={phrase.id}>
                      {k > 0 && ', '}
                      <Bidi>{phrase.text}</Bidi>
                      <button
                        type="button"
                        className="dl-tr-dnt__remove"
                        aria-label={`Stop keeping “${phrase.text}” as-is`}
                        {...edits.press(() => onRemoveDoNotTranslate(phrase.id))}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </p>
              )}
              {quotes
                .filter(({ paragraph }) => paragraph === i)
                .map(({ words }) => (
                  <p className="w-meta dl-tr-dnt" key={words}>
                    <span className="dl-tr-dnt__label">attested:</span> <Bidi>{words}</Bidi>
                  </p>
                ))}
            </div>
            <div className="dl-tr-cell">
              <textarea
                className="ed-input ed-input--well dl-input dl-tr-field"
                {...fieldDir(target?.text ?? '')}
                lang={translationDir(translation, target?.text ?? '').lang}
                rows={2}
                aria-label={`${label}, paragraph ${i + 1}, in this language`}
                value={target?.text ?? ''}
                {...edits.type((event) => onSetSection(section.id, withTranslationRow(storedChunks, i, event.target.value)))}
              />
            </div>
          </Fragment>
        )
      })}
      {room === null ? null : (
        <>
          <div className="dl-tr-cell">
            <p className="w-meta dl-tr-source dl-tr-room">{roomSentence(section.body, room, isolateAuto)}</p>
          </div>
          <div className="dl-tr-cell">{written.trim() ? <p className="w-meta dl-tr-source dl-tr-room">{roomSentence(written, room, isolateAuto)}</p> : null}</div>
        </>
      )}
    </>
  )
}

/**
 * The script's words in other languages, aligned by SECTION and, inside each section,
 * by PARAGRAPH (ADR 0053; the paragraph pairing is the owner's live correction to it) —
 * the writer's own, typed or pasted, never machine-translated (ADR 0004). N languages,
 * because YouTube and Netflix both carry unbounded language tracks. This is where a
 * translation is AUTHORED; the captions for each language fall out on the Captions page.
 *
 * ONE language edited at a time, in a full-width two-column GRID — the form Crowdin,
 * Lokalise, Trados and the YouTube subtitle editor all share (this file's own research
 * corpus entry), not the studio's usual list-then-editor split. The language switcher
 * reuses the Captions view's own shape (`.dl-lang`, just below): a native `<select>`
 * beside its `w-label`.
 */
function Translations({
  document: doc,
  deliverables,
  profile,
  node,
  documentWord,
  onAddTranslation,
  onRemoveTranslation,
  onSetTranslationRegister,
  onSetTranslationNumerals,
  onSetTranslationSection,
  onMarkTranslationReviewed,
  onSetTranslationNote,
  onSetTranslatorNote,
  onRemoveDoNotTranslate,
  onOpenAnchoredRecords,
}: NodeProps) {
  const edits = useWrites()
  const translations = useMemo(() => translationsOf(doc), [doc])
  // The translator's note (LEX-036): document-owned, one per SECTION, so it reads the
  // same regardless of which language `selected` below points at.
  const translatorNotes = useMemo(() => translatorNotesOf(doc), [doc])
  // Which sections have their note field open — a plain local reveal, not a document
  // write; typing into it is what actually stores anything (the empty-state translation
  // field just above follows the same "revealed but not yet written" shape).
  const [revealedNotes, setRevealedNotes] = useState<ReadonlySet<string>>(new Set())
  // The same reveal, for the note about ONE language's version (ADR 0203). Keyed by
  // language AND section, because the same section carries a different note per language.
  const [revealedLanguageNotes, setRevealedLanguageNotes] = useState<ReadonlySet<string>>(new Set())
  // A translation's BCP 47 code decides whether the register + numeral choices show — the
  // gate is the language, never typed text (the "gate on the real condition" rule).
  const languageCode = (item: Translation): string | undefined => translationCodeIn(profile, item)
  // Languages not already added, for the "Add a language" picker (excluded by code).
  const addedCodes = new Set(
    translations.map(languageCode).filter((code): code is string => Boolean(code)),
  )
  const addable = profile.languages.filter((option) => !addedCodes.has(option.code))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [newId, setNewId] = useState<string | null>(null)
  const selected: Translation | null =
    translations.find((item) => item.id === selectedId) ?? translations[0] ?? null

  // A just-added language reveals itself — the same reveal rule a new section, short and
  // screen note follow. The language is now chosen from the picker (not typed), so there
  // is no name field to focus: revealing it is just selecting the language it added.
  useEffect(() => {
    if (!newId) return
    setSelectedId(newId)
    setNewId(null)
  }, [newId])

  return (
    <div className="dl-view">
      <Head title={node.label} helpTopic="deliverable.translations" />

      {/* "Add a language" is a picker over the pack's language list, the shape a subtitle
          tool's own "Add language" dropdown uses (YouTube Studio, Amara). It sits ABOVE the
          list, in the shared `.dl-actions` bar Pronunciation's own "Add a term" uses.
          Choosing a language adds it with its BCP 47 code + name and resets to the
          placeholder; languages already added drop out of the list. */}
      {addable.length > 0 && (
        <div className="dl-actions">
          <select
            className="ed-input dl-lang__select dl-tr-add"
            aria-label="Add a language"
            value=""
            {...edits.choose((event) => {
              const option = profile.languages.find((item) => item.code === event.target.value)
              if (option) setNewId(onAddTranslation(option.code, option.label))
            })}
          >
            <option value="">Add a language…</option>
            {addable.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Every added language, one row each — a LIST, not a hidden switcher (LANG-011 list
          reshape). Each row names its language (clicking the name selects it for the grid
          below, `aria-current` when it is the one shown), carries the Arabic-only register
          + numeral choices, and its own Remove button. One code path for one language or
          many — the list shape Pronunciation already ships in this view, and every subtitle
          tool shows (YouTube Studio, Amara). */}
      {translations.length > 0 && (
        <ul className="dl-tr-langs">
          {translations.map((item) => {
            // Register + numerals show ONLY for an Arabic language (owner decision) — gated
            // per row on the picked language's code, the real condition, never typed text.
            const itemArabic = isArabicCode(languageCode(item))
            const isCurrent = item.id === selected?.id
            const name = item.language.trim() || 'Untitled language'
            return (
              <li className="dl-tr-lang" key={item.id}>
                {/* The name and (Arabic only) its register/numeral choices share the grid's
                    content column; Remove is the trailing column, so it aligns down the list. */}
                <div className="dl-tr-lang__main">
                  {/* The name is a button that selects this language for the grid below — the
                      tree's own `.dl-locator`, the shape this file already uses for "click this
                      item to act on it", never a radio (no surveyed subtitle tool selects a
                      caption language with a radio). */}
                  <button
                    type="button"
                    className="dl-locator dl-tr-lang__name"
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={() => setSelectedId(item.id)}
                    {...autoDir(name)}
                  >
                    {name}
                  </button>
                  {itemArabic && (
                    <label className="dl-tr-lang-row__select">
                      <span className="w-label">Register</span>
                      <select
                        className="ed-input dl-lang__select"
                        value={item.register ?? ''}
                        {...edits.choose((event) => onSetTranslationRegister(item.id, event.target.value))}
                      >
                        <option value="">Unspecified</option>
                        {profile.arabicRegisters.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {itemArabic && (
                    <div className="dl-tr-numerals">
                      <label className="dl-tr-lang-row__select">
                        <span className="w-label">Numerals</span>
                        <select
                          className="ed-input dl-lang__select"
                          value={item.numerals ?? 'latn'}
                          {...edits.choose((event) => onSetTranslationNumerals(item.id, event.target.value))}
                        >
                          {profile.numeralSystems.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      {/* A live preview of the chosen family, so the choice is visible where it
                          is made — 0–9 mapped by the same core map the caption cues use (LEX-015). */}
                      <span className="w-meta dl-tr-numerals__preview" dir="ltr" aria-hidden="true">
                        {toNumerals('0123456789', item.numerals ?? 'latn')}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="ed-control dl-btn dl-btn--quiet dl-tr-lang__remove"
                  aria-label={`Remove ${name}`}
                  {...edits.press(() => onRemoveTranslation(item.id))}
                >
                  Remove
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {translations.length === 0 ? (
        <p className="w-empty dl-empty">
          Nothing here yet. Add a language, then write the script in it, paragraph by paragraph.
        </p>
      ) : (
        selected && (
          <div className="dl-tr-grid">
            {/* Two column heads, YouTube's and every CAT grid's own shape: which side is
                the script, which side is the language being typed into. */}
            <div className="dl-tr-grid__head w-label">Original (the {documentWord})</div>
            <div className="dl-tr-grid__head w-label">
              <span className="dl-tr-grid__head-name">{selected.language.trim() || 'Untitled language'}</span>
              {/* The write-back contract (ADR 0079, IDE-042) — this grid is exactly
                  the shape LineageLine's own document-level version answers for a
                  derived DOCUMENT, brought down to the field: a translation's text
                  AND a "keep verbatim" mark both write only into this grid, never
                  into the script (`Section.body`) they sit beside. One hint at the
                  column head, not one per row — the same standing-explanation
                  discipline that keeps a fact stated once, not repeated down a list. */}
              <WriteBackHint contract="local-only">
                Local to {selected.language.trim() || 'this language'} — a translation and a keep-as-is mark
                here never change your script.
              </WriteBackHint>
            </div>
            {withRowsNamed(doc, formatFor(doc.formatId)).sections.map((section) => {
              // Source-change staleness (LEX-035): has the English changed since this
              // section's translation was last confirmed against it? Whole-section grain
              // (owner decision) — reused shot-list warning span, never a colour or dot.
              const stale = translationStaleness(section, selected)
              // Marks survive translation (LEX-038): this section's own already-anchored
              // records, mapped onto its paragraphs — the same shipped queries every
              // other deliverable reads (comments, an exact source link, a screen note,
              // a shot-list passage), read-only.
              const marksByParagraph = sourceMarksByParagraph(
                section,
                rangeCommentsForSection(doc, section.id),
                passageLinksForSection(doc, section.id),
                screenNotesForSection(deliverables, section.id),
                shotRowsForSection(deliverables, section.id),
              )
              // Do-not-translate phrases per paragraph (LEX-037): the "keep verbatim" list
              // beside each pair, so the translator sees what to keep as-is. Read-only marks
              // beside it (above) are other features' records; these are removable here,
              // because this grid is the do-not-translate mark's one home.
              const dntByParagraph = doNotTranslateByParagraph(
                section,
                doNotTranslateForSection(deliverables, section.id),
              )
              // The translator's note (LEX-036): guidance about this section's SOURCE, so
              // it shows here regardless of `selected` — the language switcher above it
              // never touches this row. A note already written reveals itself; otherwise
              // "Add a note" opens the same field, Pronunciation's "Add a term" shape.
              const note = translatorNoteFor(translatorNotes, section.id)
              const noteOpen = revealedNotes.has(section.id) || note.trim() !== ''
              // The transcreation note (ADR 0203): what THIS language's version carries
              // differently, and why. Unlike the note above it, it changes with the
              // language switcher, because it is about that one language's own words.
              const languageName = selected.language.trim() || 'this language'
              const languageNote = translationNoteFor(selected, section.id)
              const languageNoteOpen =
                revealedLanguageNotes.has(`${selected.id}:${section.id}`) || languageNote.trim() !== ''
              const label = section.title || 'Untitled section'
              return (
                <Fragment key={section.id}>
                  <div className="dl-tr-group" data-tr-section={section.id}>
                    <Words as="div" className="dl-tr-group__title">
                      {label}
                    </Words>
                    {stale && (
                      <div className="dl-tr-group__stale">
                        <span className="w-note w-note--loud dl-warn dl-warn--inline">
                          Source changed — re-check.
                        </span>
                        <button
                          type="button"
                          className="ed-control dl-btn dl-btn--quiet"
                          {...edits.press(() => onMarkTranslationReviewed(selected.id, section.id, section.body))}
                        >
                          Mark reviewed
                        </button>
                      </div>
                    )}
                    <div className="dl-tr-group__note">
                      {noteOpen ? (
                        <label className="dl-tr-group__note-field">
                          <span className="w-label">Note for the translator</span>
                          <textarea
                            className="ed-input ed-input--well dl-input dl-tr-note-field"
                            {...fieldDir(note)}
                            rows={2}
                            aria-label={`Note for the translator, ${label}`}
                            value={note}
                            {...edits.type((event) => onSetTranslatorNote(section.id, event.target.value))}
                          />
                        </label>
                      ) : (
                        <button
                          type="button"
                          className="ed-control dl-btn dl-btn--quiet"
                          {...edits.press(() =>
                            setRevealedNotes((current) => new Set(current).add(section.id)))}
                        >
                          Add a note
                        </button>
                      )}
                    </div>
                    <div className="dl-tr-group__note">
                      {languageNoteOpen ? (
                        <label className="dl-tr-group__note-field">
                          <span className="w-label">Note on the {languageName}</span>
                          <textarea
                            className="ed-input ed-input--well dl-input dl-tr-note-field dl-tr-lang-note-field"
                            {...fieldDir(languageNote)}
                            rows={2}
                            aria-label={`Note on the ${languageName}, ${label}`}
                            value={languageNote}
                            {...edits.type((event) =>
                              onSetTranslationNote(selected.id, section.id, event.target.value))}
                          />
                        </label>
                      ) : (
                        <button
                          type="button"
                          className="ed-control dl-btn dl-btn--quiet"
                          {...edits.press(() =>
                            setRevealedLanguageNotes((current) =>
                              new Set(current).add(`${selected.id}:${section.id}`),
                            ))}
                        >
                          Add a note on the {languageName}
                        </button>
                      )}
                    </div>
                  </div>
                  <TranslationSectionRows
                    section={section}
                    translation={selected}
                    marksByParagraph={marksByParagraph}
                    dntByParagraph={dntByParagraph}
                    quotes={quotesToPutIn(doc, section, selected)}
                    onRemoveDoNotTranslate={onRemoveDoNotTranslate}
                    onOpenAnchoredRecords={onOpenAnchoredRecords}
                    onSetSection={(sectionId, text) =>
                      onSetTranslationSection(selected.id, sectionId, text, section.body)
                    }
                  />
                </Fragment>
              )
            })}
          </div>
        )
      )}
    </div>
  )
}

/* ---- pronunciation ---------------------------------------------------------- */

function Pronunciation({ document: doc, language, project, profile, deliverables, node, onEdit, documentWord }: NodeProps) {
  const edits = useWrites()
  const terms = deliverables.terms ?? []
  /** The term just added, as a word just added in Names and terms. */
  const added = useRef<string | null>(null)
  return (
    <div className="dl-view">
      <Head title={node.label} helpTopic="deliverable.pronunciation" />

      <div className="dl-actions">
        <button
          type="button"
          className="ed-control dl-btn"
          {...edits.press(() => {
            const id = crypto.randomUUID()
            added.current = id
            onEdit((current) => addPronunciationTerm(current, id))
          })}
        >
          Add a term
        </button>
        <DownloadButton label="Download CSV" file={() => shownFile(doc, outgoingOf(project).numerals, (shown) => pronunciationCsv(shown, deliveredIn(profile, { document: doc, language, project }).chrome))} />
      </div>

      {terms.length === 0 ? (
        <p className="w-empty dl-empty">No terms yet. Add the names this {documentWord} would be read wrong without.</p>
      ) : (
        <ul className="dl-terms">
          {terms.map((term) => (
            <li className="dl-term" key={term.id}>
              <input
                ref={(field) => {
                  if (!field || added.current !== term.id) return
                  added.current = null
                  field.focus()
                }}
                className="ed-input ed-input--well dl-input"
                {...fieldDir(term.term)}
                value={term.term}
                placeholder="Term"
                aria-label="Term"
                {...edits.type((event) =>
                  onEdit(
                    (current) => setPronunciationField(current, term.id, 'term', event.target.value),
                    `deliverables:term:${term.id}:term`,
                  ))}
              />
              <input
                className="ed-input ed-input--well dl-input"
                {...fieldDir(term.respelling)}
                value={term.respelling}
                // Caps-for-stress is the broadcast trade's own convention (BBC/AP;
                // research/pronunciation-guides.md §A1/§A3). The placeholder TEACHES it by
                // example — CAPITALS on the stressed syllable, hyphens between syllables —
                // and nothing ever parses, enforces or auto-capitalises it (ADR 0073).
                placeholder="Say it like — chur-NOH-bil"
                aria-label="Say it like"
                {...edits.type((event) =>
                  onEdit(
                    (current) => setPronunciationField(current, term.id, 'respelling', event.target.value),
                    `deliverables:term:${term.id}:respelling`,
                  ))}
              />
              <input
                className="ed-input ed-input--well dl-input"
                {...fieldDir(term.transliteration ?? '')}
                value={term.transliteration ?? ''}
                placeholder="Transliteration (optional)"
                aria-label="Transliteration"
                {...edits.type((event) =>
                  onEdit(
                    (current) =>
                      setPronunciationField(current, term.id, 'transliteration', event.target.value),
                    `deliverables:term:${term.id}:transliteration`,
                  ))}
              />
              <input
                className="ed-input ed-input--well dl-input"
                {...fieldDir(term.ipa ?? '')}
                value={term.ipa ?? ''}
                placeholder="IPA (optional)"
                aria-label="IPA"
                {...edits.type((event) =>
                  onEdit(
                    (current) => setPronunciationField(current, term.id, 'ipa', event.target.value),
                    `deliverables:term:${term.id}:ipa`,
                  ))}
              />
              {/* Variant (LEX-027, ADR 0073): the variety/dialect this reading is for —
                  "British", "US", a person's own preferred say. Free text, like IPA and
                  Transliteration, because the label set is open-ended (OED's own regional
                  labels grow; research/pronunciation-guides.md §C3) — never a closed enum. */}
              <input
                className="ed-input ed-input--well dl-input"
                {...fieldDir(term.variant ?? '')}
                value={term.variant ?? ''}
                placeholder="Variant (optional)"
                aria-label="Variant"
                {...edits.type((event) =>
                  onEdit(
                    (current) => setPronunciationField(current, term.id, 'variant', event.target.value),
                    `deliverables:term:${term.id}:variant`,
                  ))}
              />
              <button
                type="button"
                className="ed-control dl-btn dl-btn--quiet"
                aria-label={`Remove ${term.term || 'this term'}`}
                {...edits.press(() => onEdit((current) => removePronunciationTerm(current, term.id)))}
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
/*
 * The four per-short fields are not four peers — they are THREE + ONE, and the studio's
 * own promotion code proves it (`shortDocument.ts`): `title`, `coverLine` and `caption`
 * all become PACKAGING on the promoted document (the title candidate, the thumbnail-text
 * candidate, the description), while `hook` becomes its opening SECTION of script. So the
 * view presents them that way (ADR 0059): the hook sits with the short's own words above,
 * and the three upload words are one group in the order the Packaging page states the same
 * three facts (title → thumbnail text → description), drawn in the frame beside them.
 *
 * The labels carry the rename A5 decided (ADR 0059 addendum, 2026-08-21): the script field
 * reads "Opening line" (a line of the short's own script, no longer clashing with the
 * Video-script's Hook section role), and the description field reads "Description" (YouTube
 * Shorts' own word for the post text, no longer clashing with the Captions subtitle
 * deliverable). The rename is label-only — the `hook` and `caption` field keys, the
 * `dl-short__pack` class and the CSV columns never move (the handed-off CSV headers stay
 * "Hook"/"Caption" as a named Batch-B divergence, ADR 0059).
 */
export type ShortFieldSpec = { field: 'title' | 'hook' | 'coverLine' | 'caption'; label: string; help: string }

/** The short's opening line — a beat of its script, not upload metadata. */
const SHORT_SCRIPT_FIELDS: readonly ShortFieldSpec[] = [
  { field: 'hook', label: 'Opening line', help: 'Its first seconds.' },
]

/** The short's upload words — a scoped-down Packaging, in the Packaging page's own order. */
const SHORT_PACKAGING_FIELDS: readonly ShortFieldSpec[] = [
  {
    field: 'title',
    label: 'Title',
    help: 'This short’s own title.',
  },
  {
    field: 'coverLine',
    label: 'Cover line',
    help: 'Which moment is the cover, in words. The picture is made elsewhere.',
  },
  {
    field: 'caption',
    label: 'Description',
    help: 'The line it is posted with. Hashtags go in here.',
  },
]

/** The four fields in the order the export lists them: the phone's record reads the same
 *  words (ADR 0247 P3A), so the two cannot disagree. */
export const SHORT_FIELDS: readonly ShortFieldSpec[] = [...SHORT_SCRIPT_FIELDS, ...SHORT_PACKAGING_FIELDS]

function Shorts({
  document: doc,
  language,
  project,
  format,
  profile,
  deliverables,
  node,
  onEdit,
  onLocateSection,
}: NodeProps) {
  const edits = useWrites()
  const { pace, requestPaceFocus } = usePreferences()
  const rows = useMemo(() => shortRows(doc, deliverables), [doc, deliverables])
  const own = useMemo(() => deliveredIn(profile, { document: doc, language, project }), [profile, doc, language, project])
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
      <Head title={node.label} helpTopic="shorts" />

      <div className="dl-actions">
        <DownloadButton label="Download CSV" file={() => shownFile(doc, outgoingOf(project).numerals, (shown) => shortsCsv(shown, own.labels, format, pace, own.language, own.chrome))} />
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
            {rows.map((row) => {
              const field = (entry: ShortFieldSpec) => (
                <label className="dl-labelled" key={entry.field}>
                  <span className="w-label">{entry.label}</span>
                  <input
                    className="ed-input ed-input--well dl-input"
                    {...fieldDir(row.plan[entry.field])}
                    value={row.plan[entry.field]}
                    title={entry.help}
                    {...edits.type((event) =>
                      onEdit(
                        (current) =>
                          setShortPlanField(current, row.sectionId, entry.field, event.target.value),
                        `deliverables:short:${row.sectionId}:${entry.field}`,
                      ))}
                  />
                </label>
              )
              return (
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
                    <h2 className="w-subject dl-short__title" {...autoDir(row.sectionTitle)}>
                      <button
                        type="button"
                        className="dl-locator"
                        onClick={() => onLocateSection(row.sectionId)}
                      >
                        {row.sectionTitle}
                      </button>
                    </h2>
                    {/* The script read at this format's speaking pace, for THIS section
                        alone — the same clock the status bar and the chapters read, never
                        a measurement of a recording that does not exist (ADR 0030). */}
                    <span className="w-stamp dl-short__clock">
                      {shortDuration(doc, row.sectionId, format, pace)}
                    </span>
                  </div>
                  {/* The short's own words, then its opening line: both are the SCRIPT. */}
                  <Words as="p" className="w-prose dl-short__text">
                    {row.text || 'Nothing written in this section yet.'}
                  </Words>
                  {SHORT_SCRIPT_FIELDS.map(field)}
                  {/* The three upload words — a scoped-down Packaging (ADR 0059), set
                      apart from the script above and drawn in the frame beside. */}
                  <div className="dl-short__pack">{SHORT_PACKAGING_FIELDS.map(field)}</div>
                </li>
              )
            })}
          </ul>

          {current && (
            <aside className="dl-preview" aria-labelledby="dl-sframe-label">
              <h2 className="w-view-title dl-preview__title" id="dl-sframe-label">
                Preview
              </h2>
              <Words as="p" className="w-meta dl-preview__for">{current.sectionTitle}</Words>
              {profile.shortFrame && (
              <ShortFrame
                frame={profile.shortFrame}
                title={current.plan.title}
                coverLine={current.plan.coverLine}
                caption={current.plan.caption}
                duration={shortDuration(doc, current.sectionId, format, pace)}
              />
              )}

            </aside>
          )}
        </div>
      )}
    </div>
  )
}

/* ---- the teaser post (ADR 0144) --------------------------------------------- */

/**
 * The announcement a creator posts BEFORE the episode airs — the writing half of it.
 *
 * TWO FIELDS AND NOTHING ELSE, which is what the artifact really is: on YouTube a
 * community post is an image plus free caption text, with no title, no tags and no
 * structured field of any kind — the creator writes the message each time. So the page
 * asks for the picture (in words, as a slot) and the caption, and asks for nothing it
 * would then have to invent.
 *
 * NOTHING IS DERIVED here, and that is a finding rather than an omission: a teaser
 * announces the whole EPISODE, so no passage of the manuscript is its natural source
 * the way a Short's own section is the source of its opening line. Writing one for the
 * writer would be the studio inventing words (ADR 0004).
 *
 * The PREMIERE MOMENT is read back from Packaging, never kept twice. On a real
 * community post the time is simply part of the caption — the platform has no field
 * for it — so the writer types it into their own words, and this line is what they
 * type it FROM.
 */
function Teaser({
  profile,
  packaging,
  packagingProfile,
  deliverables,
  node,
  onEdit,
}: NodeProps) {
  const edits = useWrites()
  const plan = teaserPlanOf(deliverables)
  const premiere = packagingProfile?.premiere
  const premiereAt = premiere ? premiereTimeText(packaging?.premiereAt) : ''

  return (
    <div className="dl-view">
      <Head title={node.label} helpTopic="deliverable.teaser" />

      <div className="dl-shorts-layout">
        <div className="dl-teaser">
          <label className="dl-labelled">
            <span className="w-label">Picture</span>
            <input
              className="ed-input ed-input--well dl-input"
              {...fieldDir(plan.picture)}
              value={plan.picture}
              {...edits.type((event) =>
                onEdit(
                  (current) => setTeaserField(current, 'picture', event.target.value),
                  'deliverables:teaser:picture',
                ))}
            />
          </label>
          <label className="dl-labelled">
            <span className="w-label">Caption</span>
            <textarea
              className="ed-input ed-input--well dl-input"
              {...fieldDir(plan.caption)}
              rows={5}
              value={plan.caption}
              {...edits.type((event) =>
                onEdit(
                  (current) => setTeaserField(current, 'caption', event.target.value),
                  'deliverables:teaser:caption',
                ))}
            />
          </label>
          {premiere ? (
            <p className="w-note dl-teaser__premiere">
              {premiere.label}: {premiereAt || 'not set'}
            </p>
          ) : null}
        </div>

        {profile.teaserFrame && (
          <aside className="dl-preview" aria-labelledby="dl-tframe-label">
            <h2 className="w-view-title dl-preview__title" id="dl-tframe-label">
              Preview
            </h2>
            <TeaserFrame
              frame={profile.teaserFrame}
              picture={plan.picture}
              caption={plan.caption}
            />
          </aside>
        )}
      </div>
    </div>
  )
}

