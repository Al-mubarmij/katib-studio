/**
 * Katib core — File ▸ Publish: the project's OUT nodes as one clean folder (ADR 0027).
 *
 * THE FOUR PROMISES, kept apart. The studio can write four different things, and the
 * standing rule is that none of them stands in for another:
 *
 *   1. **a Project copy** (`.ktb`) — everything, so the studio can read it back. For
 *      you, or for you on another machine. Not for a recipient.
 *   2. **an Export** (File ▸ Export) — ONE document as one file, in one shape.
 *   3. **a Publish packet** (this file) — the OUT material as a readable folder, for
 *      somebody who is not you and does not have the studio.
 *   4. **a full archive** — everything, human-readable, for the long term. Not built.
 *
 * This is number three, and it is the only one with a RECIPIENT. That is what decides
 * every question in here: what goes in (the work), what stays behind (your working
 * material), what the folder is called, and why there is an index page at the top.
 *
 * WHAT THIS FILE IS NOT. It does not assemble, validate, digest or stamp anything —
 * ADR 0021's packet engine (`deliverables.ts`) does all of that, and this file hands
 * it a registry and folds the packet it returns into a folder. Fail-closed assembly,
 * safe leaf filenames and the SHA-256 manifest come from there unchanged.
 *
 * The engine knows nothing about folders on purpose: it refuses any filename with a
 * separator in it, which is exactly the guard you want. The FOLDER is the recipe's
 * business (pack DATA), and it is joined on here, after the engine has approved every
 * leaf name it will be joined to.
 */
import { overRoom, roomOf } from './room'
import { packagingOf, type PackagingOption } from './packaging'
import {
  type ChapterClock,
  appendToDescription,
  chapterLines,
  derivedChapters,
  premiereTimeText,
  sourceLines,
} from './packagingInstrument'
import { briefOf, type Brief } from './brief'
import { type LexiconEntry } from './lexicon'
import { type PaceDefaults } from './pace'
// The honest clock (ADR 0042 §3): the SAME basis sentence every in-app surface
// renders, so the handed-off chapters and shorts files can never disagree with the
// screen they were read on.
import { paceBasis } from './targets'
import { CSV_MIME, toCsv } from './csv'
import { deliverablesOf, screenNotesOfKind, shotListRows, teaserPlanOf } from './documentDeliverables'
import { handoffSpans, type HandoffSpans } from './derivedSpans'
import { DAPT_MIME, daptLeaf, dubbingCsv, dubbingDapt, dubbingScript, languageStems, type DubbingFileOptions, type DubbingScript } from './dubbingScript'
import {
  type DeliverableExportLabels,
  tablePage,
  captionsText,
  editorHandoffHtml,
  onScreenTextCsv,
  onScreenTextHtml,
  pronunciationCsv,
  pronunciationHtml,
  quoteCardsHtml,
  quoteCardsText,
  shortsCsv,
  shortsHtml,
  shotListCsv,
  shotListHtml,
  translationCaptionsText,
} from './deliverableExports'
import {
  DEFAULT_PUBLISH_CHROME,
  DEFAULT_PUBLISH_LANGUAGE,
  deliverySectionTitle,
  formatChromeTemplate,
  inCalendar,
  localizeDigits,
  type PublishChrome,
  type PublishLanguage,
} from './publishChrome'
import {
  preflightProductionInputs,
  validateProductionPacketRegistry,
  type DeliverableSetDefinition,
  type ProductionArtifactDefinition,
  type ProductionPacketRegistry,
} from './deliverables'
import { materialCredit, openPromises, type Section, type StudioDocument } from './document'
import { type DocTakes, type Take } from './takes'
import { isLabelledTake, sectionOptions } from './takeOptions'
import { hasKeyedStrings, isSpokenSurface, type Format } from './types'
import { slugify } from './exportPresets'
import { toAutocue, toMarkdown } from './textExports'
import { partTitle, runOfShowCsv, runOfShowHtml } from './runOfShowFile'
import { handoffNoteOf } from './handoffNotes'
import { wordingRulesOf, type ActiveConstraint, type ConstraintId } from './craftInstruments'
// Read directly, not through `document.ts`'s `documentTranslations` wrapper: this file
// already reads every other document field it needs straight off `StudioDocument`, and
// `translationsOf` accepts the same shape (B10, ADR 0106).
import { translationsOf } from './translations'
import { sourcesTable } from './sourcesTable'
import { findSourceNeeds } from './sourcesOfLines'

/* ---- the recipe: what a handoff folder holds (shapes only; the DATA is a pack) --- */

/** Whether an item is the work being handed over, or the writer's own material. */
export type PublishNature = 'out' | 'internal'

export interface PublishFile {
  /** Names a serializer in `PUBLISH_SERIALIZERS`. Never shown to the writer. */
  artifactId: string
  /** The leaf name inside the item's folder. ASCII, by the pack's own rule. */
  filename: string
  /**
   * An optional folder ONE level inside the item's own `PublishItem.folder` — e.g.
   * `shot-list` inside `03-deliverables`, so the archive holds
   * `03-deliverables/shot-list/{slug}-shot-list.csv` (ADR 0086). Data, not code (ADR
   * 0002): the recipe says which artifact lands in which subfolder, so a different
   * project type's recipe can group its own files differently, or not at all. Absent
   * means the file sits directly in `item.folder`, exactly as before — that is why
   * `editor-handoff.html` (the folder's front door) declares none.
   */
  subfolder?: string
  /**
   * What THIS one file is, shown beside it on the index page (ADR 0099). Optional,
   * because most items hold one file and the item's own `note` already says what it
   * is — this exists for the items that hold several: `PublishItem.note` describes the
   * GROUP ("Title options, thumbnail words, the description…"), which reads correctly
   * once per item but is meaningless repeated identically against six unrelated leaf
   * names. RO-Crate and BagIt both describe a package at the FILE level, never the
   * group, for exactly this reason (`research/archival-package-manifests-and-multilingual-html.md`).
   * Absent falls back to `item.note`, so every recipe that never sets this is
   * byte-for-byte unchanged on the index page.
   */
  note?: string
  /**
   * The Arabic term for THIS FILE, carried ALONGSIDE `filename` rather than replacing
   * it (ADR 0107, owner directive — overrides the ASCII-only entry-name rule `filename`'s
   * own doc comment states, for an ARABIC delivery only). `filename` stays the ASCII
   * machinery key `PUBLISH_SERIALIZERS`/the engine's `safeLeafFilename` guard reads;
   * `arabicName` is read only by `localizedLeaf` below, and only when the packet's own
   * delivery language is RTL, to build a BILINGUAL leaf name — `قائمة-اللقطات-shot-list.csv`
   * — Arabic term first (the packet's own reading direction leads), a hyphen, then the
   * English word, which stays as the always-ASCII fallback (`docs/studio/research/
   * arabic-video-production-naming-conventions.md`'s own zip-encoding findings: keeping
   * an ASCII half means the name still reads if a recipient's unzip tool mangles the
   * Arabic). Populated only by a translated overlay (`publishRecipeVocab.ts`'s
   * `publishRecipeFor`); absent for every English/uncatalogued recipe, so this field
   * changes nothing about the byte-identical English path.
   */
  arabicName?: string
  /**
   * The Arabic term for THIS FILE's `subfolder`, carried the same way `arabicName`
   * carries one for `filename` — a SEPARATE field because `subfolder` is a plain string,
   * not a `PublishFolder` object with its own `arabicName` slot, and two files sharing
   * one subfolder (`shot-list.csv`/`shot-list.html`, both `subfolder: 'shot-list'`) both
   * carry the SAME term so the two land in the one decorated folder, not two differently-
   * named ones. Absent means the subfolder segment stays English, exactly like `subfolder`
   * itself when unset.
   */
  subfolderArabicName?: string
  /**
   * Set on a file the project type's own parts make and core has no serializer for, like the sheet a
   * guest is sent (ADR 0238). The caller gives it in `PublishContext.made`.
   */
  made?: true
}

/**
 * Whether an item belongs to ONE DOCUMENT or to the whole JOB (ADR 0037).
 *
 * Almost everything is a document's: its script, its packaging, its shot list. The
 * BRIEF is not — it belongs to the project now, one idea for the video and everything
 * cut from it — so handing off two documents must not put two identical `brief.txt`
 * files in the folder, nor say twice that one brief is being held back. A job item is
 * built once, from the first chosen document, and sits at the archive's root.
 *
 * Absent means `document`, so every existing item is unchanged.
 */
export type PublishScope = 'job' | 'document'

export interface PublishItem {
  id: string
  label: string
  note: string
  /** Which folder it lands in, by `PublishFolder.name`. */
  folder: string
  nature: PublishNature
  /** Whose material it is. Absent means the document's. */
  scope?: PublishScope
  files: readonly PublishFile[]
}

/** True for an item that belongs to the whole job rather than to one document. */
export function isJobScoped(item: PublishItem): boolean {
  return item.scope === 'job'
}

export interface PublishFolder {
  name: string
  label: string
  /**
   * The Arabic term for this folder, carried ALONGSIDE `name` (ADR 0107) — `name` stays
   * the machinery key `folderOf`/`publishItemsInFolder` key off; `arabicName` is read
   * only by `localizedFolderSegment` below, and only for an RTL delivery, to build the
   * numbered folder's bilingual form: `03-التسليمات-deliverables` (the number leads for
   * sort order, then the Arabic term, then the English word). Populated only by a
   * translated overlay; absent for English, so this field changes nothing about the
   * byte-identical English path.
   */
  arabicName?: string
}

export interface PublishRecipe {
  /** Also the deliverable-set id the Format declares (ADR 0021). */
  id: string
  label: string
  blurb: string
  folders: readonly PublishFolder[]
  items: readonly PublishItem[]
  /** What this recipe cannot include at all, and why — stated, never silent. */
  neverIncluded: readonly { label: string; reason: string }[]
  /**
   * Named PRESETS of `items` above — pack DATA (ADR 0002), never a hardcoded control.
   * Each one PRE-FILLS the writer's tick-list with one recipient's named subset; it is
   * a starting point, not a lock, so any box can still be hand-toggled afterward.
   *
   * Transcribes film/TV post-production TURNOVER practice: editorial hands each
   * downstream department (sound, color, VFX) a different NAMED SUBSET of one cut,
   * never a new file type (P8 item 4, FILM-009, ADR 0103;
   * `research/film-post-production-turnover-packages.md`, checked 2026-08-23).
   *
   * Optional, and absent means exactly what shipped before this field existed: a
   * recipe with no presets renders no preset row at all.
   */
  turnoverPresets?: readonly { id: string; label: string; itemIds: readonly string[] }[]
  /**
   * THE NOTE THAT GOES OUT WITH EACH SECTION (ADR 0195) — declared here, on the recipe,
   * because the note exists for the hand-off: a copy deck's per-page notes column is
   * read by the designer and the developer building from the deck, never kept by the
   * writer (`research/copywriting-deliverables-and-tools.md` §1). A recipe that declares
   * none has no such field anywhere in the studio, which is how availability stays DATA
   * per production kind (ADR 0002) rather than a control every project grows.
   *
   * The words live here for the same reason every other recipe word does: they reach the
   * writer's own control AND the delivered files, so they are localised in one place
   * (`publishRecipeVocab.ts`).
   */
  sectionNote?: {
    /** What the card and the delivered heading are called. */
    label: string
    /** One honest sentence under the control. */
    blurb: string
    /** The empty field's placeholder. */
    hint: string
  }
  /**
   * WHAT THIS PRODUCTION KIND WANTS LOOKED AT BEFORE IT GOES (ADR 0195, roadmap M12) —
   * named checks the report below runs IN ADDITION to the engine's own preflight.
   *
   * Declared, never hardcoded: the video recipe names none and its report is byte-for-
   * byte what it always was. Every one of them is a plain statement of a fact the writer
   * can act on, and NONE of them refuses anything — `wouldRefuse` is still decided by
   * the engine alone (ADR 0004; ADR 0088's own "never a score, never a gate").
   */
  handoffChecks?: readonly PublishCheckSpec[]
  /**
   * Whether this recipe's index page carries THE VERSION PANEL (ADR 0198) — the saved
   * version the folder was handed off at, the writer's note on it, and the plain counts
   * against the version before.
   *
   * DATA per project type, never a hardcoded surface (ADR 0002, CLAUDE.md's
   * availability rule): the copy deck declares it because a client reads a deck as one
   * of several rounds and asks which round this is; the video packet declares nothing,
   * so every packet it has ever produced stays byte-identical.
   *
   * Absent means no panel.
   */
  versionPanel?: boolean
  /**
   * Set where a folder is of ONE document, the one that is open, and never of the whole job: a
   * podcast's episode (ADR 0238). A document whose Format does not declare this recipe's set (the
   * show's ideas, its questions, its template) has none, and `whyNot` says so. The folder and its
   * files are named by the project and the document, so two episodes' never share a name.
   */
  oneDocument?: { whyNot: string }
  /** The order of the folders, for the index page, where it is not the video's
   *  (`PublishChrome.index.namingRule`). */
  folderOrder?: string
}

/**
 * One declared pre-hand-off check. Each reads only what the document and the pack
 * already hold, and each is skipped in silence when the document's Format has nothing
 * for it to read — the two-sided declaration ADR 0169 established, so a check declared
 * for a deck says nothing about a Newsletter that has no such part.
 */
export type PublishCheckSpec =
  /** A section that exists and has no words in it. */
  | { readonly id: 'empty-section' }
  /**
   * A part the Format declares that this document has no section for at all. Names the
   * roles by `Format.structureTemplate`'s own ids, so the sentence uses the pack's own
   * label for the part and a Format without that role is skipped. With `beside`, only a
   * document that has something written in that part: a picture's alt text (ADR 0258).
   */
  | { readonly id: 'missing-part'; readonly roleIds: readonly string[]; readonly beside?: string }
  /** A named brief line with nothing written in it. */
  | { readonly id: 'empty-brief-field'; readonly fieldIds: readonly string[] }
  /** A promise set up in the writing and not paid off. */
  | { readonly id: 'open-promise' }
  /** Words left in square brackets, the copywriter's mark for what is still to come: “[price]”. */
  | { readonly id: 'in-brackets' }
  /** A string longer than the room it was given (`room.ts`), in any of its languages. */
  | { readonly id: 'over-room' }

/* ---- what a publish serializer is handed --------------------------------------- */

/**
 * Everything a publish serializer may read. `document` is the writer's work; the rest
 * is pack CONFIGURATION passed in so core still imports no pack.
 */
export interface PublishContext {
  document: StudioDocument
  /**
   * The document as typed, where `document` shows its numbers another way (ADR 0257 VD-19): what
   * the packaging files, a translation's captions and a string's key are read from. Absent, the two
   * are one.
   */
  typed?: StudioDocument
  labels: DeliverableExportLabels
  /** How a section's spoken length is measured, for the chapter list (ADR 0024). */
  chapterClock: ChapterClock
  /** The brief's fields in pack order, so `brief.txt` reads as the Brief node does: the screen's
   *  name for each, and the file's, with what a set answer is called in it (its id is what is kept). */
  briefFields: readonly { id: string; label: string; written?: string; answers?: Readonly<Record<string, string>> }[]
  /**
   * The JOB'S brief (ADR 0037 §1). Passed in like `labels` and `chapterClock` rather
   * than read off the document, because it belongs to the PROJECT now and a serializer
   * is handed one document. Absent falls back to the document's own record, which is
   * exactly the read-forward rule and what a project written before the move still has.
   */
  brief?: Brief
  /**
   * The project's own names and terms (ADR 0186) — passed in exactly like `brief` above,
   * and for the same reason: the record belongs to the PROJECT and a serializer is handed
   * one document. Absent means this project has none, which is every project written
   * before the list existed.
   */
  ownWords?: readonly LexiconEntry[]
  /**
   * The document's Format, for the one thing a serializer cannot derive from the
   * document alone: the pace a marked Short's estimated duration is counted at
   * (ADR 0030). Null when the Format is unknown, which falls back to the labelled
   * default rather than to a made-up number.
   */
  format: Format | null
  /**
   * The writer's own studio-wide pace (`pace.ts`, N6), so a handed-off file counts at
   * the same speed the screen it was read on did. Passed in like `labels` and
   * `chapterClock` rather than declared as a packet INPUT, for the same reason those
   * are not: it is configuration the caller resolves, not part of the writer's work.
   * Absent means the Format's own labelled clock, exactly as before.
   */
  pace?: PaceDefaults
  /**
   * The packet's own DELIVERY LANGUAGE (ADR 0101) — a fact about the CHROME the studio
   * itself writes (column headers, standing sentences, the index page), never about the
   * writer's own words. Absent means English, exactly as every packet shipped before
   * this field existed.
   */
  language?: PublishLanguage
  /**
   * The chrome string catalog RESOLVED for `language` (ADR 0101) — pack data
   * (`packages/packs/src/publishChrome.ts`'s `publishChromeFor`), passed in like
   * `labels` rather than looked up here, because core imports no pack. Absent means
   * `DEFAULT_PUBLISH_CHROME` (English), so a caller that never mentions localization at
   * all keeps getting the exact bytes it always has.
   */
  chrome?: PublishChrome
  /**
   * The document's own takes (ADR 0194), for the one file that prints the road not
   * taken. Passed in like `labels` and `brief` rather than read off the document,
   * because takes are filed beside a document rather than inside it. Absent means the
   * caller has none to give, and the options file simply does not appear — which is
   * exactly what every packet written before this field existed still gets.
   */
  takes?: DocTakes
  /**
   * The recipe's own `sectionNote` declaration, resolved for the packet's language and
   * passed in like `labels` and `chrome` (ADR 0195). Absent means this production kind
   * declares no per-section note, and every file it writes is byte-identical to what it
   * shipped before the field existed — which is what keeps the video packet untouched.
   */
  sectionNote?: { label: string }
  /**
   * The project's prep sheet as a page (`prepSheetHtml`, ADR 0257 VD-20), without what the writer's
   * other projects say: that is theirs, and no folder carries it. The caller makes it, because the
   * sheet is fetched on its own. Absent or empty where there is none.
   */
  prepSheet?: string
  /** The project's own rules for its words (ADR 0227, ADR 0257 VD-17). Absent where there are none. */
  jobConstraints?: readonly ActiveConstraint[]
  /** The files the project type's own parts made (`PublishFile.made`). */
  made?: PublishMade
}

/** What a project type's own parts put in the folder, by artifact id: a file's words or its bytes, or
 *  why it has none where that is not that nothing is written. */
export interface PublishMade {
  files: Readonly<Record<string, string | Uint8Array>>
  why?: Readonly<Record<string, string>>
  /** The same for one document of several, by its id: a carousel's own slides (ADR 0258). */
  of?: Readonly<Record<string, Omit<PublishMade, 'of'>>>
}

/** What was made for one of the folder's documents, with what was made for them all. */
export function madeFor(made: PublishMade | undefined, documentId: string): PublishMade | undefined {
  const own = made?.of?.[documentId]
  return own ? { files: { ...made?.files, ...own.files }, why: { ...made?.why, ...own.why } } : made
}

type PublishSerializer = (context: PublishContext) => string

/**
 * The clock every timed file in this packet reads, derived ONCE per serializer call from
 * what the context already carries (ADR 0172).
 *
 * Absent when this document's Format is not spoken: a Newsletter, a Thread or an Article
 * is read silently, so it has no running time for a shot, a lower third or a quote card to
 * sit on, and a timecode there would be invented (ADR 0081's own gate, ADR 0004). The
 * serializers read an absent clock as "print no Start/End columns at all", which is why a
 * text Format's on-screen-text file is byte-identical to what it always shipped.
 *
 * This function is the fix for the defect that named this ADR. `handoffSpans` used to live
 * in `apps/studio/src/pages/editor/preview.ts`, which core cannot import, so every call
 * below passed `undefined` and the packet's shot list shipped two empty columns while the
 * Deliverables node's own download button — the ONE caller that could reach the deriver —
 * filled them in. The deriver moved to `derivedSpans.ts`; this reads it.
 */
function spansFor(context: PublishContext): HandoffSpans | undefined {
  if (!isSpokenSurface(context.format)) return undefined
  return handoffSpans(
    context.document,
    context.format,
    context.pace,
    context.labels.defaultGraphicHoldSeconds,
  )
}

/** The dubbing script a folder carries (ADR 0257 VD-14): once the script is in a second language, for
 *  words somebody says out loud. */
function dubbingFor({ document, format, pace, language, labels }: PublishContext): { script: DubbingScript; options: DubbingFileOptions } | null {
  if (!labels.dubbing || !isSpokenSurface(format) || translationsOf(document).length === 0) return null
  return { script: dubbingScript(document, format, pace, labels.translationCode), options: { words: labels.dubbing, format, language } }
}

/**
 * One row per written section, keyed for the person implementing the copy (ADR 0195).
 *
 * A section with nothing written in it is not a row: an empty string with a key is
 * something to implement, and there is nothing there to implement.
 */
/**
 * `sectionTitle` is the delivery's own reading of a section's title (ADR 0219): a title
 * still carrying the studio's seeded English label comes back in the packet's language,
 * and a title the writer typed comes back untouched. The KEY is built from the ENGLISH
 * title regardless, for a part an Arabic page started too (`Format.structureIn`, C9-13) — a key is an identifier somebody types into their own code, and the
 * chrome catalog already says the key is never translated, so an Arabic delivery and an
 * English one of the same document carry the same keys and differ only in the column a
 * person reads.
 */
function copyStringRows(
  document: StudioDocument,
  format?: Format | null,
  sectionTitle: (section: Section) => string = (section) => section.title,
  typed: StudioDocument = document,
): readonly { id: string; key: string; section: string; copy: string; note: string }[] {
  // A Format whose titles ARE keys (ADR 0212) takes each one verbatim, and its SECTION
  // column carries the slot's label — the kind of control this string lives in — because
  // repeating the key there would say nothing. Everything else is unchanged, including
  // the clash suffix: two sections given the same key both go out, in the writer's own
  // order, where the developer can see the clash rather than losing one of them.
  const keyed = hasKeyedStrings(format)
  const documentKey = slugify(typed.title) || 'document'
  const used = new Map<string, number>()
  const rows: { id: string; key: string; section: string; copy: string; note: string }[] = []
  for (const [index, section] of document.sections.entries()) {
    const copy = section.body.trim()
    if (!copy) continue
    const title = (typed.sections[index] ?? section).title.trim()
    const slot = format?.structureTemplate.find((entry) => entry.role === section.role)
    // A part the studio started in another language, by its heading or its job's word.
    const started = title && Object.values(format?.structureIn ?? {}).flat().some((part) => part.role === section.role && [part.title, part.word].includes(title))
    // Where the writer minted the key, the stem IS what they typed — not slugified and
    // not prefixed with the document, because both rewrite a name the developer is
    // already using. Everything after this line is the same for both kinds, the clash
    // suffix included: two sections given one key would collapse into a single entry in
    // the flat map below, and losing a written string out of a hand-off file is worse
    // than a suffixed key the CSV shows the writer beside its twin.
    const stem = keyed
      ? title || slugify(section.role ?? '') || 'section'
      : slugify(started ? (slot?.label ?? 'section') : title)
    const seen = used.get(stem) ?? 0
    used.set(stem, seen + 1)
    const suffix = seen > 0 ? `-${seen + 1}` : ''
    rows.push({
      id: section.id,
      key: keyed ? `${stem}${suffix}` : `${documentKey}.${stem}${suffix}`,
      // For a keyed Format this column is the SLOT — the kind of control the string
      // lives in — because the title is the key and repeating it here says nothing.
      section: keyed
        ? sectionTitle({ ...section, title: slot?.label ?? '' })
        : sectionTitle(section).trim(),
      copy,
      note: handoffNoteOf(section),
    })
  }
  return rows
}

/* Emptiness, judged on the DATA rather than on the serialized bytes. */

function hasScreenNotes(document: StudioDocument, kind: 'lower-third' | 'quote-card'): boolean {
  return screenNotesOfKind(deliverablesOf(document), kind).length > 0
}

function hasTerms(document: StudioDocument): boolean {
  return (deliverablesOf(document).terms ?? []).some(
    (term) => term.term.trim().length > 0 || term.respelling.trim().length > 0,
  )
}

function hasShorts(document: StudioDocument): boolean {
  return document.sections.some((section) => section.reel === true)
}

/**
 * ADR 0081 wrote `isSpokenSurface` here. It now lives in `types.ts`, beside the
 * `EditorSurface` enum it reads, because two files this one IMPORTS need the same
 * predicate and cannot read it back without a cycle (ADR 0156, ADR 0169). Re-exported
 * from its old home so every existing `import { isSpokenSurface } from './publish'`
 * still resolves and there is still exactly one implementation.
 */
export { isSpokenSurface }

/** The chosen candidate first, then the rest — a list somebody can act on. Under them, the ones
 *  marked for the A/B test, ready to paste one by one: the chosen one first, since a test nobody
 *  wins leaves the first it was given (ADR 0257 VD-12). */
function candidateLines(
  chrome: PublishChrome,
  options: readonly PackagingOption[],
  primaryId: string | undefined,
): string {
  const written = options.filter((option) => option.text.trim().length > 0)
  if (written.length === 0) return ''
  const chosen = written.filter((option) => option.id === primaryId)
  const rest = written.filter((option) => option.id !== primaryId)
  const test = [...chosen, ...rest].filter((option) => option.test)
  return [
    ...chosen.map((option) => `${chrome.packaging.chosenPrefix}${option.text.trim()}`),
    ...rest.map((option) => `${chrome.packaging.alsoConsideredPrefix}${option.text.trim()}`),
    ...(test.length > 0 ? ['', chrome.packaging.testHeading, ...test.map((option) => option.text.trim())] : []),
  ].join('\n')
}

const tableOfSources = ({ document, chrome, language, format }: PublishContext) =>
  sourcesTable(document, { chrome: chrome ?? DEFAULT_PUBLISH_CHROME, language: language ?? DEFAULT_PUBLISH_LANGUAGE, format })

/**
 * The serializers, by artifact id. Every one of them is a function of the context and
 * nothing else — no clock, no DOM, no store — so the same document always produces
 * the same bytes, which is what makes the engine's output digests mean anything.
 *
 * Most of them are the exports the studio ALREADY had. Publish does not re-serialize
 * anything: it names the existing serializer and renames the file, because the file
 * inside `01-script/` wants to be `teleprompter.txt`, not `my-video-teleprompter.txt`.
 */
export const PUBLISH_SERIALIZERS: Readonly<Record<string, PublishSerializer>> = {
  // ---- the script ---------------------------------------------------------------
  //
  // The teleprompter file is FORMAT-TRUE (C-082, ADR 0081): `toAutocue` produces
  // one-thought-per-line cueing meant to be READ ALOUD off a prompter, which is
  // meaningless for a Newsletter/Thread/Article that is never read aloud. Gated on
  // `isSpokenSurface`, not on any per-format list — a Newsletter/Thread/Article
  // context leaves this file out (empty content), while `master.md` two lines below
  // still ships for every Format, so the `script` item never goes fully empty.
  'publish.script.teleprompter': ({ document, format, language }) =>
    isSpokenSurface(format) ? toAutocue(document, format?.partsInLanguage && { sectionTitle: (section) => partTitle(section, format, language) }) : '',
  // Format-neutral, and correctly universal (confirmed by the C-082 grounding pass):
  // every Format gets its own manuscript back as plain Markdown, unchanged.
  // The section HEADINGS follow the packet's language too (ADR 0219) — `master.md` is
  // the whole hand-off for a campaign document, and it printed the same seeded English
  // role words the copy deck's Section column did.
  'publish.script.master': ({ document, sectionNote, format, language }) =>
    toMarkdown(document, {
      sectionNote,
      sectionTitle: (section) => (format?.partsInLanguage ? partTitle : deliverySectionTitle)(section, format, language),
    }),
  // NOT `toScriptWithSources` — and this is a decision, not an oversight.
  //
  // That export appends each material's TITLE, SOURCE **and BODY**, and the body is
  // the writer's own working notes about a source. In File ▸ Export that is fine: the
  // writer is exporting to themselves. Here it would put the notes into a folder going
  // to somebody else while the Research item sits unticked two rows below, which would
  // make the whole promise a lie. So the publish variant credits the sources and stops:
  // title and where it came from, through the same `sourceLines` the description's
  // sources block already uses — which also drops a material that has only a body,
  // because a line of quoted research is not a source credit. The existing export is
  // untouched.
  'publish.script.sources': ({ document }) => {
    const sources = sourceLines(document.materials ?? [])
    return sources ? `${toMarkdown(document)}\n## Sources\n\n${sources}\n` : ''
  },
  // What each line rests on, for a fact-checker (ADR 0257 VD-15): nothing where the script has
  // neither a linked line nor one marked as needing a source.
  'publish.script.sources-table-csv': (context) => {
    const table = tableOfSources(context)
    return table ? toCsv([table.header, ...table.rows]) : ''
  },
  'publish.script.sources-table-html': (context) => {
    const table = tableOfSources(context)
    if (!table) return ''
    const { pageTitle, note } = (context.chrome ?? DEFAULT_PUBLISH_CHROME).sourcesTable
    return tablePage({ documentTitle: context.document.title, pageTitle, note, language: context.language, ...table })
  },

  // ---- an episode's run of show (ADR 0238) ----------------------------------------
  'publish.run-of-show-csv': (context) => runOfShowCsv(context),
  'publish.run-of-show-html': (context) => runOfShowHtml(context),

  // ---- the copy as keyed strings (ADR 0195) -------------------------------------
  //
  // The form the person IMPLEMENTING copy actually consumes: a stable key beside each
  // string, exported for engineering. It is transcribed from Ditto's shipped "Dev IDs"
  // — every text component carries a stable key for hand-off
  // (`research/copywriting-deliverables-and-tools.md` §2.3, checked 2026-09-03) — and it
  // is what makes a developer's turnover package a different SUBSET rather than the same
  // files under a second name (ADR 0103).
  //
  // The key is DERIVED from the writing, never minted: the document title and the
  // section title, slugified, with a numeral appended only when two sections in one
  // document share a title. So it is readable, deterministic, and stable exactly as long
  // as those titles are — which the CSV's own note says out loud rather than implying a
  // permanence the studio cannot promise. The section id is deliberately not used: a
  // UUID is stable and unreadable, and nobody types one into a template.
  //
  // WITH ONE EXCEPTION, and it is the better case (ADR 0212). A Format that declares
  // `keyedStrings` says its section titles ARE keys — the writer typed
  // `cart.checkout` as the heading, meaning it. There the key is taken VERBATIM: not
  // slugified, and not prefixed with the document, because both would rewrite something
  // the writer chose and the developer is already using. The derivation above exists
  // because ordinary prose has no key to read; where the writer has minted one, the
  // studio's own is the worse answer, and this is the same file's own rule about never
  // inventing what the writing already says.
  'publish.copy.strings-csv': (context) => {
    const rows = copyStringRows(
      context.document,
      context.format,
      (section) => deliverySectionTitle(section, context.format, context.language),
      context.typed,
    )
    if (rows.length === 0) return ''
    const chrome = context.chrome ?? DEFAULT_PUBLISH_CHROME
    const words = chrome.copyStrings
    // A column for each language the strings are translated into, beside the copy, as a
    // localization sheet has them.
    const languages = translatedStrings(context.typed ?? context.document)
    // The room each has, where any has one, and beside it how much is over, and in which language.
    const rooms = new Map(roomsOf(context.document, context.format))
    const over = (row: { id: string; copy: string }) => {
      const room = rooms.get(row.id)
      if (room === undefined) return ''
      const written = [{ name: '', text: row.copy }, ...languages.map(({ language, sections }) => ({ name: language, text: sections[row.id] ?? '' }))]
      return written.flatMap(({ name, text }) => (overRoom(text, room) > 0 ? [`${name} ${overRoom(text, room)}`.trim()] : [])).join(' · ')
    }
    return toCsv([
      [words.keyHeader, words.sectionHeader, words.copyHeader, ...languages.map(({ language }) => language || chrome.quoteCards.translationHeader), ...(rooms.size > 0 ? [words.roomHeader, words.overHeader] : []), words.noteHeader],
      ...rows.map((row) => [row.key, row.section, row.copy, ...languages.map(({ sections }) => (sections[row.id] ?? '').trim()), ...(rooms.size > 0 ? [String(rooms.get(row.id) ?? ''), over(row)] : []), row.note]),
    ])
  },
  'publish.copy.strings-json': (context) => {
    const rows = copyStringRows(context.document, context.format, undefined, context.typed)
    if (rows.length === 0) return ''
    // A flat key-to-string map, which is the shape every localization file already has;
    // the note and the section title are not in it, because a string file holds strings.
    // They are in the CSV beside it, which is the sheet a person reads.
    return `${JSON.stringify(
      Object.fromEntries(rows.map((row) => [row.key, row.copy])),
      null,
      2,
    )}\n`
  },

  // The as-recorded and translated TRANSCRIPTS that used to live here are CUT
  // (de-personalization #6): what was actually said is a post-production record, out of
  // place in a pre-production tool. Translations of the script now live per-section and
  // reach a recipient as the script's own caption draft in each language (the Captions
  // deliverable) — a packet folder of per-language caption files is a named, deferred
  // packet-revision pass (ADR 0008), not smuggled into this cut.

  // ---- packaging (ADR 0024's own records and derivations) ---------------------
  'publish.packaging.titles': ({ document, chrome }) => {
    const packaging = packagingOf(document)
    return candidateLines(chrome ?? DEFAULT_PUBLISH_CHROME, packaging.titles, packaging.primaryTitleId)
  },
  'publish.packaging.thumbnail-text': ({ document, chrome }) => {
    const packaging = packagingOf(document)
    return candidateLines(
      chrome ?? DEFAULT_PUBLISH_CHROME,
      packaging.thumbnailTexts,
      packaging.primaryThumbnailTextId,
    )
  },
  // Chapters and the description ship CROSS-REFERENCED (C-083.5): YouTube's own
  // chapter mechanism reads a chapter list pasted directly into the video description
  // (first stamp `00:00`, ascending — support.google.com/youtube) — a standalone
  // `chapters.txt` does nothing on its own. Reuses `appendToDescription`, the SAME
  // idempotent seam the "Add the chapters" button in Packaging already calls, and the
  // SAME `chapterLines` block it writes, so a writer who already clicked the button
  // sees the packet's `description.txt` unchanged (the block is already there), and a
  // writer who forgot still hands off a description YouTube can read as chapters. The
  // writer's own live `packaging.description` field is never touched — only this
  // packet FILE gains the derived block, the same way `publish.packaging.chapters`
  // already appends its own derived basis sentence without touching any writer field.
  // Gated the same way the chapters file itself is (C-082, ADR 0081): a chapter list
  // counted at a spoken pace is meaningless for a silently-read Newsletter/Thread/
  // Article, so its description ships as the writer wrote it, unchanged.
  'publish.packaging.description': ({ document: shown, typed: document = shown, chapterClock, format }) => {
    const packaging = packagingOf(document)
    if (!isSpokenSurface(format)) return packaging.description
    const chapters = derivedChapters(document, chapterClock, packaging.chapterLabels)
    return appendToDescription(packaging.description, chapterLines(chapters))
  },
  'publish.packaging.tags': ({ document }) => packagingOf(document).tags,
  'publish.packaging.pinned-comment': ({ document }) => packagingOf(document).pinnedComment,
  'publish.packaging.chapters': ({ document: shown, typed: document = shown, chapterClock, format, pace, chrome }) => {
    // FORMAT-TRUE (C-082, ADR 0081): a chapter list counts at a SPOKEN pace
    // (`chapterClock.speakingWpm`) — nonsensical for a silently-read Newsletter/
    // Thread/Article, which carry `tempoSource: READING_PACE_SOURCE`, not a speaking
    // rate. Gated the same way as the teleprompter file above.
    if (!isSpokenSurface(format)) return ''
    const packaging = packagingOf(document)
    const chapters = derivedChapters(document, chapterClock, packaging.chapterLabels)
    const lines = chapterLines(chapters)
    // The file says what the times ARE, because a chapter list handed on without that
    // sentence reads as a measurement of a recording that does not exist yet. The basis
    // clause is the SAME sentence the status bar and Packaging state (ADR 0042 §1/§3) —
    // it also carries the Arabic caution when this script gates it (ADR 0042 §2), and
    // stays English regardless of the packet's OWN delivery language (assessment §1d,
    // ADR 0101) — it is shared with in-app surfaces this pass does not touch.
    const basis = paceBasis(document, format, pace).sentence
    return lines
      ? `${lines}\n\n${formatChromeTemplate((chrome ?? DEFAULT_PUBLISH_CHROME).packaging.chaptersTrailerTemplate, { basis })}`
      : ''
  },

  // ---- the teaser post (ADR 0144 addendum, §A19, register row 58) -------------
  //
  // Two labelled blocks, the SAME shape `publish.internal.brief` already writes for a
  // labelled field ("Picture\n<words>", a blank line, "Caption\n<words>") — nothing new
  // invented, in the packet's language. The premiere moment is read back from Packaging, through the SAME
  // reader-facing sentence the teaser page itself reads it through (`premiereTimeText`)
  // — never a second date formatter, and never printed at all when no premiere is set.
  // Blank when the writer has written neither field, so the packet leaves the file out
  // entirely rather than handing over an empty stub.
  'publish.deliverables.teaser': ({ document, language = DEFAULT_PUBLISH_LANGUAGE, chrome = DEFAULT_PUBLISH_CHROME }) => {
    const plan = teaserPlanOf(deliverablesOf(document))
    const own = chrome.teaser
    const blocks = [
      plan.picture.trim() ? `${own.picture}\n${plan.picture.trim()}` : '',
      plan.caption.trim() ? `${own.caption}\n${plan.caption.trim()}` : '',
    ].filter((block) => block.length > 0)
    if (blocks.length === 0) return ''
    const { premiereAt } = packagingOf(document)
    const words = localizeDigits(premiereTimeText(premiereAt, language.code === 'ar'), language)
    const premiere = words && inCalendar(words, new Date(premiereAt ?? ''), language, true)
    const body = blocks.join('\n\n')
    return premiere ? `${body}\n\n${own.premiere}: ${premiere}\n` : `${body}\n`
  },

  // ---- what the edit needs (ADR 0025's own serializers, unchanged) ------------
  //
  // Each of these is the shipped serializer with ONE thing added: a list with no rows
  // in it produces NOTHING rather than a header line or an empty page. A CSV holding
  // only its column names is the shape that reads, to a recipient, as "the writer had
  // nothing to say here" — and it is indistinguishable from a bug. An absent file
  // says the same thing without the ambiguity, and the index page names it as absent.
  'publish.deliverables.handoff': (context) =>
    editorHandoffHtml(
      context.document,
      context.labels,
      context.format,
      context.language,
      context.chrome,
      spansFor(context),
      context.sectionNote,
      context.ownWords ?? [],
    ).content,
  // FORMAT-TRUE (C-082, ADR 0081): a shot list — what is on screen, what kind of
  // footage, where it comes from — is meaningless for a Newsletter/Thread/Article,
  // which has no camera. Beyond that it ships only when the script actually HAS shot
  // rows. Its rows are writer-marked passages since the ADR 0025 addendum, so the old
  // "one row per SECTION" gate (`sections.length > 0`) shipped a headed, row-less CSV
  // for a video script with sections but no marked passages — the empty-file ambiguity
  // every sibling list already avoids (B11, closed by ADR 0105). Gated on real rows
  // now, the same way `hasScreenNotes`/`hasShorts`/`hasTerms` gate their own siblings.
  // Every one of the six below is handed `spansFor(context)` — the ONE clock (ADR 0172).
  // Before it they were handed nothing: the shot list printed two empty columns and the
  // other four printed no time at all, in the packet the writer actually sends.
  'publish.deliverables.shot-list-csv': (context) =>
    isSpokenSurface(context.format) &&
    shotListRows(context.document, deliverablesOf(context.document)).length > 0
      ? shotListCsv(context.document, context.labels, spansFor(context), context.language, context.chrome)
          .content
      : '',
  'publish.deliverables.shot-list-html': (context) =>
    isSpokenSurface(context.format) &&
    shotListRows(context.document, deliverablesOf(context.document)).length > 0
      ? shotListHtml(context.document, context.labels, spansFor(context), context.language, context.chrome)
          .content
      : '',
  'publish.deliverables.on-screen-text-csv': (context) =>
    hasScreenNotes(context.document, 'lower-third')
      ? onScreenTextCsv(context.document, context.labels, context.language, context.chrome, spansFor(context))
          .content
      : '',
  'publish.deliverables.on-screen-text-html': (context) =>
    hasScreenNotes(context.document, 'lower-third')
      ? onScreenTextHtml(context.document, context.labels, context.language, context.chrome, spansFor(context))
          .content
      : '',
  'publish.deliverables.quote-cards-txt': (context) =>
    hasScreenNotes(context.document, 'quote-card')
      ? quoteCardsText(context.document, context.labels, context.language, context.chrome, spansFor(context))
          .content
      : '',
  'publish.deliverables.quote-cards-html': (context) =>
    hasScreenNotes(context.document, 'quote-card')
      ? quoteCardsHtml(context.document, context.labels, context.language, context.chrome, spansFor(context))
          .content
      : '',
  // FORMAT-TRUE (ADR 0156, correcting ADR 0081's own "captions are format-neutral" line):
  // a caption draft is the SCRIPT split the way captions are split, for words somebody
  // will say out loud. A Newsletter/Thread/Article is read silently and has none, which
  // the pack already says in the only other place captions are offered — `shipPresets`
  // lists `export.captions-srt` for the two teleprompter Formats and for neither text one
  // (`packages/packs/src/formats.ts`). The packet said the opposite until this gate.
  'publish.deliverables.captions': ({ document, labels, format, chrome }) =>
    isSpokenSurface(format) ? captionsText(document, labels, chrome).content : '',
  'publish.deliverables.dubbing-script': (context) => {
    const dubbing = dubbingFor(context)
    return dubbing ? dubbingCsv(context.document, dubbing.script, dubbing.options).content : ''
  },
  'publish.deliverables.pronunciation-csv': ({ document, chrome }) =>
    hasTerms(document) ? pronunciationCsv(document, chrome).content : '',
  'publish.deliverables.pronunciation-html': ({ document, language, chrome }) =>
    hasTerms(document) ? pronunciationHtml(document, language, chrome).content : '',
  'publish.deliverables.shorts-csv': ({ document, labels, format, pace, language, chrome }) =>
    hasShorts(document) ? shortsCsv(document, labels, format, pace, language, chrome).content : '',
  'publish.deliverables.shorts-html': ({ document, labels, format, pace, language, chrome }) =>
    hasShorts(document) ? shortsHtml(document, labels, format, pace, language, chrome).content : '',

  // ---- the writer's own material. Only ever here because the writer said yes. ---
  'publish.internal.brief': ({ document, briefFields, brief: jobBrief }) => {
    const brief = jobBrief ?? briefOf(document)
    const blocks = briefFields
      .map((field) => {
        const text = (brief.fields[field.id] ?? '').trim()
        return text ? `${field.written ?? field.label}\n${field.answers?.[text] ?? text}` : ''
      })
      .filter((block) => block.length > 0)
    return blocks.length > 0 ? `${blocks.join('\n\n')}\n` : ''
  },
  'publish.internal.prep-sheet': ({ prepSheet }) => prepSheet ?? '',
  // Each kind under its own name, a rule to a block: its words, the word to say instead, the reason.
  'publish.internal.wording-rules': ({ jobConstraints = [], chrome = DEFAULT_PUBLISH_CHROME }) => {
    const { avoidHeading, checkHeading, sayInstead } = chrome.wordingRules
    const listed = (heading: string, id: ConstraintId) => {
      const rules = wordingRulesOf(jobConstraints, id).map(({ avoid, instead, reason }) =>
        [
          avoid.map((word) => word.trim()).join(chrome.dir === 'rtl' ? '، ' : ', '),
          instead && `${sayInstead}: ${instead.trim()}`,
          reason && `${chrome.sourcesTable.reasonHeader}: ${reason.trim()}`,
        ].filter(Boolean).join('\n'),
      )
      return rules.length > 0 ? [heading, ...rules] : []
    }
    const text = [...listed(avoidHeading, 'say-instead'), ...listed(checkHeading, 'review-list')].join('\n\n')
    return text && `${text}\n`
  },
  'publish.internal.research': ({ document }) => {
    const blocks = (document.materials ?? [])
      .map((material) => {
        const lines: string[] = []
        // Every source the material records, not the first (ADR 0170) — this file IS
        // the research hand-off, so it credits the whole list the same way a
        // description's sources block does.
        const heading = materialCredit(material)
        if (heading) lines.push(heading)
        if (material.body.trim()) lines.push(material.body.trim())
        return lines.join('\n\n')
      })
      .filter((block) => block.length > 0)
    // A4 (ADR 0077) cut the Material's own "Direct quotation" and "Rights" fields, so
    // this file no longer has a rights note to caveat.
    return blocks.length > 0 ? `${blocks.join('\n\n---\n\n')}\n` : ''
  },
  'publish.internal.comments': ({ document, language, chrome: chromeIn }) => {
    const chrome = chromeIn ?? DEFAULT_PUBLISH_CHROME
    const lang = language ?? DEFAULT_PUBLISH_LANGUAGE
    const comments = document.comments ?? []
    if (comments.length === 0) return ''
    const rows: string[][] = [
      [chrome.hash, chrome.comments.quotedLineHeader, chrome.comments.noteHeader, chrome.comments.stateHeader, chrome.anchorHeader],
    ]
    comments.forEach((comment, index) => {
      rows.push([
        localizeDigits(String(index + 1), lang),
        comment.anchor.quote,
        comment.body,
        comment.state === 'resolved' ? chrome.comments.resolved : chrome.comments.open,
        comment.anchor.state === 'attached' ? chrome.attached : chrome.detached,
      ])
    })
    return toCsv(rows)
  },
  /**
   * OPTIONS CONSIDERED (ADR 0194) — per slot, the line that is in the deck and every
   * other line written for it, each with the writer's own reason.
   *
   * The form is named trade practice, not taste: a copy deck that presents more than
   * one headline or CTA states each option WITH a short prose rationale, so the client
   * reads not only what the line says but why it was written
   * (`research/copywriting-studio-features.md`, addendum §3, Belinda Weaver). The two
   * prefixes are the studio's own already-shipped, already-localized pair from the
   * packaging option lists (`candidateLines` above) rather than a second wording
   * invented for this file (ADR 0046).
   *
   * WHAT DOES NOT GO OUT. Only a take the writer has NAMED or given a REASON appears.
   * An unlabelled take is working history, and `CAMPAIGN_PUBLISH_RECIPE.neverIncluded`
   * has always promised that history stays home; saying why is what makes a version an
   * OPTION rather than a draft. A document where nobody said why writes no file at all.
   */
  'publish.campaign.options': ({ document, takes, chrome: chromeIn }) => {
    if (!takes) return ''
    const chrome = chromeIn ?? DEFAULT_PUBLISH_CHROME
    const reason = (take: Take): string => {
      const parts = [take.name, take.note].filter((part) => part.length > 0)
      return parts.length === 0 ? '' : `    ${parts.join(' — ')}`
    }
    const blocks = sectionOptions(takes, document.sections)
      .map((group) => {
        const considered = group.alsoConsidered.filter(isLabelledTake)
        if (considered.length === 0) return ''
        const section = document.sections.find((s) => s.id === group.sectionId)
        const live = (section?.body ?? group.current?.text ?? '').trim()
        const lines: string[] = []
        if (group.slot.length > 0) lines.push(group.slot)
        if (live.length > 0) {
          lines.push(`${chrome.packaging.chosenPrefix}${live}`)
          const why = group.current ? reason(group.current) : ''
          if (why) lines.push(why)
        }
        for (const take of considered) {
          lines.push(`${chrome.packaging.alsoConsideredPrefix}${take.text.trim()}`)
          const why = reason(take)
          if (why) lines.push(why)
        }
        return lines.join('\n')
      })
      .filter((block) => block.length > 0)
    return blocks.length > 0 ? `${blocks.join('\n\n')}\n` : ''
  },
}

/** One publish file's text, or `''` when its serializer has nothing to write. */
export function publishFileContent(artifactId: string, context: PublishContext): string {
  const made = context.made?.files[artifactId]
  return (typeof made === 'string' ? made : PUBLISH_SERIALIZERS[artifactId]?.(context)) ?? ''
}

const holds = (content: string | Uint8Array): boolean => (typeof content === 'string' ? content.trim() !== '' : content.length > 0)

/** Why an item cannot go in the folder, where that is not that nothing is written in it. */
export const publishItemWhyNot = ({ files }: PublishItem, { made }: PublishContext): string | undefined =>
  files.map(({ artifactId }) => made?.why?.[artifactId]).find(Boolean)

/** The media type for a leaf name. Extension-driven, so the recipe names the shape. */
export function publishMimeFor(filename: string): string {
  if (filename.endsWith('.csv')) return CSV_MIME
  if (filename.endsWith('.html')) return 'text/html'
  if (filename.endsWith('.md')) return 'text/markdown'
  if (filename.endsWith('.ttml')) return DAPT_MIME
  if (filename.endsWith('.docx')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  return 'text/plain'
}

/**
 * The per-translation caption artifact scheme (B10, ADR 0106): one dynamic artifact id
 * per translation on the document, built here and parsed back by
 * `perTranslationCaptionSerializer` below. Translations are a RUNTIME-VARIABLE count
 * (ADR 0053 — as many languages as the writer added), so their files cannot be static
 * pack data the way the base `publish.deliverables.captions` file is; a `#` cannot
 * appear in a translation id (the provider mints ids the same way every other id in
 * this studio is, never writer-typed), so a straight split is unambiguous.
 */
const TRANSLATION_CAPTIONS_ARTIFACT_PREFIX = 'publish.deliverables.captions#'

function translationCaptionArtifactId(translationId: string): string {
  return `${TRANSLATION_CAPTIONS_ARTIFACT_PREFIX}${translationId}`
}

function translationIdFromCaptionArtifactId(artifactId: string): string | undefined {
  return artifactId.startsWith(TRANSLATION_CAPTIONS_ARTIFACT_PREFIX)
    ? artifactId.slice(TRANSLATION_CAPTIONS_ARTIFACT_PREFIX.length)
    : undefined
}

/** A dubbing script's DAPT file for one translation, by the same scheme (ADR 0257 VD-14). */
const DAPT_ARTIFACT_PREFIX = 'publish.deliverables.dubbing-dapt#'

/**
 * Has this item got anything in it?
 *
 * The engine refuses to assemble a packet containing an empty file, and that refusal
 * is correct: a zero-byte `quote-cards.txt` in somebody else's folder is worse than
 * no file. So an item with nothing written into it is not an ERROR the writer has to
 * decode — it is a row that reads "nothing to put in this yet" and cannot be ticked.
 */
export function publishItemHasContent(item: PublishItem, context: PublishContext): boolean {
  if (item.files.some((file) => publishFileContent(file.artifactId, context).trim().length > 0)) {
    return true
  }
  // The captions item's own BASE file can be empty while a document's TRANSLATION
  // carries real caption text (B10, ADR 0106) — `item.files` here is always the
  // recipe's STATIC one-file declaration (only `publishItemsForArchive` expands it,
  // and only at build time), so without this check the checklist and the preflight
  // report would call the captions item unavailable right up until the moment
  // `publishItemsForArchive`/`buildPublishRegistry` go on to fill it with real
  // per-translation files. Matched by the BASE artifact id rather than the item's own
  // id, so this holds for any recipe that names the shared captions serializer, not
  // only one particular item id.
  const isCaptionsItem = item.files.some((file) => file.artifactId === 'publish.deliverables.captions')
  if (!isCaptionsItem) return false
  // ...and only where those per-translation files would actually be written (ADR 0156):
  // without this, a text Format's captions item still read as available in the checklist
  // and the preflight report, then assembled to nothing.
  if (!isSpokenSurface(context.format)) return false
  return translationsOf(context.document).some(
    (translation) =>
      translationCaptionsText(context.document, translation, context.labels, context.chrome).content.trim()
        .length > 0,
  )
}

/* ---- the registry the packet engine is handed ----------------------------------- */

/**
 * A revision string that changes when this file's behaviour does.
 *
 * ADR 0021 is explicit that builders are code rather than certified-pure values, and
 * that a revision must track behaviour. One string for all of them is honest here
 * because they all live in this file and ship together.
 */
// 2026-08-17: the shorts files gained a title, a cover line and an estimated duration,
// the handoff page names all four of a short's fields, and every entry inside the
// archive is prefixed with the project slug (ADR 0030). All three change the bytes.
// 2026-08-17b: a marked Short's estimated duration and the chapter times are now
// counted at the writer's own studio-wide pace where they have set one (N6, ADR 0034),
// so the handed-off file can never disagree with the screen it was read on. It changes
// the bytes only for a writer who has set a pace, and a revision must track behaviour
// (ADR 0021) whether or not every writer sees the difference.
// 2026-08-19: the honest clock (ADR 0042). The chapters file and the shorts HTML table
// now state their basis through the one shared sentence (ADR 0042 §1) — an English
// pace, this script's own target, or the writer's own — and gain the Arabic caution
// when a predominantly-Arabic script is silently counted at the English clock (§2). The
// bytes change for every writer, not only one who has set a pace.
// 2026-08-21: delivery moves onto the shot row (`FR-U264`, ADR 0058). The shot-list CSV
// and HTML state each row's OWN delivery instead of repeating its section's, and the
// handoff page states delivery inside each marked passage's facts table instead of once
// under the section heading. The bytes change for any script whose delivery was set.
// 2026-08-22: the translator's note (LEX-036, ADR 0071). The handoff page states a
// section's note for the translator, when one exists, right under its script text. The
// bytes change for any script that carries a translator's note.
// 2026-08-22b: do-not-translate (LEX-037, ADR 0072) — a SECOND behaviour change on the
// same day, so the revision takes a `b` suffix (ADR 0021 §5: the revision must change
// whenever behaviour changes, and it was already this date). The handoff page names each
// "keep as-is" passage "[kept as-is]" under its section, and a translation's captions emit
// a do-not-translate phrase's source verbatim where its section has no translation yet. The
// bytes change for any script that carries a do-not-translate mark.
// 2026-08-22c: pronunciation reshaping (ADR 0073) — a THIRD behaviour change on the same
// day, so the revision takes the next `c` suffix (ADR 0021 §5). The pronunciation CSV/HTML
// table gains a "Variant" column, so its bytes change for any script that carries a
// pronunciation term (an empty column still changes the header line).
// 2026-08-23: A4 cuts the Material's "Direct quotation" and "Rights" fields (ADR 0077).
// `publish.internal.research` no longer prints a "Direct quotation:"/"Rights:" line or
// the trailing "Rights notes... permit nothing" caveat, so the bytes change for any
// research.txt built from a material that had either field set.
// 2026-08-23b: format-true deliverable sets (C-082, ADR 0081) — a SECOND behaviour
// change the same day, so the revision takes a `b` suffix (ADR 0021 §5). The
// teleprompter script, the spoken-pace chapter clock and the shot list are now gated
// on `Format.editorSurface === 'teleprompter'`: a Newsletter/Thread/Article document's
// packet no longer contains `teleprompter.txt`, no longer states chapter times in
// `chapters.txt`, and no longer contains `shot-list.csv`/`.html` at all. A Video
// script/Short document's packet is byte-for-byte unchanged. `master.md` (the
// format-neutral manuscript) is unaffected for every Format.
// 2026-08-23c: hand-off packet naming & structure (ADR 0086) — a THIRD behaviour
// change the same day, so the revision takes the next `c` suffix (ADR 0021 §5). The
// archive's root folder and the ZIP's own filename now carry the hand-off's own date;
// the script manuscript's leaf name moved `master.md` → `script.md`; and six of
// `03-deliverables/`'s files now sit one level deeper, in their own named subfolder
// (`shot-list/`, `on-screen-text/`, `quote-cards/`, `captions/`, `pronunciation/`,
// `shorts/`) — `editor-handoff.html` stays loose, as the folder's own front door. Every
// renamed or relocated leaf changes its own digest, because ADR 0021 point 4 digests
// the filename as well as the bytes.
// 2026-08-23d: estimated Start/End columns on the shot list (ADR 0089) — a FOURTH
// behaviour change the same day, so the revision takes the next `d` suffix (ADR 0021
// §5). `shotListCsv`/`shotListHtml` (`deliverableExports.ts`) gained two header cells,
// so `publish.deliverables.shot-list-csv`/`-html`'s bytes change for every Video
// script/Short packet, even where no `coverage` map is threaded in here (this file
// still calls both with none, per this phase's own scope — the cells simply print
// blank, exactly as a row with no delivery already does for that column).
// 2026-08-23e: hand-off packet defect fixes (ADR 0092) — a FIFTH behaviour change the
// same day, so the revision takes the next `e` suffix (ADR 0021 §5). Four separate
// bytes changes, all in `deliverableExports.ts` except the last:
// `quoteCardsText` no longer wraps a quote in curly quotes when the writer's own text
// already carries its own quote marks front and back, so `quote-cards.txt` no longer
// doubles them (C-083.7); `handoffSectionHtml`'s lower-third loop now skips a note with
// no Name and no Role, so `editor-handoff.html` no longer prints an empty
// "LOWER THIRD —  — " cue (C-081 sub-defect 1); `onScreenTextTable`'s header now reads
// "Anchored line" instead of the ambiguous "Script line" (C-081 sub-defect 2), so
// `on-screen-text.csv`/`.html` change for every packet that has one; `captionFile`'s
// header gains a language-neutral `[INSTRUCTIONS]` marker line, so every
// `*-captions*-untimed.txt` changes (C-083.11). And in THIS file, `publishIndexHtml`'s
// "Made from…" sentence now prints `options.generatedAt` through the studio's own
// `toLocaleString()` date pattern instead of the raw ISO timestamp, so
// `00-START-HERE.html` changes for every packet (C-083.13) — the ZIP's own internal
// timestamp is untouched, a different, unrelated clock.
// 2026-08-23f: chapters/description cross-reference and the shorts position column
// (ADR 0093) — a SIXTH behaviour change the same day, so the revision takes the next
// `f` suffix (ADR 0021 §5). Two separate bytes changes: in THIS file,
// `publish.packaging.description` now appends the SAME derived chapter block the "Add
// the chapters" button already writes (`appendToDescription`, idempotent), so
// `description.txt` changes for any spoken-surface (Video script/Short) packet whose
// writer had not already clicked that button — unchanged where they had, and unchanged
// for a Newsletter/Thread/Article, which carries no spoken-pace chapter clock at all
// (C-083.5); and in `deliverableExports.ts`, `shortsTable` gains an "Appears at" column
// — each marked Short's estimated front-time position, the same `sectionFrontTimeSeconds`
// arithmetic and `formatFrontTime` `~` estimate stamp the Inspector's own "Appears at"
// row already shows — so `shorts.csv`/`.html` change for every packet with a marked
// Short (ADR 0051's deferred column, folded in here).
// 2026-08-23g: the bidi-isolation core helper (P10 item 3, ADR 0094). The isolate
// scheme that already protected a writer-authored Section title inside a notice
// (`isolateNoticeText`, now `packages/core/src/bidiIsolate.ts`'s `isolateAuto`) is
// applied at export time, in `deliverableExports.ts`: `quoteCardsText`'s own quote
// text and its Speaker/Source lines, `sourceLookup`'s Material title/source, and
// `captionFile`'s document-title header line each wrap the writer's free text in the
// FSI...PDI isolate. The isolate characters are invisible control characters, not
// visible text, so this changes the exported BYTES (not the visible words) of
// `quote-cards.txt` for any note with a Speaker, Source or quote text set; the
// `Source` column of `on-screen-text`/`quote-cards` when it is pulled from a linked
// Material (`sourceLookup` is the shared choke point for both the text and HTML
// paths); and the header line of every untimed caption draft — hence the revision
// bump.
// 2026-08-23h: per-file notes in the packet manifest (C-083.14, ADR 0099) — an EIGHTH
// behaviour change the same day, so the revision takes the next `h` suffix (ADR 0021
// §5). `publishIndexHtml` now reads `file.note ?? item.note` per row instead of always
// `item.note`, so `00-START-HERE.html` prints a distinct description for each file of
// a multi-file item once `publishRecipes.ts` sets one — the six `packaging` files and
// the five two-way list items (`shot-list`, `on-screen-text`, `quote-cards`,
// `pronunciation`, `shorts`) each gain their own. No other file in the packet changes;
// a recipe that never sets `PublishFile.note` renders identically to before.
// 2026-08-23i: hand-off packet localization foundation (ADR 0101) — a NINTH behaviour
// change the same day, so the revision takes the next `i` suffix (ADR 0021 §5).
// `PublishContext` gains `language`/`chrome`; every serializer that used to type a
// chrome string directly now reads it from `DEFAULT_PUBLISH_CHROME`/the chosen
// catalog, every generated `<html>` tag carries `lang`/`dir`, and `tablePage()`
// reverses its header/row column order for an RTL language (assessment §3f).
// ENGLISH PACKETS ARE UNCHANGED, BYTE FOR BYTE: `DEFAULT_PUBLISH_LANGUAGE`/
// `DEFAULT_PUBLISH_CHROME` hold the exact strings that were previously hardcoded, and
// every touched function's new `language`/`chrome` parameters default to them, so a
// caller that mentions neither (every caller before this commit, and the Deliverables
// node's own download buttons today) gets identical bytes — verified by
// `publish.test.ts`'s and `deliverableExports.test.ts`'s existing assertions, which are
// unchanged by this commit and still pass. The revision bumps anyway per ADR 0021 §5:
// it changes the bytes for a writer who picks a non-English delivery language, which is
// a behaviour change even though the CURRENT default's bytes do not move.
// 2026-08-23j: hand-off packet localization — pack VOCABULARY (ADR 0102, closing ADR
// 0101's own "what remains" §1/§2) — a TENTH behaviour change the same day, so the
// revision takes the next `j` suffix (ADR 0021 §5). Two additions, both in
// `@katib/packs`, both applied only when a catalogued NON-English delivery language is
// chosen: `deliverablesVocab.ts` overlays `DeliverableExportLabels` (shot-list/shorts
// column headers, footage types, delivery marks, screen-note labels, the two caption
// sentences that reach a delivered file) via `exportLabelsFor`'s new `language`
// parameter; `publishRecipeVocab.ts`'s `publishRecipeFor` overlays the `PublishRecipe`
// itself (folder labels, item labels/notes, per-file notes, the recipe's own `blurb`,
// `neverIncluded`) — read verbatim by `00-START-HERE.html`'s manifest table. A real
// language PICKER also shipped on the Hand-off surface (`PublishView.tsx`), replacing
// ADR 0101's own no-picker default with a writer-chosen one that starts on the same
// default. ENGLISH PACKETS ARE UNCHANGED, BYTE FOR BYTE: both overlay functions return
// the profile's/recipe's own fields (or the SAME recipe object, by reference) whenever
// no language is given or the language resolves to English/uncatalogued — verified by
// the full pre-existing `publish.test.ts`/`deliverableExports.test.ts` suites passing
// with zero modified assertions. The revision bumps anyway per ADR 0021 §5: it changes
// the bytes for a writer who picks Arabic, which is a behaviour change even though the
// CURRENT English default's bytes do not move.
// 2026-08-23k: hand-off packet localization TAIL (ADR 0104, closing ADR 0101's own
// "what remains" #3 and #5) — an ELEVENTH behaviour change the same day, so the
// revision takes the next `k` suffix (ADR 0021 §5). Two fixes, both scoped to
// `publishIndexHtml`'s own `00-START-HERE.html`, both applied only for an RTL/Arabic
// packet: (1) the index page's own hand-built manifest table (File / What it is /
// SHA-256) now reverses its header/row cell arrays in code for RTL, mirroring
// `deliverableExports.ts`'s `tablePage()` reversal exactly (same `reorder` technique),
// closing the one table ADR 0101 left relying on `dir="rtl"` alone; (2)
// `publishGeneratedAtDisplay`'s date sentence now renders the month name in Arabic too
// (`arabicMonthName`, `Intl` locale `'ar'` with `calendar: 'gregory'` pinned explicitly
// so an Arabic locale never silently defaults to the Hijri calendar), with a fixed
// 12-entry Arabic Gregorian month map as a fallback if the runtime's `Intl` data cannot
// render Arabic — checked with the studio's own `arabicScriptShare` detector rather
// than trusted blindly. ENGLISH PACKETS ARE UNCHANGED, BYTE FOR BYTE: both fixes are
// gated on `language.dir === 'rtl'`/`language.code === 'ar'` respectively, and the
// English branch of each touched function is untouched code — verified by the full
// pre-existing `publish.test.ts` suite passing with zero modified assertions, plus this
// pass's own new default-vs-explicit-English equality assertions. The revision bumps
// anyway per ADR 0021 §5: it changes the bytes for a writer who picks Arabic, which is
// a behaviour change even though the CURRENT English default's bytes do not move.
// 2026-08-23l: two remaining Phase-8 packet items (ADR 0105) — a TWELFTH behaviour
// change the same day, next `l` suffix (ADR 0021 §5). (1) The index page states each
// SPOKEN document's own estimated runtime line (C-083, owner-decided), computed from the
// same speaking clock the chapters file uses so the two cannot disagree (ADR 0042), and
// localized through the new `index.runtimeTemplate` chrome field. This DOES change the
// English index bytes (it adds a line) — `publish.test.ts` updated accordingly. (2) The
// shot-list CSV/HTML now ship only when the script has real shot ROWS, not merely
// sections (B11): a video script with sections but no marked passages omits the file
// entirely rather than handing over a headed, row-less table.
// 2026-08-23m: per-language caption files in the Hand-off packet (B10, ADR 0106) — a
// THIRTEENTH behaviour change the same day, so the revision takes the next `m` suffix
// (ADR 0021 §5). A document with TRANSLATIONS (ADR 0053) now gets one extra file per
// translation inside `captions/`: `publishItemsForArchive` (a new function, used by
// `buildPublishRegistry` here and by `PublishView.tsx`'s own archive build in place of
// `selectedPublishItems`) adds a `publish.deliverables.captions#<translation.id>`
// artifact per translation to the captions item's `files`, and `buildPublishRegistry`'s
// serializer lookup falls through to the new `perTranslationCaptionSerializer` for that
// id — which calls `translationCaptionsText` (`deliverableExports.ts`, UNCHANGED; the
// per-language deriver already shipped with do-not-translate handling) rather than
// re-implementing it. BYTE-IDENTICAL FOR A PROJECT WITH NO TRANSLATIONS:
// `publishItemsForArchive` returns the exact array `selectedPublishItems` already
// computed whenever `translationsOf(document)` is empty — verified by the full
// pre-existing `publish.test.ts` suite passing with zero modified assertions, plus this
// pass's own explicit before/after equality test. `selectedPublishItems` itself stays
// UNCHANGED: its other callers (the preflight report, the Hand-off view's own
// size/file-count preview) must not gain a runtime-variable file count as a side effect
// they never asked for.
// 2026-08-23n: bilingual Arabic hand-off filenames + convention-corrected labels (ADR
// 0107) — a FOURTEENTH behaviour change the same day, so the revision takes the next
// `n` suffix (ADR 0021 §5). OWNER DECISION, overriding the ASCII-only entry-name rule
// `publishFolderName`/`publishEntryFilename`'s own doc comments state: for an RTL
// (Arabic) delivery only, every folder and file name inside the ZIP — and the matching
// heading/path on `00-START-HERE.html` — is now BILINGUAL, Arabic term first, then a
// hyphen, then the English word (`قائمة-اللقطات-shot-list.csv`), through two new shared
// helpers (`localizedFolderSegment`, `localizedLeaf`) both `publishArchive` and
// `publishIndexHtml` call, fed by a new optional `arabicName` field on `PublishFolder`/
// `PublishFile` (plus `PublishFile.subfolderArabicName`, since a subfolder is a plain
// string with no `PublishFolder` object of its own to carry one) that only a translated
// overlay ever populates (`publishRecipeVocab.ts`'s `publishRecipeFor`, extended with a
// new `filenameTerms` map). The project's own title also now survives Arabic-preserved
// into the ROOT folder and the leaf-name PREFIX for an RTL delivery (a new
// `arabicPreservingSlug`, mirroring `publishArchiveFilename`'s own cleaning regex but
// hyphen-joined) instead of falling back to the honest-but-generic `project`. Two
// existing Arabic LABELS were also corrected to the researched convention in the same
// pass: `items.packaging.note`/`fileNotes['publish.packaging.tags']`'s "الوسوم" → YouTube's
// own official Arabic string "العلامات" for tags, and `items.script.label`'s "النص" →
// the creator-register "السكريبت". ENGLISH PACKETS ARE UNCHANGED, BYTE FOR BYTE: `rtl`
// is false whenever `language.dir !== 'rtl'`, and both new helpers return their ASCII
// input completely unchanged whenever `rtl` is false OR no Arabic term was supplied —
// verified by the full pre-existing `publish.test.ts` suite passing with zero modified
// assertions, plus this pass's own explicit English-untouched equality assertions.
// 2026-08-28: the teaser post joins the hand-off packet (ADR 0144 addendum, §A19,
// register row 58) — a FIFTEENTH behaviour change, so the revision moves to a new
// date. `publishRecipes.ts` gains a `teaser` item in `02-packaging` and a new
// `publish.deliverables.teaser` serializer writes `teaser-post.txt`: the picture
// description and the caption (`TeaserPlan`, ADR 0144), plus the premiere moment read
// back from Packaging when one is set. A document with no teaser written is
// byte-for-byte unaffected — the file is left out of the archive entirely, the same
// way every other empty item already is.
// 2026-08-31: the packet reads plainly (owner order; ADR 0027 addendum). Every
// recipient-facing chrome string that failed the signs-of-AI-writing catalog
// (`docs/studio/reference/ai-writing-signs.md`) was rewritten — the read-only notice,
// the quote-card notes, the chapters trailer, the index page's naming rule, footer and
// blurb, the caption draft's two standing sentences, and their Arabic counterparts —
// and the editor-handoff page's `span.num` section number moved #888 → #555 to clear
// WCAG AA (7.46:1 on white; the old value measured 3.54:1). The bytes change for every
// packet, in both catalogued languages. The owner's second read the same day (round
// two) revoked that pass's label-dash and explainer exemptions — the naming rationale,
// the folder-label parallelisms and the leftover explainers went, and the two script
// files gained their own notes — riding this same day's revision.
// 2026-09-03: captions are format-true (ADR 0156, correcting ADR 0081's own line that
// exempted them). A Newsletter/Thread/Article packet no longer carries
// `captions-untimed.txt`, no per-language caption file beside it, and no Captions block
// on `editor-handoff.html` — a caption draft is the script split for words somebody says
// out loud, and those Formats are read silently. A Video script or Short packet is
// byte-for-byte unchanged.
// 2026-09-03: the packet's timed files carry both ends of what they time (ADR 0172). The
// shot list's Start/End columns, added by ADR 0089 and empty in every packet since,
// are filled; on-screen text and quote cards state their own display window; the shorts
// list states where each Short ends as well as where it appears; and `editor-handoff.html`
// carries the same stamps beside each shot, cue, card and Short. Chapters stay starts-only
// and captions stay untimed, both on purpose.
// 2026-09-05: a delivery's section headings are in the delivery's language (ADR 0219).
// `copy-strings.csv`'s Section column, `master.md`'s `##` headings and
// `editor-handoff.html`'s `<h2>` printed the studio's OWN seeded English role words
// ("Proposition", "Pillar") inside an otherwise-Arabic packet. A section title is now
// read through `deliverySectionTitle`, which returns the slot's declared form for the
// packet's language only while the title is still, character for character, the Format's
// English label — the writer's own words, once typed, are never touched. Eight role words
// declare an Arabic form, each transcribed from a named source; the rest keep their
// English label rather than an invented one. AN ENGLISH PACKET IS BYTE-FOR-BYTE
// UNCHANGED: the function returns early on `'en'`, and the whole pre-existing core suite
// passed with zero modified assertions before a single new test was written.
// 2026-12-24: a video script that has a translation carries `dubbing-script/`, one CSV and one DAPT
// file for each language (ADR 0257 VD-14). A script with no translation is unchanged.
// 2026-12-24b: an Arabic page's tables keep their cells in their own order (ADR 0101 §3). They
// were reversed here and again by the browser, so the first column stood at the left.
// 2026-12-24c: a paragraph with a direction of its own names its language on the editor's page, as
// one without always has (ADR 0164).
// 2026-12-24d: numbers and dates go out the way the writer chose (ADR 0257 VD-19). As typed and
// Gregorian, the defaults, change no byte.
// 2026-12-24e: a video project's folder can carry its prep sheet (ADR 0257 VD-20), held back unless
// the writer ticks it. A folder without it changes no byte.
// 2026-12-25: a brief's set answers go out in words, not as the ids they are kept by, and an Arabic
// packet's brief, teaser and comments have Arabic names (ADR 0243 §2). A teaser's premiere is
// written in English, or in Arabic there, whatever the browser's language.
// Later that day: a part's sound cue goes out in the prompter's file and the script (ADR 0238).
// 2026-12-26: the keyed strings carry their translations, a column for each language in the CSV and a
// JSON file for each (ADR 0212). A document with none is unchanged.
const PUBLISH_BUILDER_REVISION = '2026-12-26'

/**
 * The recipe as a STATIC Deliverable Set — everything it can make, in declared order.
 *
 * `buildPublishRegistry` below builds the set the writer actually asked for, which is
 * a subset and changes with every tick. This is the other question: what does this
 * recipe promise AT ALL? It is what a Format's `deliverableSetIds` vouches for and
 * what the pack's own set registry lists, and it is derived from the recipe so the two
 * answers cannot drift apart.
 */
export function publishSetDefinition(recipe: PublishRecipe): DeliverableSetDefinition {
  return {
    id: recipe.id,
    label: recipe.label,
    revision: PUBLISH_BUILDER_REVISION,
    artifactIds: recipe.items.flatMap((item) => item.files.map((file) => file.artifactId)),
  }
}

export interface PublishRegistryOptions {
  recipe: PublishRecipe
  context: PublishContext
  /** The item ids the writer has ticked. Unknown ids are ignored. */
  selection: ReadonlySet<string>
}

/** The items that will actually be built: ticked, known, and non-empty, in recipe order. */
export function selectedPublishItems(options: PublishRegistryOptions): PublishItem[] {
  return options.recipe.items.filter(
    (item) => options.selection.has(item.id) && publishItemHasContent(item, options.context),
  )
}

/**
 * `selectedPublishItems`, expanded with one extra caption file per document TRANSLATION
 * (ADR 0053), for the ONE caller that needs the expansion: building the actual archive
 * (B10, ADR 0106).
 *
 * `publishArchive`'s folder mapping walks each `PublishItem`'s own `files` to place a
 * built artifact, and refuses the whole packet — "Artifact “X” is in the packet but no
 * recipe item claims it" — for any artifact no item's `files` list names. A translation
 * is a runtime-variable count, so its caption file cannot be static pack data the way
 * `publishRecipes.ts`'s own `captions` item is; it has to be added here, dynamically, in
 * lock-step with `buildPublishRegistry`'s own serializer resolution below, which is why
 * both read the SAME `translationCaptionArtifactId` scheme.
 *
 * `selectedPublishItems` itself stays UNCHANGED on purpose: it has other callers (the
 * preflight report, the checklist) that read it as the plain, narrow answer to "what was
 * ticked and has content". What the folder will hold, file by file, is `publishFiles`.
 *
 * A document with NO translations returns the exact array `selectedPublishItems` already
 * computed — so the archive built from it is byte-identical to what shipped before this
 * function existed.
 */
export function publishItemsForArchive(options: PublishRegistryOptions): PublishItem[] {
  const items = selectedPublishItems(options)
  const translations = translationsOf(options.context.document)
  if (translations.length === 0) return items
  return items.map((item) => {
    const dubbingFile = item.files.find((file) => file.artifactId === 'publish.deliverables.dubbing-script')
    if (dubbingFile) {
      const script = dubbingFor(options.context)?.script
      const files = (script?.languages ?? []).map((into): PublishFile => ({
        artifactId: `${DAPT_ARTIFACT_PREFIX}${into.id}`,
        filename: daptLeaf(script!, into),
        subfolder: dubbingFile.subfolder,
        arabicName: dubbingFile.arabicName,
        subfolderArabicName: dubbingFile.subfolderArabicName,
      }))
      return { ...item, files: [...item.files, ...files] }
    }
    const stringsFile = item.files.find((file) => file.artifactId === 'publish.copy.strings-json')
    if (stringsFile) {
      const languages = translatedStrings(options.context.document)
      const stems = languageStems(languages.map(({ register, code, language }) => ({ name: register || code || language || 'translation' })))
      return { ...item, files: [...item.files, ...languages.map(({ id }, index): PublishFile => ({ ...stringsFile, artifactId: `${STRINGS_ARTIFACT_PREFIX}${id}`, filename: `copy-strings-${stems[index]}.json` }))] }
    }
    const captionsFile = item.files.find((file) => file.artifactId === 'publish.deliverables.captions')
    if (!captionsFile) return item
    const stems = languageStems(translations.map(({ language, code }) => ({ name: language || 'translation', code })))
    const perTranslationFiles: PublishFile[] = translations.map((translation, index) => ({
      artifactId: translationCaptionArtifactId(translation.id),
      // The BARE leaf name, matching the shape of the base `captions-untimed.txt`
      // (`publishRecipes.ts`) — `publishArchive`'s own `publishEntryFilename` prepends
      // the project slug to this, exactly as it does for every other recipe file.
      filename: `captions-${stems[index]}-untimed.txt`,
      subfolder: 'captions',
      // Carries the SAME bilingual terms the static captions file was overlaid with
      // (ADR 0107) — built here, not looked up fresh, because a per-translation file
      // is minted at archive-build time and has no recipe entry of its own to read an
      // overlay from. Without this, an Arabic delivery would land the base caption
      // draft in a decorated `الترجمة-captions/` folder and every per-translation file
      // beside it in an undecorated `captions/` — two different folders for the one
      // logical group, which is exactly the invariant this ADR exists to hold.
      arabicName: captionsFile.arabicName,
      subfolderArabicName: captionsFile.subfolderArabicName,
    }))
    return { ...item, files: [...item.files, ...perTranslationFiles] }
  })
}

/**
 * The serializer for one per-translation caption artifact id — `undefined` when
 * `artifactId` does not match the `publish.deliverables.captions#<id>` scheme at all, so
 * `buildPublishRegistry`'s lookup falls through to it exactly like a missing key in
 * `PUBLISH_SERIALIZERS` would (B10, ADR 0106). Reuses `translationCaptionsText`
 * unchanged — the per-language deriver already shipped with do-not-translate handling
 * built in — so this is plumbing, not a second implementation of it. A translation the
 * id names that no longer exists on the document (removed between the checklist
 * reading it and the button running) serializes to `''`, which the existing empty-skip
 * two lines below `buildPublishRegistry`'s call site already drops for free.
 */
function perTranslationCaptionSerializer(artifactId: string): PublishSerializer | undefined {
  const translationId = translationIdFromCaptionArtifactId(artifactId)
  if (translationId === undefined) return undefined
  return ({ document: shown, typed: document = shown, labels, format, chrome }) => {
    // The same gate the base file carries (ADR 0156): a translation of prose nobody
    // speaks is still prose nobody speaks, so a text Format ships no per-language
    // caption draft either.
    if (!isSpokenSurface(format)) return ''
    const translation = translationsOf(document).find((item) => item.id === translationId)
    return translation ? translationCaptionsText(document, translation, labels, chrome).content : ''
  }
}

/** The strings that have a room, by their ids, in a Format whose parts are given one. */
const roomsOf = (document: StudioDocument, format: Format | null | undefined): [string, number][] =>
  format?.givesRoom ? document.sections.flatMap((section) => (roomOf(section) === null ? [] : [[section.id, roomOf(section)!]])) : []

/** The languages with a string to hand over. */
const translatedStrings = (document: StudioDocument) =>
  translationsOf(document).filter(({ sections }) => document.sections.some(({ id, body }) => body.trim() !== '' && (sections[id] ?? '').trim() !== ''))

const STRINGS_ARTIFACT_PREFIX = 'publish.copy.strings-json#'

/** One language of the keyed strings, under the same keys. A string with no translation yet is left
 *  out, so whoever loads the file falls back to the copy itself, as a localization file does. */
function stringsInALanguage(artifactId: string): PublishSerializer | undefined {
  if (!artifactId.startsWith(STRINGS_ARTIFACT_PREFIX)) return undefined
  return ({ document, format, typed = document }) => {
    const into = translationsOf(typed).find(({ id }) => id === artifactId.slice(STRINGS_ARTIFACT_PREFIX.length))
    const strings = copyStringRows(document, format, undefined, typed).flatMap(({ id, key }) => {
      const words = (into?.sections[id] ?? '').trim()
      return words ? [[key, words] as const] : []
    })
    return strings.length > 0 ? `${JSON.stringify(Object.fromEntries(strings), null, 2)}\n` : ''
  }
}

function daptSerializer(artifactId: string): PublishSerializer | undefined {
  if (!artifactId.startsWith(DAPT_ARTIFACT_PREFIX)) return undefined
  return (context) => {
    const dubbing = dubbingFor(context)
    const into = dubbing?.script.languages.find(({ id }) => id === artifactId.slice(DAPT_ARTIFACT_PREFIX.length))
    return dubbing && into ? dubbingDapt(context.document, dubbing.script, into, dubbing.options).content : ''
  }
}

/** One file of the folder: the item it belongs to, and its words now. */
export interface WrittenPublishFile {
  item: PublishItem
  file: PublishFile
  serialize: (context: PublishContext) => string | Uint8Array
  content: string | Uint8Array
}

/**
 * The files one document puts in the folder: every ticked item's own and one more for each
 * translation, without those that have nothing in them. The folder is built from this list, and
 * the Hand off page counts and measures it, so the number before the button is the number after.
 *
 * Emptiness is decided FILE by file, not item by item. An item can be half full
 * — quote cards written but none of them anchored, say — and the engine fails
 * the whole packet on one empty artifact. Leaving the empty half out is what
 * keeps one missing list from costing the writer the other six.
 */
export function publishFiles(options: PublishRegistryOptions): WrittenPublishFile[] {
  return publishItemsForArchive(options).flatMap((item) =>
    item.files.flatMap((file) => {
      const made = options.context.made?.files[file.artifactId]
      const serialize = made !== undefined ? () => made : (PUBLISH_SERIALIZERS[file.artifactId] ?? perTranslationCaptionSerializer(file.artifactId) ?? stringsInALanguage(file.artifactId) ?? daptSerializer(file.artifactId))
      const content = serialize?.(options.context) ?? ''
      return serialize && holds(content) ? [{ item, file, serialize, content }] : []
    }),
  )
}

/** What those files weigh together, in bytes: the archive stores them, and does not compress. */
export const publishBytes = (files: readonly WrittenPublishFile[]): number =>
  files.reduce((total, { content }) => total + (typeof content === 'string' ? new TextEncoder().encode(content) : content).length, 0)

/**
 * Turn the recipe and the writer's choices into a registry the packet engine accepts.
 *
 * Every artifact declares the `document` input, because these serializers ARE the
 * document's own serializers and read the whole of it — the manuscript, the packaging
 * record, the deliverables record, the research and the brief. Declaring narrower
 * than that would make the source stamp claim the packet does not depend on things it
 * plainly does (ADR 0027).
 */
export function buildPublishRegistry(options: PublishRegistryOptions): ProductionPacketRegistry {
  const artifacts = publishFiles(options).map(
    ({ item, file, serialize }): ProductionArtifactDefinition => ({
      id: file.artifactId,
      label: `${item.label} — ${file.filename}`,
      revision: PUBLISH_BUILDER_REVISION,
      inputs: ['document'],
      build: () => ({
        filename: file.filename,
        mime: publishMimeFor(file.filename),
        // The engine hands back a detached clone of the document; the serializers
        // are pure, so reading the live one and the clone gives the same bytes. The
        // clone is what is used, so a builder cannot reach past what it declared.
        content: serialize(options.context),
      }),
    }),
  )
  const definition: DeliverableSetDefinition = {
    id: options.recipe.id,
    label: options.recipe.label,
    revision: PUBLISH_BUILDER_REVISION,
    artifactIds: artifacts.map((artifact) => artifact.id),
  }
  return { definitions: [definition], artifacts }
}

/* ---- the folder ------------------------------------------------------------------ */

/**
 * The `YYYY-MM-DD` a `generatedAt` ISO timestamp carries — the one piece of it that
 * belongs in a folder or file name (ADR 0086). The studio only ever produces
 * `generatedAt` through `new Date().toISOString()`, whose first ten characters are
 * exactly this, so a slice is enough and needs no second date parser or library.
 */
function publishDateStamp(generatedAt: string): string {
  return generatedAt.slice(0, 10)
}

/**
 * The em dash Frame.io's own worked file-naming examples use to separate fields
 * (ADR 0086) — written as an escape rather than the literal glyph so it cannot be
 * silently mangled by an editor's encoding.
 */
const DASH = '—'

/* ---- bilingual (Arabic-then-English) entry names, for an RTL delivery only (ADR 0107) -
 *
 * OWNER DECISION, 2026-08-23, OVERRIDING the ASCII-only entry-name rule this file shipped
 * with (ADR 0030/ADR 0086, restated just above and again at `publishArchiveFilename`
 * below): when the packet's own delivery language is Arabic, the FILE and FOLDER names
 * inside the ZIP are BILINGUAL — the Arabic term first (the packet's own reading
 * direction leads, `docs/studio/research/arabic-video-production-naming-conventions.md`
 * Part 2 §2), a hyphen, then the English word. The English half stays the ASCII
 * fallback the old rule was FOR — if a recipient's unzip tool garbles the Arabic, the
 * English half still reads — and it also serves creators who reach for the English term
 * (the corpus's own finding: production vocabulary is genuinely mixed-register in
 * Arabic-speaking crews, e.g. "سكريبت"/"script" beside "النص"). English packets are
 * completely unaffected: every function below returns its ASCII input UNCHANGED whenever
 * `rtl` is false OR no Arabic term was supplied — the same double guard `publish.test.ts`
 * exercises directly.
 *
 * ONE SHARED HELPER, used by BOTH `publishArchive` (the ZIP paths) and `publishIndexHtml`
 * (the index page's own folder headings and subfolder-in-path column) — the load-bearing
 * invariant this ADR names: an index that described a different path than the ZIP holds
 * would be worse than no localization at all. Both read the SAME `arabicName`/
 * `subfolderArabicName` fields off the SAME (already-overlay-translated) `PublishRecipe`,
 * so they cannot drift apart.
 */

/**
 * One folder-like path SEGMENT, decorated for RTL — used for both a top-level numbered
 * folder (`03-deliverables` → `03-التسليمات-deliverables`, the number leading so the
 * archive still sorts in the ledger's own order) and a subfolder, which carries no
 * number (`shot-list` → `قائمة-اللقطات-shot-list`, the Arabic term leading). Returns
 * `name` UNCHANGED when not RTL or when no Arabic term was supplied for it.
 */
export function localizedFolderSegment(
  name: string,
  arabicName: string | undefined,
  rtl: boolean,
): string {
  if (!rtl || !arabicName) return name
  const numbered = /^(\d+)-(.+)$/u.exec(name)
  if (numbered) {
    const [, number, word] = numbered
    return `${number}-${arabicName}-${word}`
  }
  return `${arabicName}-${name}`
}

/**
 * One FILE leaf name, decorated for RTL — `shot-list.csv` → `قائمة-اللقطات-shot-list.csv`
 * (the Arabic term leading; `publishEntryFilename` prepends the project's own slug to
 * this AFTER it runs, exactly as it does for the plain English leaf). Returns `filename`
 * UNCHANGED when not RTL or when no Arabic term was supplied for it.
 */
export function localizedLeaf(filename: string, arabicName: string | undefined, rtl: boolean): string {
  if (!rtl || !arabicName) return filename
  return `${arabicName}-${filename}`
}

/**
 * The Arabic-PRESERVING counterpart of the ASCII slug `publishFolderName` builds below —
 * used for an RTL delivery and for any title with Arabic in it (ADR 0107), so the title survives
 * into the folders' and files' names. Mirrors
 * `publishArchiveFilename`'s own cleaning regex below — the same characters Windows,
 * macOS and Linux all refuse, plus control characters — but joins the surviving words on
 * HYPHENS rather than spaces: this name is going into a ZIP ENTRY PATH, where the
 * studio's own numbered-folder convention already reads on hyphens, not into an OS
 * download filename (which is what the space-joined form below is for).
 */
function arabicPreservingSlug(projectTitle: string): string {
  const cleaned = projectTitle
    .trim()
    .toLowerCase()
    .replace(/[<>:"/\\|?* -]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .replace(/^[. ]+|[. ]+$/gu, '')
  if (!cleaned) return ''
  return cleaned.split(' ').join('-')
}

/**
 * The archive's root folder name, from the project's own name — and, when a
 * `generatedAt` is given, that day's date (ADR 0086).
 *
 * A title with no Arabic is ASCII, since ZIP readers disagree about other entry names. One with
 * Arabic in it keeps its own words, whatever language the folder is made in (ADR 0107): without
 * them «روا افتتاح الرياض 2027» was a folder called `2027`. A name that survives none of it is
 * `project`, never "untitled".
 *
 * The date is appended ONLY here, at the ROOT — never inside `publishEntryFilename`,
 * which stays the project's slug alone. Netflix's own IMF naming guidance puts
 * `[Version]_[Date]` in the folder name a human browses, not on every file inside it
 * (`research/handoff-packet-naming-conventions.md`), and the reason transfers: two
 * hand-offs of the same project now produce two folders a recipient can tell apart by
 * name alone, without every single leaf filename repeating the same date as noise.
 *
 * `rtl` (ADR 0107): a delivery in Arabic keeps every letter of the title.
 */
export function publishFolderName(
  projectTitle: string,
  fallback = 'project',
  generatedAt?: string,
  rtl = false,
): string {
  const slug = rtl || /\p{Script=Arabic}/u.test(projectTitle)
    ? arabicPreservingSlug(projectTitle)
    : projectTitle
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
  const base = slug || fallback
  return generatedAt ? `${base}-${publishDateStamp(generatedAt)}` : base
}

/**
 * One file's name INSIDE the archive: the project's slug, then the recipe's own leaf
 * name — `why-chernobyl-exploded-shot-list.csv` (ADR 0030).
 *
 * The reason is R8's, and it is about what happens after the folder is opened: folders
 * get discarded and files get forwarded individually, and a bare `shot-list.csv` sitting
 * in somebody's Downloads carries no identity at all. Netflix requires every asset
 * filename to carry the title precisely because files are expected to travel apart from
 * their folder; MASV and Frame.io give small crews the same rule with far less
 * machinery — the project name is the first, load-bearing token.
 *
 * It is joined on HERE rather than in the pack, for the same reason the folder is: the
 * recipe declares a leaf name, and the packet engine approves that leaf name before
 * anything is joined to it (ADR 0021 refuses any filename holding a separator, and that
 * guard is worth keeping). `publishRecipes.ts` is unchanged pack data.
 *
 * `00-START-HERE.html` deliberately does NOT go through this: it is the one file meant
 * to be found by its own name, and it is already the index and the manifest.
 */
export function publishEntryFilename(projectSlug: string, filename: string): string {
  return `${projectSlug}-${filename}`
}

/**
 * The folder ONE document's files sit in, when the job hands off more than one
 * (ADR 0037 §3).
 *
 * A job that is one document keeps exactly the shape ADR 0027 shipped — `01-script/`
 * straight under the project folder — because a recipient opening a one-script handoff
 * should not have to walk through a folder named after the only thing in it. The moment
 * a second document is ticked, each gets its own, named after itself: that is what a
 * recipient reads to tell the script from the short cut out of it.
 *
 * Two documents whose names slug to the same thing are told apart by their position, one-based, so no two entries
 * in the archive can ever collide.
 */
export function publishDocumentFolderNames(documentTitles: readonly string[]): string[] {
  // A title that survives none of the slug becomes `document-2`, its own position in the
  // job — never `project`, which reads inside a project folder as if that document
  // WERE the project.
  const slugs = documentTitles.map((title, index) =>
    publishFolderName(title, `document-${index + 1}`),
  )
  return slugs.map((base, index) =>
    slugs.filter((other) => other === base).length === 1 ? base : `${base}-${index + 1}`,
  )
}

/**
 * The name of the ZIP the writer is handed — the project's own words, and, when a
 * `generatedAt` is given, that day's date (ADR 0086).
 *
 * This one keeps the writer's own words. A download filename goes to the operating
 * system, not into a ZIP entry table, and every current OS takes UTF-8 there — so an
 * Arabic project arrives as an Arabic filename rather than as `untitled.zip`. Only
 * the characters a filesystem genuinely refuses are removed.
 *
 * The date joins with an em dash — Frame.io's own worked file-naming examples
 * separate fields the same way, so `Why Chernobyl Exploded — 2026-08-23.zip` still
 * reads as one title, one date. Two hand-offs made the same day still share a name
 * (the studio has no revision counter to add) — the assessment's own named honest
 * limit, not a defect.
 */
export function publishArchiveFilename(projectTitle: string, generatedAt?: string): string {
  const cleaned = projectTitle
    .trim()
    // The intersection of what Windows, macOS and Linux refuse, plus control
    // characters. Everything else — including every Arabic letter — is kept.
    .replace(/[<>:"/\\|?* -]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .replace(/^[. ]+|[. ]+$/gu, '')
  const base = cleaned || 'project'
  return generatedAt ? `${base} ${DASH} ${publishDateStamp(generatedAt)}.zip` : `${base}.zip`
}

/** What a folder is of, for its names and its first page: the project, and the document too where
 *  the recipe makes a folder of one (`PublishRecipe.oneDocument`). */
export const handedTitle = (recipe: PublishRecipe, projectTitle: string, documentTitle: string): string =>
  recipe.oneDocument && documentTitle.trim() ? `${projectTitle} · ${documentTitle.trim()}` : projectTitle

/** The names every file and the folder itself begin with, from `handedTitle`: what Hand off shows
 *  before it is pressed and what the archive then holds. */
export function handedNames(recipe: PublishRecipe, title: string, generatedAt: string | undefined, rtl: boolean): { slug: string; root: string } {
  const named = recipe.oneDocument ? title.replace(' · ', ' ') : title
  return { slug: publishFolderName(named, 'project', undefined, rtl), root: publishFolderName(named, 'project', generatedAt, rtl) }
}

/* ---- the report you read BEFORE you hand off (`FR-U059`, ADR 0036 §5) ------------- */

/**
 * WHY THIS EXISTS AT ALL. ADR 0027 gave the packet engine its first real recipient and
 * shipped its fail-closed REFUSAL: when a packet cannot be assembled, Hand off writes
 * nothing and states the reason. `FR-U059` has said, in the register, in those words,
 * since Phase 5 that a refusal after the fact is not a report before it. This is the
 * report — read at the head of the view, over the choice as it stands, before the button.
 *
 * WHAT MAKES IT HONEST. It runs the packet engine's OWN preflight, over the same
 * registry the button would build from the same selection: `validateProductionPacketRegistry`
 * and `preflightProductionInputs`, unchanged and not re-implemented. A report that could
 * disagree with the thing it predicts would be worse than no report at all.
 *
 * WHAT IT IS NOT. Not a score, a percentage, a readiness bar, a traffic light or a badge
 * (ADR 0004; ADR 0024 refused the same shape for titles). Each finding is one plain
 * sentence naming one fact. And it never gates the button: a writer may hand off with
 * findings showing, and the engine's own refusal is still what actually stops a broken
 * packet.
 */
export type PublishFindingKind =
  /** The engine would refuse. Named in its own words. */
  | 'refusal'
  /** Ticked, declared, and there is nothing written in it — so it will be left out. */
  | 'empty-selected'
  /** Nothing at all is ticked, so there would be no folder worth sending. */
  | 'nothing-selected'
  /** Something the writer's own material says, stated as a fact and never as a fault. */
  | 'held-back'
  /**
   * Something this production kind's recipe asked to be looked at and the writing does
   * not have (ADR 0195). A statement, not a fault and never a gate: a folder is written
   * with these showing, exactly as it is with a held-back item showing.
   */
  | 'missing'
  /** Words the writer marked as not ready, which leave as if they were: said on a phone too. */
  | 'unfinished'
  /**
   * This document has edits that were never saved, and the folder is being made from
   * its last save rather than from them (ADR 0217). A statement, never a gate: the
   * caller supplies the fact, because whether a document has work newer than its last
   * save is a question about the studio's storage, not about the packet.
   */
  | 'unsaved'

export interface PublishFinding {
  /** Stable identity, so a list can be keyed and a test can name one. */
  id: string
  kind: PublishFindingKind
  /** One plain sentence. The whole finding. */
  message: string
}

export interface PublishPreflightReport {
  /** True when the engine would refuse to write anything at all. */
  wouldRefuse: boolean
  findings: readonly PublishFinding[]
}

export interface PublishPreflightOptions extends PublishRegistryOptions {
  document: StudioDocument
  format: Format
  /**
   * True when this document holds edits that were never saved and the packet is being
   * assembled from its last save instead (ADR 0217). Only ever true of a document the
   * writer is NOT looking at: the open one is handed to the packet live, edits and all.
   *
   * The caller decides it, because the fact lives in the studio's crash backup and not
   * in the document — core stays pure and simply says the sentence.
   */
  editsNotSaved?: boolean
}

/**
 * Run the report. Pure — it builds the same registry the button builds and asks the
 * engine's preflight about it, without running a single builder and without writing
 * anything.
 */
export function publishPreflight(options: PublishPreflightOptions): PublishPreflightReport {
  const findings: PublishFinding[] = []
  const registry = buildPublishRegistry(options)
  const chosen = selectedPublishItems(options)

  // FIRST, BECAUSE IT EXPLAINS WHAT FOLLOWS (ADR 0217). A document that is not on
  // screen reaches the packet from its last save, so a writer who typed into it and
  // never saved is reading a report about text they cannot see. Said before the
  // refusals rather than after them, because "the manuscript has no written body text"
  // about a document you just wrote in is only answerable once this sentence is there.
  //
  // THE WAY OUT NAMES ALL THREE STEPS, and that is not padding. Leaving a dirty
  // document puts its edits in the crash backup, so simply opening it and saving would
  // write the EMPTY last save over them — the opposite of what the sentence promises.
  // The studio offers them back on open (`StudioProvider.openDocument`'s restore
  // banner) under exactly the condition that produces this finding, so Restore is
  // always really on screen when a writer follows this line.
  if (options.editsNotSaved) {
    findings.push({
      id: 'unsaved:document',
      kind: 'unsaved',
      message:
        'This document has edits you have not saved, so the folder holds its last save. Open it, choose Restore, and save.',
    })
  }

  // The engine's own checks, in its own words, in its own stable order.
  const declared = registry.artifacts.flatMap((artifact) => artifact.inputs)
  const issues = [
    ...validateProductionPacketRegistry(registry),
    ...preflightProductionInputs(options.document, options.format, declared),
  ].filter((issue) => issue.severity === 'error')
  // And the ONE refusal the two above cannot see: the engine also requires the
  // document's Format to VOUCH for the set being assembled (ADR 0021), and it checks
  // that inside `assembleProductionPacket`. It never mattered while a job handed off one
  // document written in the Format the recipe was named for; it matters the moment a job
  // hands off a Short cut from that script (ADR 0037 §3), and a refusal the report
  // cannot see is exactly the gap `FR-U059` exists to close. Same id, same sentence, so
  // the report and the refusal stay one verdict rather than two opinions.
  if (!(options.format.deliverableSetIds ?? []).includes(options.recipe.id)) {
    findings.push({
      id: `refusal:registry.definition-not-declared`,
      kind: 'refusal',
      // The writer's own name for each thing, the same as every other finding here —
      // `.id` is an internal key (`format.long-video`, `publish.test`), never something
      // a writer reading this report chose or recognises (2026-09-25 surface audit,
      // "bugs found in passing").
      message: `Format “${options.format.label}” does not declare Deliverable Set “${options.recipe.label}”.`,
    })
  }
  for (const issue of issues) {
    findings.push({ id: `refusal:${issue.id}`, kind: 'refusal', message: issue.message })
  }

  // A registry with no artifacts is refused by the engine for a reason a writer cannot
  // act on ("metadata is incomplete"), so the report says the actionable thing instead.
  if (chosen.length === 0) {
    findings.push({
      id: 'nothing-selected',
      kind: 'nothing-selected',
      message: 'Nothing is ticked, so the folder would have no files in it.',
    })
  }

  // Ticked and empty. Not a refusal — `buildPublishRegistry` leaves an empty file out
  // deliberately, so one missing list never costs the writer the other six — but the
  // writer ticked it and should be told it will not be there.
  for (const item of options.recipe.items) {
    if (!options.selection.has(item.id)) continue
    if (publishItemHasContent(item, options.context)) continue
    // What the type makes is made for the documents that have it, and is no gap in the others.
    if (item.files.some(({ made }) => made)) continue
    findings.push({
      id: `empty:${item.id}`,
      kind: 'empty-selected',
      message: `“${item.label}” is ticked but has nothing written in it, so no file will be made for it.`,
    })
  }

  // What is being kept back. ADR 0027's whole promise is that the writer's own working
  // material is listed, named and OFF — this states which of those actually hold
  // something, so "held back" is a choice the writer sees rather than an omission.
  const heldBack = options.recipe.items.filter(
    (item) =>
      item.nature === 'internal' &&
      !options.selection.has(item.id) &&
      publishItemHasContent(item, options.context),
  )
  // ONE FINDING PER ITEM, not one sentence naming several. It was one combined line
  // until N8, and combining stopped working the moment an item could belong to the JOB
  // rather than to the document (ADR 0037 §1): a caller handing off two documents has to
  // be able to say the brief's line once and each document's line per document, and it
  // cannot do that with the two folded into one sentence. It is also what this report
  // says it is — one plain sentence naming one fact.
  for (const item of heldBack) {
    findings.push({
      id: `held-back:${item.id}`,
      kind: 'held-back',
      message: `“${item.label}” has something written in it and is being held back. That is the default; tick it to send it.`,
    })
  }

  // Words the writer marked as needing a source leave without the mark, so they are named here, in
  // every type: the reader of the folder has no other way to know (ADR 0257 VD-15).
  for (const need of findSourceNeeds(options.document)) {
    findings.push({
      id: `unfinished:source:${need.sectionId}:${need.at?.start ?? 0}`,
      kind: 'unfinished',
      message: `“${need.snippet}” still needs a source.`,
    })
  }

  // WHAT THIS PRODUCTION KIND ASKED TO BE LOOKED AT (ADR 0195, roadmap M12). Declared on
  // the recipe, so a recipe naming none — the video's — runs none of this and reports
  // exactly what it always did. None of them touches `wouldRefuse`.
  for (const check of options.recipe.handoffChecks ?? []) {
    findings.push(...runHandoffCheck(check, options))
  }

  return {
    wouldRefuse: findings.some((finding) => finding.kind === 'refusal') || chosen.length === 0,
    findings,
  }
}

/**
 * One declared check, run. Every branch reads only what the document and the pack
 * already hold, and every branch is SILENT when the Format has nothing for it to read —
 * a deck's Proof part means nothing to a Newsletter, and a check that invented a
 * complaint about an absent part would be the format-capability leak all over again
 * (ADR 0169).
 */
function runHandoffCheck(
  check: PublishCheckSpec,
  options: PublishPreflightOptions,
): readonly PublishFinding[] {
  const { document, format } = options
  switch (check.id) {
    // A section the writer has made and not written. It is the deck's own "which pages
    // are still blank", said one page at a time.
    case 'empty-section':
      return document.sections
        .filter((section) => section.body.trim().length === 0)
        .map((section) => ({
          id: `missing:empty-section:${section.id}`,
          kind: 'missing' as const,
          message: `“${sectionName(section, format)}” has nothing written in it.`,
        }))
    // A part the FORMAT declares that this document has no section for at all — which is
    // how the deck says "this claim rests on nothing you have written down" without
    // guessing which sentence is a claim. A role the Format does not declare is skipped
    // in silence, so the same check is inert on a Format built differently.
    case 'missing-part':
      if (check.beside && !document.sections.some(({ role, body }) => role === check.beside && body.trim())) return []
      return check.roleIds
        .filter((roleId) => (format?.structureTemplate ?? []).some((slot) => slot.role === roleId))
        .filter((roleId) => !document.sections.some((section) => section.role === roleId))
        .map((roleId) => ({
          id: `missing:part:${roleId}`,
          kind: 'missing' as const,
          message: `There is no “${
            (format?.structureTemplate ?? []).find((slot) => slot.role === roleId)?.label ?? roleId
          }” section.`,
        }))
    // A brief line with nothing in it. The deck's front matter recaps the brief
    // (`research/copywriting-deliverables-and-tools.md` §1), so an empty line there is a
    // line the recipient will not read. Named lines only: the recipe says which ones its
    // deck cannot go without, rather than reporting every field of every brief.
    case 'empty-brief-field': {
      const brief = options.context.brief ?? briefOf(document)
      return check.fieldIds
        .map((fieldId) => options.context.briefFields.find((field) => field.id === fieldId))
        .filter((field): field is { id: string; label: string } => field !== undefined)
        .filter((field) => (brief.fields[field.id] ?? '').trim().length === 0)
        .map((field) => ({
          id: `missing:brief:${field.id}`,
          kind: 'missing' as const,
          message: `The brief’s “${field.label}” is empty.`,
        }))
    }
    // A promise set up in the writing and never paid off — the studio's own shipped
    // record (`openPromises`), read here rather than a second notion of an open loop.
    case 'open-promise':
      return openPromises(document).map((promise) => ({
        id: `missing:open-promise:${promise.id}`,
        kind: 'missing' as const,
        message: `“${promise.setupText || 'Untitled setup'}” is set up and not paid off.`,
      }))
    case 'over-room':
      return roomsOf(document, format).flatMap(([id, room]) => {
        const section = document.sections.find((one) => one.id === id)!
        const written = [section.body, ...translationsOf(document).map(({ sections }) => sections[id] ?? '')]
        const over = Math.max(...written.map((text) => overRoom(text, room)))
        return over > 0
          ? [{ id: `unfinished:over-room:${id}`, kind: 'unfinished' as const, message: `“${sectionName(section, format)}” is ${over} ${over === 1 ? 'character' : 'characters'} longer than its room.` }]
          : []
      })
    case 'in-brackets':
      return document.sections.flatMap((section) =>
        [...new Set([section.title, section.body].flatMap((text) => text.match(/\[[^\][\n]+\]/g) ?? []))].map((words) => ({
          id: `unfinished:in-brackets:${section.id}:${words}`,
          kind: 'unfinished' as const,
          message: `“${sectionName(section, format)}” still has “${words}” in it.`,
        })),
      )
  }
}

/** What to call a section in a finding: its own title, else the part it was made from. */
function sectionName(section: { title: string; role?: string }, format: Format | null): string {
  const title = section.title.trim()
  if (title) return title
  const slot = (format?.structureTemplate ?? []).find((entry) => entry.role === section.role)
  return slot?.label ?? 'Untitled section'
}
