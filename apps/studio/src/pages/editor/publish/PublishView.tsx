import { Fragment, Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import { PAGES_TO_SEND } from '@katib/packs/pagesToSend'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import './sendPage.css'
import {
  assembleProductionPacket,
  buildPublishRegistry,
  documentIsPredominantlyArabic,
  documentPlayableRuntimeMinutes,
  handedNames,
  handedTitle,
  isSpokenSurface,
  publishArchive,
  publishPreflight,
  publishArchiveFilename,
  publishEntryFilename,
  publishBytes,
  publishFiles,
  localizedFolderSegment,
  localizedLeaf,
  publishFileContent,
  publishItemHasContent,
  publishItemWhyNot,
  publishItemsForArchive,
  isJobScoped,
  versionPanelFrom,
  type Brief,
  type LexiconEntry,
  type ChapterClock,
  type Format,
  type LengthCap,
  type PaceDefaults,
  type PublishContext,
  type PublishFinding,
  type PublishLanguage,
  type PublishMade,
  type Project,
  type PublishPart,
  type PublishRecipe,
  type DocTakes,
  type StudioDocument,
  type DocumentVersion,
} from '@katib/core'
import {
  isPublishLanguageCatalogued,
  briefFieldsIn,
  publishChromeFor,
  publishRecipeFor,
  type BriefProfile,
  type DeliverablesProfile,
  type PackagingProfile,
} from '@katib/packs'
import { Bidi } from '@katib/ui'
import { HelpLink } from '@/shared/helpLink'
import { withPathSeparators } from '@/shared/PathSeparator'
import { downloadBytes, handoffMessage, humanBytes, type Handoff } from '@/shared/download'
import { sha256 } from '@/shared/sha256'
import { Tooltip } from '@/shared/Tooltip'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useCompactShell } from '@/shared/useCompactShell'
import { OpenToAll } from '@/shared/projectLimit'
import { exportLabelsFor } from '../deliverables/exportLabels'
import { ArchiveName, OutgoingSelect, useMadeFiles, useHandedPrepSheet, useOutgoing } from './outgoing'
import type { PhonePublishSeam } from './PhonePublish'
import type { PageToSend } from './SendPageWindow'

// Under 600, the phone's own screen (ADR 0247 P3D; the phone design's §7.12), fetched only
// there (ADR 0129's budget); the desk never loads it — the same lazy seam `PackagingView`
// already uses for `PhonePackaging`. A line comment, not a JSDoc block, so it never reads as
// this file's own leading doc comment (precedents.test.ts's leadingCommentOf) ahead of the
// real one below.
const PhonePublish = lazy(() => import('./PhonePublish').then((m) => ({ default: m.PhonePublish })))
// Send a page (ADR 0235 L-2), fetched the first time the writer presses "Send a page…".
const SendPageWindow = lazy(() => import('./SendPageWindow').then((m) => ({ default: m.SendPageWindow })))

/**
 * FILE ▸ HAND OFF (ADR 0027) — the project's OUT nodes as one folder to hand over.
 *
 * The writer-facing word is "Hand off", chosen by the owner over the ledger's "Publish"
 * (2026-08-16). "Publish" everywhere else the writer has worked means put it on the
 * web; InDesign's "Package" would collide with this studio's own Packaging node; and
 * Scrivener's "Compile" promises one merged file where this makes a folder. "Hand off"
 * is already this product's word for the act — the Deliverables node says "Hand to my
 * editor". Only the label changed; every id, filename and module name in this feature
 * still says `publish`, the same label-only rename ADR 0023 made for the Video script
 * Format.
 *
 * A VIEW, not a dialog. Every packaging tool that ships this operation — Premiere's
 * Project Manager, Resolve's Media Management, Scrivener's Compile — puts the
 * include/exclude choice as plain checkboxes inside the one packaging surface, with
 * the consequence shown beside them (Premiere shows the size, and so does this). None
 * of them makes it a mode or a hidden policy, and neither does this: it fills the
 * middle like every other project node, the manuscript stays mounted behind it, and
 * nothing is written until the button is pressed.
 *
 * WHAT IT PROMISES. The writer's own working material — the brief, the research, the
 * comments — is OFF. Not hidden, not silently dropped: listed, named, and off, so the
 * writer can see what is being held back and can send it if they mean to. That is the
 * one promise this feature exists to keep, and it is enforced in core, not here: the
 * default selection is the recipe's `out` items that have something written in them,
 * and nothing else (ADR 0218).
 *
 * It builds nothing itself. The recipe is pack DATA, the serializers are core's, and
 * the assembly, the safe filenames and the SHA-256 manifest are ADR 0021's packet
 * engine, unchanged. This file gathers a choice and reports what happened.
 *
 * Precedent: the "What's ready" checklist below transcribes Adobe InDesign's Preflight
 * panel — a live list of conditions, each with a plain ready/not-ready state, never a
 * score — grounded in `reference/p8-grounding-2026-08-23.md` (P8 item 1, CRAFT-014,
 * ADR 0088). It reads `availability`, the SAME per-item fact the tick-list below
 * already computes (`publishItemHasContent`), so the checklist and the checkboxes can
 * never disagree about what the document holds. The delivery-language `<select>` (ADR
 * 0101/0102) transcribes this same view's OWN Register/Numerals `<select>` precedent —
 * a `w-label` beside a native `<select>` — which `DeliverablesView.tsx`'s Translations
 * node already ships; grounded in
 * `reference/handoff-packet-localization-assessment-2026-08-23.md` §4 item 6. The
 * preset buttons above the tick-list (ADR 0103) transcribe film/TV TURNOVER practice —
 * each recipient gets a NAMED SUBSET of one cut, never a new file type — checked in
 * `research/film-post-production-turnover-packages.md`.
 */

/** One document in the job, as the scope list needs to see it. */
export interface PublishScopeDocument {
  id: string
  title: string
  formatId: string
  /**
   * True when this document holds work newer than its last save — so the folder will
   * be made from the save and not from that work (ADR 0217). Never true of the OPEN
   * document, whose edits props hold live.
   *
   * The caller reads it from the crash backup with the SAME test the open path uses to
   * offer a restore (`backedUpAt > updatedAt`, `StudioProvider.openDocument`), so the
   * two can never disagree about which documents have unsaved work.
   */
  editsNotSaved: boolean
}

export interface PublishViewProps {
  document: StudioDocument
  format: Format
  project: Pick<Project, 'id' | 'title' | 'metadata'> | null
  /** Change the project's record: how its digits and dates go out is set here (ADR 0257 VD-19). */
  onChangeProject?: (change: (project: Project) => Project) => void
  /** Why the reader may not change the project, or null (ADR 0236 §1.8). */
  editLimit?: string | null
  /**
   * Every document in the job, in the project's own order (ADR 0037 §3). One entry is
   * the whole of ADR 0027's behaviour; several give the writer the choice.
   */
  projectDocuments: readonly PublishScopeDocument[]
  /** The files the project type's own parts make (`PublishFile.made`), for a type with any. */
  makeFiles?: (read: { document: StudioDocument; language: PublishLanguage; research: (of: StudioDocument) => string }) => Promise<PublishMade>
  /** Load one of them in full. The OPEN document is never loaded — props hold it live. */
  loadDocument: (id: string) => Promise<StudioDocument | undefined>
  /** Resolve a document's Format, so a Short's own clock counts a Short. */
  formatOf: (formatId: string) => Format | null
  recipe: PublishRecipe
  /**
   * Null when this project type declares no deliverables (ADR 0158) — the Campaign is
   * the first. Hand off does not need one: what the folder holds is the RECIPE's
   * business, and a recipe that names no deliverable artifact reads no deliverable
   * vocabulary. It costs exactly two things here, both stated: the delivery-language
   * options below (the list lives on the profile) and the export labels.
   */
  deliverablesProfile: DeliverablesProfile | null
  briefProfile: BriefProfile | null
  /** The JOB's brief — one idea for every document in it (ADR 0037 §1). */
  brief: Brief
  /**
   * The versions filed against the OPEN document (ADR 0194), live, so the deck's
   * options file reads what the writer has said so far rather than what was last
   * written to the store — the same reason `document` itself is held live here. Any
   * OTHER document in the job is read from the store beside its own text.
   */
  takes: DocTakes
  /** The JOB's own names and terms — the same scope, for the same reason (ADR 0186). */
  ownWords: readonly LexiconEntry[]
  chapterClock: ChapterClock
  /**
   * The writer's studio-wide pace (ADR 0042 §3), so the handed-off chapters and shorts
   * files state — and count at — the SAME pace the status bar, chapters and Shorts lens
   * do. Absent falls back to the Format's own labelled clock, exactly as before.
   */
  pace?: PaceDefaults
  /**
   * The destination this project publishes to, or null where it declares none (ADR
   * 0169). Used for ONE thing here: the packet's index states the published cap on
   * each packaging file it lists (ADR 0208), so the person about to paste a title into
   * that destination reads what it has to fit beside the file that holds it.
   */
  packagingProfile: PackagingProfile | null
  /** True when the document has unsaved edits, so the view can say what it will use. */
  dirty: boolean
  /**
   * The one language the writer set the project to (ADR 0243 §1), which the delivery
   * language starts on; null or absent for Automatic and for both, where it is read from
   * the writing, as it always was.
   */
  projectLanguage?: string | null
  /** Which Arabic its script is in, which the files say as `lang` (ADR 0257 VD-18). */
  scriptVariety?: string
  /**
   * The OPEN document's saved versions, newest or oldest first — order does not matter,
   * `versionPanelFrom` sorts by `createdAt` itself. Only a recipe that declares a version
   * panel reads them (ADR 0198); every other project type ignores them entirely.
   */
  versions: readonly DocumentVersion[]
  /** Injected only so a test can publish without a clock. */
  now?: () => string
  /** Under 600, the phone's own screen (ADR 0247 P3D); absent on the desk. */
  phone?: PhonePublishSeam
}

type Outcome =
  | { kind: 'idle' }
  | { kind: 'working' }
  | { kind: 'done'; handoff: Handoff; paths: readonly string[] }
  | { kind: 'refused'; reasons: readonly string[] }

/**
 * The published cap on each packaging FILE, by the artifact id that produces it
 * (ADR 0208) — the profile's own field rules, keyed to the packet.
 *
 * Only the three fields the destination publishes a cap for appear. Thumbnail text
 * has none (nothing publishes a maximum for words drawn on an image), the pinned
 * comment has none on record, and the chapter file's rules are a different shape
 * (a first stamp, a count, a minimum length) already stated in the packaging view.
 */
export function packagingCapsByArtifact(
  profile: PackagingProfile | null,
): Readonly<Record<string, LengthCap>> | undefined {
  if (!profile) return undefined
  return {
    'publish.packaging.titles': profile.title,
    'publish.packaging.description': profile.description,
    'publish.packaging.tags': profile.tags,
  }
}

/**
 * Under 600 the phone's own screen draws (ADR 0247 P3D), the same seam `PackagingView`
 * already uses for its own phone screen: one hook, then the branch, so the desk's own
 * hooks below stay in `DeskPublishView`, called in the same order on every one of ITS
 * renders (`react-hooks/rules-of-hooks`).
 */
/**
 * The page "Send a page…" sends (ADR 0235 L-2): the one HTML file of the item named for the
 * recipe (`@katib/packs/pagesToSend`), built exactly as the folder builds it, in the packet's
 * language. Undefined when none is named, so Hand off shows nothing of it.
 */
export function pageToSendOf(
  recipe: PublishRecipe,
  context: PublishContext,
  pageId: string | undefined = PAGES_TO_SEND[recipe.id],
): PageToSend | undefined {
  const item = recipe.items.find((candidate) => candidate.id === pageId)
  const file = item?.files.find((candidate) => candidate.filename.endsWith('.html'))
  if (!file) return undefined
  const language = context.language ?? { code: 'en', dir: 'ltr' as const }
  return { html: publishFileContent(file.artifactId, context), lang: language.code, dir: language.dir }
}

/**
 * Hand off's way to "Send a page…" (ADR 0235 L-2), shared by the desk and the phone: whether the
 * recipe names a page (`offered`), whether it holds anything yet (`ready`), the phone's row of
 * More for it (`moreRows`, built here so the phone's own chunk carries none of it), and the
 * window, fetched the first time it opens.
 */
export function useSendPage(
  recipe: PublishRecipe,
  context: PublishContext,
  availability: ReadonlyMap<string, boolean>,
  pageId: string | undefined = PAGES_TO_SEND[recipe.id],
) {
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const offered = pageId !== undefined
  const ready = offered && availability.get(pageId) === true
  const item = recipe.items.find(({ id }) => id === pageId)
  const whyNot = ready ? undefined : ((item && publishItemWhyNot(item, context)) ?? 'Nothing written yet')
  const show = useCallback(() => {
    if (!ready) return
    setLoaded(true)
    setOpen(true)
  }, [ready])
  const page = useCallback(() => pageToSendOf(recipe, context, pageId) ?? { html: '', lang: 'en', dir: 'ltr' as const }, [recipe, context, pageId])
  const moreRows = useMemo<readonly MenuBarItem[]>(
    () =>
      offered
        ? [
            {
              kind: 'action',
              id: 'handoff.send-page',
              label: 'Send a page…',
              run: show,
              disabled: !ready,
              disabledReason: whyNot,
            },
          ]
        : [],
    [offered, ready, whyNot, show],
  )
  const sendWindow = loaded ? (
    <Suspense fallback={null}>
      <SendPageWindow open={open} onClose={() => setOpen(false)} documentId={context.document.id} page={page} />
    </Suspense>
  ) : null
  return { offered, ready, whyNot, show, moreRows, window: sendWindow }
}

export function PublishView(props: PublishViewProps) {
  const compact = useCompactShell()
  if (compact && props.phone) {
    return (
      <Suspense fallback={null}>
        <OpenToAll>
          <PhonePublish {...props} phone={props.phone} />
        </OpenToAll>
      </Suspense>
    )
  }
  return <DeskPublishView {...props} />
}

function DeskPublishView(props: PublishViewProps) {
  const {
    document: doc,
    format,
    project,
    recipe,
    deliverablesProfile,
    briefProfile,
    brief,
    takes,
    ownWords,
    chapterClock,
    pace,
    formatOf,
    packagingProfile,
    versions,
    dirty,
    now: nowFn,
  } = props
  const projectTitle = handedTitle(recipe, project?.title ?? doc.title, doc.title)
  // The one storage door (T1-8, ADR 0235 §4) — another document's takes are read
  // through it instead of `@/shared/persistence/takesStore` directly.
  const { takes: takesStore } = useStudioStorage()

  const [outcome, setOutcome] = useState<Outcome>({ kind: 'idle' })

  /**
   * THE PACKET'S OWN DELIVERY LANGUAGE — now a real picker (ADR 0102, closing ADR
   * 0101's own "what remains" §2).
   *
   * `languageOptions` is the shipped language list (`DeliverablesProfile.languages`,
   * the same curated BCP 47 set the Translations node's own "Add a language" picker
   * uses) FILTERED to the codes this build's chrome/vocabulary catalogs actually have a
   * real translation for (`isPublishLanguageCatalogued`) — never an option that would
   * silently hand back English chrome while claiming to be something else.
   *
   * `languageCode` STARTS on the project's own language when the writer set one
   * (ADR 0243 §1) and a catalog delivers it. Otherwise it starts on the default ADR 0101
   * shipped with no picker at all: Arabic when the open document's own manuscript is
   * predominantly Arabic script (the same `documentIsPredominantlyArabic` gate the bidi
   * caution elsewhere already reads), English otherwise. Either way the writer is free
   * to change it from there. This is
   * plain `useState`, not derived from `doc` on every render, because a picked value
   * must not silently snap back if the document's own script share changes underneath
   * an open Hand-off view.
   */
  const languageOptions = useMemo(
    // Empty for a production that declares no deliverables profile (ADR 0158): the
    // shipped language list lives on the profile, so with none there is no picker — and
    // the packet is built in the language the default below chooses, which is exactly
    // what every packet did before ADR 0102 added the picker.
    () => (deliverablesProfile?.languages ?? []).filter((option) => isPublishLanguageCatalogued(option.code)),
    [deliverablesProfile],
  )
  // The project's own language first, when the writer set one (ADR 0243 §1) and this
  // build can deliver in it; otherwise the writing decides.
  const [languageCode, setLanguageCode] = useState<string>(() => {
    const declared = props.projectLanguage
    if (declared && isPublishLanguageCatalogued(declared)) return declared
    return documentIsPredominantlyArabic(doc) ? 'ar' : 'en'
  })
  const { language, written, shownTitle, settings } = useOutgoing(props, languageCode)
  const chrome = useMemo(() => publishChromeFor(languageCode), [languageCode])
  /**
   * The RECIPE's own words (folder labels, item labels/notes, per-file notes, the
   * recipe's `blurb`, `neverIncluded`), translated for the chosen language (ADR 0102) —
   * `publishRecipeVocab.ts`'s overlay, applied only to what feeds the ASSEMBLED packet
   * (`00-START-HERE.html`'s manifest table reads these verbatim). The checklist THIS
   * VIEW renders below still reads the original, English `recipe` prop — this surface's
   * own words stay the studio's UI language regardless of the delivery language chosen,
   * exactly as ADR 0101 already decided for every other control on this page (no new
   * `.tsx` chrome), the same way an export dialog's own controls stay in the app's
   * language while the exported material carries the language actually chosen.
   */
  const deliveryRecipe = useMemo(() => publishRecipeFor(recipe, languageCode), [recipe, languageCode])

  /* ---- THE SCOPE: the whole job, or one document (ADR 0037 §3) ------------------
   *
   * Scrivener's compile group, applied here: what you hand over is a chosen SUBTREE of
   * the project, not "whatever happens to be open". Before this, Hand off silently
   * acted on the open document and named it in the header — which was honest while a
   * project held one document and ambiguous the moment ADR 0029 made a job wider than
   * its script.
   *
   * It is presented as the pattern this view already uses for items — a checkbox with
   * the size beside it — rather than as a mode, a dropdown or a second dialog, because
   * "which of these, and what does each cost" is the same question the item list below
   * already asks and Premiere's Project Manager and Resolve's Media Management both
   * answer this way.
   *
   * The default is the WHOLE JOB. A job of one document is exactly what ADR 0027
   * shipped, down to the folder layout and the bytes.
   */
  const [loaded, setLoaded] = useState<ReadonlyMap<string, StudioDocument>>(() => new Map())
  const [scope, setScope] = useState<ReadonlySet<string>>(
    () => new Set(props.projectDocuments.map((entry) => entry.id)),
  )
  const { projectDocuments, loadDocument } = props
  useEffect(() => {
    let cancelled = false
    void (async () => {
      const next = new Map<string, StudioDocument>()
      for (const entry of projectDocuments) {
        // Never the open one: props hold it LIVE, with the edits the writer has not
        // saved, and the header already promises those are what the folder is made from.
        if (entry.id === doc.id) continue
        const full = await loadDocument(entry.id)
        if (full) next.set(entry.id, full)
      }
      if (!cancelled) setLoaded(next)
    })()
    return () => {
      cancelled = true
    }
  }, [projectDocuments, loadDocument, doc.id])

  // A document the writer can actually hand off: the open one, or one that loaded.
  const resolveDocument = useCallback(
    (id: string): StudioDocument | null =>
      id === doc.id ? doc : (loaded.get(id) ?? null),
    [doc, loaded],
  )

  const prepSheet = useHandedPrepSheet(props, resolveDocument, languageCode)
  const made = useMadeFiles(props, language)
  const contextFor = useCallback(
    (target: StudioDocument): PublishContext => ({
      ...written(target),
      prepSheet,
      made,
      // `language` (ADR 0101/0102) — overlays the profile's own English shot-list/
      // shorts columns, footage types, delivery marks, screen-note labels and caption
      // notes with the catalogued translation, when one applies (`deliverablesVocab.ts`).
      labels: exportLabelsFor(deliverablesProfile, language),
      chapterClock,
      briefFields: briefFieldsIn(briefProfile, languageCode),
      // The JOB's brief, so a handed-off `brief.txt` says the same thing the Brief node
      // does however the project came to have it — and says it once per job rather than
      // differently for each document in it (ADR 0037 §1).
      brief,
      // The versions filed against this document, so the deck can print the options
      // considered (ADR 0194). The open document's are the live ones the writer is
      // still editing; another document in the same job is read from the store, the
      // same way its own text is. A document with nothing filed writes no such file.
      takes: target.id === doc.id ? takes : takesStore.readTakes(target.id),
      // The project's own names and terms, threaded exactly like the brief above so the
      // handed-off page carries them to whoever receives the script (ADR 0186).
      ownWords,
      format: formatOf(target.formatId),
      // The honest clock (ADR 0042 §3) — was never threaded through, so a shorts file
      // always counted at the Format's default clock even when the writer had set their
      // own pace, silently disagreeing with the screen it was read on.
      pace,
      // The packet's own delivery language (ADR 0101) — see the `language`/`chrome`
      // memos above. Absent (English) leaves every byte exactly as it always was.
      language,
      chrome,
      // The per-section note's own declared words, read off the recipe already resolved
      // for this packet's language (ADR 0195). Absent for a recipe that declares no
      // note, which is what leaves the video packet's bytes exactly as they were.
      sectionNote: deliveryRecipe.sectionNote,
    }),
    [
      written,
      deliverablesProfile,
      briefProfile,
      brief,
      ownWords,
      chapterClock,
      formatOf,
      pace,
      language,
      languageCode,
      chrome,
      deliveryRecipe,
      prepSheet,
      made,
      doc.id,
      takes,
      takesStore,
    ],
  )

  const context = useMemo<PublishContext>(() => contextFor(doc), [contextFor, doc])

  /** The chosen documents, in the project's own order, with the open one substituted in. */
  const chosenDocuments = useMemo(
    () =>
      projectDocuments
        .filter((entry) => scope.has(entry.id))
        .map((entry) => resolveDocument(entry.id))
        .filter((entry): entry is StudioDocument => entry !== null),
    [projectDocuments, scope, resolveDocument],
  )

  const toggleDocument = useCallback((id: string) => {
    setScope((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setOutcome({ kind: 'idle' })
  }, [])

  // Which items are OFFERED — declared by the recipe and with something actually in
  // them. An item with nothing written into it is shown, greyed, saying so; hiding it
  // would make the folder's shape look different from one project to the next for no
  // reason the writer could see.
  const availability = useMemo(
    () =>
      new Map(recipe.items.map((item) => [item.id, publishItemHasContent(item, context)] as const)),
    [recipe, context],
  )

  /**
   * WHAT IS TICKED IS ONE VALUE, NOT TWO (ADR 0218).
   *
   * `answers` holds the writer's OWN answers and nothing else: an id is in here only
   * because a hand moved that checkbox. Everything else is the DEFAULT, and the default
   * is the one the recipe data already states in its own words — "**out** this is the
   * work. It goes in the folder unless the writer says no. **internal** this is the
   * writer's own working material. It stays behind unless the writer says yes"
   * (`packages/packs/src/publishRecipes.ts`, the file head) — narrowed by the fact the
   * engine has always enforced: it refuses to write an empty file
   * (`publishItemHasContent`, `packages/core/src/publish.ts`). An item with nothing
   * written into it cannot go in the folder, so it is not ticked.
   *
   * Before this, `selection` was seeded once with every `out` item and never consulted
   * `availability`, while the checkbox two hundred lines down drew `available &&
   * selection.has(id)` and `applyPreset` right below filtered on it. So the view held
   * one answer and drew another, and `publishPreflight` — which reads the state, not the
   * drawing — reported six complaints about boxes a writer could see were not ticked:
   * "'Shot list' is ticked but has nothing written in it". The fix is not to seed the
   * set more carefully; it is to stop keeping a second copy of the answer. `selection`
   * is now DERIVED, so the boxes, the report and the bytes read the same value.
   *
   * It also restores what seeding once could never do: an item the writer fills AFTER
   * opening Hand off ticks itself, because the default is recomputed rather than frozen
   * at mount.
   */
  const [answers, setAnswers] = useState<ReadonlyMap<string, boolean>>(() => new Map())

  const selection = useMemo<ReadonlySet<string>>(() => {
    const ticked = new Set<string>()
    for (const item of recipe.items) {
      if (availability.get(item.id) !== true) continue
      if (answers.get(item.id) ?? item.nature === 'out') ticked.add(item.id)
    }
    return ticked
  }, [recipe, availability, answers])

  const toggle = useCallback(
    (id: string) => {
      const wanted = !selection.has(id)
      setAnswers((current) => new Map(current).set(id, wanted))
      setOutcome({ kind: 'idle' })
    },
    [selection],
  )

  /**
   * PER-RECIPIENT PACKAGES (P8 item 4, FILM-009, ADR 0103) — a preset PRE-FILLS
   * `selection` from its named subset; it does not lock anything, so every box stays
   * hand-toggleable afterward through `toggle` above. A preset is a set of ANSWERS — yes
   * to the items it names, no to the rest — so it goes through the same `availability`
   * filter every other answer does and can never tick an item with nothing written into
   * it yet.
   */
  const applyPreset = useCallback(
    (itemIds: readonly string[]) => {
      setAnswers(new Map(recipe.items.map((item) => [item.id, itemIds.includes(item.id)] as const)))
      setOutcome({ kind: 'idle' })
    },
    [recipe],
  )

  /**
   * `FR-U059` — THE REPORT YOU READ BEFORE YOU HAND OFF (ADR 0036 §5).
   *
   * ADR 0027 shipped the engine's fail-closed REFUSAL: when a packet cannot be
   * assembled, nothing is written and the reason is stated. The register has said since
   * Phase 5, in these words, that a refusal after the fact is not a report before it.
   * This is the report — and it runs the packet engine's OWN preflight, over the same
   * registry the button would build from the same selection, which is what makes it and
   * the refusal the same verdict rather than two opinions.
   *
   * It never gates the button. A writer may hand off with findings showing.
   */
  const jobItemIds = useMemo(
    () => recipe.items.filter(isJobScoped).map((item) => item.id),
    [recipe],
  )

  const preflight = useMemo(() => {
    const targets = chosenDocuments.length > 0 ? chosenDocuments : [doc]
    const many = targets.length > 1
    let wouldRefuse = false
    const findings: PublishFinding[] = []
    for (const target of targets) {
      const report = publishPreflight({
        recipe: deliveryRecipe,
        context: contextFor(target),
        selection,
        document: target,
        format: formatOf(target.formatId) ?? format,
        // The open document is handed over live, so it is never the one with work the
        // folder cannot see (ADR 0217).
        editsNotSaved:
          target.id !== doc.id &&
          projectDocuments.some((entry) => entry.id === target.id && entry.editsNotSaved),
      })
      wouldRefuse = wouldRefuse || report.wouldRefuse
      for (const finding of report.findings) {
        // A finding about a JOB item — the brief — is about the whole job, so it is said
        // once and names no document. Saying "Script — the Brief is being held back" and
        // then the same for every other document would be three sentences about one
        // record (ADR 0037 §1).
        if (jobItemIds.some((id) => finding.id === `held-back:${id}` || finding.id === `empty:${id}`)) {
          if (!findings.some((known) => known.id === finding.id)) findings.push(finding)
          continue
        }
        // With several documents a finding has to say WHICH one, or the writer cannot
        // act on it. With one it reads exactly as it did before (ADR 0027).
        findings.push(
          many
            ? {
                ...finding,
                id: `${target.id}:${finding.id}`,
                message: `${target.title || 'Untitled'} — ${finding.message}`,
              }
            : finding,
        )
      }
    }
    return { wouldRefuse, findings }
  }, [
    deliveryRecipe,
    contextFor,
    selection,
    chosenDocuments,
    projectDocuments,
    doc,
    format,
    formatOf,
    jobItemIds,
  ])

  // The size, as Premiere's Project Manager shows it beside its own checkboxes: what
  // ticking this costs, before you commit to it. Serialized text only — the archive
  // stores rather than compresses, so this is honest within a few hundred bytes of
  // headers rather than a guess at a compression ratio.
  const filesFor = useCallback(
    (target: StudioDocument) => publishFiles({ recipe: deliveryRecipe, context: contextFor(target), selection }),
    [contextFor, deliveryRecipe, selection],
  )

  // Everything the folder will hold: a job item is written once, so only the first document's
  // copy of it counts.
  const chosenFiles = useMemo(
    () => chosenDocuments.flatMap((target, index) => filesFor(target).filter(({ item }) => index === 0 || !isJobScoped(item))),
    [chosenDocuments, filesFor],
  )
  const estimatedBytes = useMemo(() => publishBytes(chosenFiles), [chosenFiles])

  /**
   * How many FILES the whole folder will hold, with the page that opens it (`00-START-HERE.html`).
   *
   * Files, not items, and that is the fix rather than a detail (F4, C-040). This line
   * used to count logical ITEMS while the line after the run counted physical FILES,
   * so "25 items" was answered by "43 files" and read as a wrong number when it was
   * two different questions shown as if comparable. Both now count `publishFiles`.
   */
  const chosenFileCount = chosenFiles.length && chosenFiles.length + 1

  // The date that will land in the folder's own name once Hand off actually runs
  // (ADR 0086) — read the same way `run()` reads `generatedAt`, so what this preview
  // shows and what the button then writes can disagree by no more than the moment
  // between looking and clicking. `slug` stays UNDATED: it is what leads every leaf
  // filename inside the archive (`publishEntryFilename`), and only the root folder
  // itself carries the date.
  const previewGeneratedAt = (nowFn ?? (() => new Date().toISOString()))()
  const archiveName = publishArchiveFilename(projectTitle, previewGeneratedAt)
  const rtl = language?.dir === 'rtl'
  const { slug, root: rootFolder } = handedNames(recipe, projectTitle, previewGeneratedAt, rtl)

  /**
   * WHEN THE ONE BUTTON CANNOT RUN, AND WHAT IT SAYS ABOUT IT (F6, C-052; ADR 0047 §2).
   *
   * The condition is the old one, unchanged: nothing would be written. What is new is
   * that it now has to SAY so. The button used to grey with the native attribute and no
   * sentence at all, which nobody had to notice while it sat four screens below the fold
   * — and which is on screen the whole time now that the bar is pinned there.
   *
   * Two branches because they are two different missing things, and telling a writer to
   * tick an item when what is unticked is the document would send them to the wrong list.
   * "Making it…" needs no sentence: the label is already the answer.
   */
  const sendPage = useSendPage(recipe, context, availability)
  const blocked = chosenFileCount === 0 || outcome.kind === 'working'
  const blockedWhy =
    outcome.kind === 'working'
      ? 'The folder is being written.'
      : chosenDocuments.length === 0
        ? 'Tick at least one document first.'
        : chosenFileCount === 0
          ? 'Tick at least one thing to put in the folder first.'
          : undefined

  /**
   * THE VERSION THIS FOLDER IS BEING HANDED OFF AT (ADR 0198, roadmap M7).
   *
   * The writer's LATEST save of the open document, because that is the writing the packet
   * is assembled from — every earlier version is a round already handed over. `dirty` is
   * the honest half: when the live document has moved on since that save, the page says
   * so rather than letting a recipient read the folder as that version exactly.
   *
   * Computed only for a recipe that declares a panel, so a video packet does not pay for
   * a section comparison it will never print, and `undefined` when the document has no
   * saved version at all — there is no round to name, and no panel is the right answer
   * (`publishIndexHtml` renders the empty string for it).
   *
   * A job that hands off SEVERAL documents still prints one panel, for the document Hand
   * off was opened from: the panel names the round, and the round is the job's, not one
   * file's. Stated in ADR 0198 rather than left as a silent choice.
   */
  const versionPanel = useMemo(() => {
    if (recipe.versionPanel !== true || versions.length === 0) return undefined
    const latest = [...versions].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0))[0]
    if (!latest) return undefined
    return versionPanelFrom(versions, latest.id, dirty) ?? undefined
  }, [recipe, versions, dirty])

  const run = useCallback(async () => {
    setOutcome({ kind: 'working' })
    // ADR 0128 — this whole body used to have no catch of its own: an unexpected
    // failure below the engine's own fail-closed refusal (a corrupt digest, a browser
    // download-API error, `publishArchive`'s own "artifact claimed by no recipe item"
    // throw) left `outcome` stuck at `'working'` forever with nothing telling the
    // writer why — an unhandled rejection, not a message. This is a READ-ONLY export:
    // nothing here ever writes to the source document, the project or the durable
    // save, so the only thing at risk was the writer's own understanding of what
    // happened. The catch reuses the SAME 'refused' outcome the engine's own fail-
    // closed path already renders below, rather than inventing a second shape for
    // "nothing was written".
    try {
      const generatedAt = (nowFn ?? (() => new Date().toISOString()))()
      // One packet per chosen document, assembled by the engine unchanged, folded into
      // one archive (ADR 0037 §3). Fail-closed still means the WHOLE folder: if any one
      // document cannot be assembled, nothing at all is written, because a folder missing
      // a document without saying so is worse than no folder.
      const parts: PublishPart[] = []
      for (const target of chosenDocuments) {
        const targetContext = contextFor(target)
        const options = { recipe: deliveryRecipe, context: targetContext, selection }
        const assembly = await assembleProductionPacket({
          document: target,
          format: formatOf(target.formatId) ?? format,
          definitionId: deliveryRecipe.id,
          registry: buildPublishRegistry(options),
          generatedAt,
          sha256,
          pace,
        })
        if (!assembly.ok || !assembly.packet) {
          // Fail-closed, and say what stopped it in the engine's own words, naming the
          // document it stopped on.
          setOutcome({
            kind: 'refused',
            reasons: assembly.issues
              .filter((issue) => issue.severity === 'error')
              .map((issue) => `${target.title || 'Untitled'} — ${issue.message}`),
          })
          return
        }
        const targetFormat = formatOf(target.formatId) ?? format
        parts.push({
          documentTitle: target.title,
          packet: assembly.packet,
          // Expanded with one caption file per document translation (B10, ADR 0106), so
          // `publishArchive`'s folder mapping finds each translation's file.
          items: publishItemsForArchive(options),
          // A spoken document states its own runtime on the index (C-083, ADR 0105),
          // computed from the SAME speaking clock the chapters file uses (chapterClock),
          // so the index runtime and the chapters times can never disagree (ADR 0042).
          runtimeSeconds: isSpokenSurface(targetFormat)
            ? Math.round(documentPlayableRuntimeMinutes(target, chapterClock.speakingWpm, targetFormat) * 60)
            : undefined,
        })
      }
      const archive = await publishArchive({
        recipe: deliveryRecipe,
        parts,
        projectTitle,
        shownTitle: shownTitle && ((title) => shownTitle(title, doc)),
        generatedAt,
        sha256,
        language,
        chrome,
        // Pack DATA, resolved here and not in core, which imports no pack (ADR 0002).
        // One map for the whole packet is right while a project type names ONE
        // destination: the only files with caps are the packaging ones, and only a
        // Format that declares that destination writes them (ADR 0169).
        caps: packagingCapsByArtifact(packagingProfile),
        version: versionPanel,
      })
      const handoff = downloadBytes(archive)
      setOutcome({ kind: 'done', handoff, paths: archive.paths })
    } catch {
      setOutcome({
        kind: 'refused',
        reasons: ['Sorry, something unexpected stopped it. Try again.'],
      })
    }
  }, [
    deliveryRecipe,
    contextFor,
    selection,
    chosenDocuments,
    format,
    projectTitle,
    shownTitle,
    doc,
    nowFn,
    formatOf,
    versionPanel,
    pace,
    language,
    chrome,
    chapterClock.speakingWpm,
    packagingProfile,
  ])

  return (
    <div className="pb-view">
      <header className="pb-head">
        <h1 className="w-page-title pb-head__title">Hand off</h1>
        <p className="w-meta pb-head__meta">
          <Bidi>{projectTitle}</Bidi>
        </p>
        {/* The "what this page does" sentence moved fully into the Help page itself
            (direction 16, register row 45) — the same "title plus one quiet link, no
            standing blurb" shape `DeliverablesView.tsx`'s own `Head` already uses. */}
        <p className="w-meta pb-head__meta">
          <HelpLink topic="handoff" />
        </p>
        {/* THE PACKET'S OWN DELIVERY LANGUAGE (ADR 0101/0102) — a native <select>
            transcribing the shipped "Add a language" picker's own shape
            (`DeliverablesView.tsx`'s Translations node — a labelled `<select>` beside a
            `w-label`, the same form that node's Register/Numerals pickers already use),
            per the assessment `reference/handoff-packet-localization-assessment-2026-08-23.md`
            §4 item 6. Scoped to the languages this build's catalog has a REAL translation
            for (`isPublishLanguageCatalogued`), never an option that would silently hand
            back English chrome while claiming to be something else. Hidden entirely once
            there is nothing to choose between. */}
        {languageOptions.length > 1 ? (
          <label className="pb-head__lang" htmlFor="pb-language">
            <span className="w-label">Delivery language</span>
            <select
              id="pb-language"
              className="ed-input pb-head__lang-select"
              value={languageCode}
              onChange={(event) => setLanguageCode(event.target.value)}
            >
              {languageOptions.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {settings.map((setting) => (
          <OutgoingSelect key={setting.field} setting={setting} limit={props.editLimit ?? null} />
        ))}
        {/* The file-naming paragraph that used to sit here (what a filename looks like,
            and why it is plain ASCII) moved to the "handoff" Help page: no surveyed tool
            prints a standing explanation permanently under its title
            (research/view-headers-and-standing-explainers.md, 2026-08-21) — this header
            already named the project once, with no generated "For {project}" sentence,
            which is why it needed no change there. The fact is asserted against the
            "handoff" Help page in helpContent.test.ts. */}
        {/* WHAT THE FOLDER IS MADE FROM, said only about the document it is true of
            (ADR 0217). It used to end "the folder is made from what is on screen now",
            which is the whole folder's worth of promise for one document's worth of
            fact: only the OPEN document reaches the packet live, and every other one
            comes from its last save. A campaign whose Message had been typed into and
            never saved read "Message — The manuscript has no written body text" under
            a header claiming those very edits were in the folder. The second sentence
            now says what the folder takes from THIS document, and the third states the
            rule for the rest — shown only where there is a rest to state it for. Which
            of them actually has unsaved work is said per document in the report below,
            never guessed at here. */}
        {dirty ? (
          <p className="w-note pb-head__note">
            This document has edits you have not saved. The folder takes it as it is on
            screen, so those edits are in it.
            {projectDocuments.length > 1
              ? ' Every other document comes from its last save.'
              : ''}
          </p>
        ) : null}
      </header>

      {/* Facts, in plain sentences, and never a score: no count out of ten, no
          percentage, no traffic light and no "ready to hand off" badge (ADR 0004;
          ADR 0024 refused the same shape for titles). The head says either that nothing
          would stop it or how many things would, in words. */}
      <section className="pb-preflight" aria-labelledby="pb-preflight-title">
        <h2 className="w-view-title pb-preflight__title" id="pb-preflight-title">
          Before you hand off
        </h2>
        {preflight.findings.length === 0 ? (
          <p className="w-note pb-preflight__clear">
            Nothing here would stop the folder being written.
          </p>
        ) : (
          <>
            <p className="w-note pb-preflight__lead">
              {preflight.wouldRefuse
                ? 'Something here would stop the folder being written.'
                : 'The folder can be written. These are worth knowing first.'}
            </p>
            <ul className="pb-findings">
              {preflight.findings.map((finding) => (
                <li className="pb-finding" key={finding.id} data-kind={finding.kind}>
                  <span className="w-value pb-finding__text">{finding.message}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {/* THE CHECKLIST YOU CHECK BEFORE YOU HAND OFF (P8 item 1, ADR 0088). InDesign's
          Preflight panel is the named precedent (see the file head): a plain list of
          conditions, each with a ready/not-ready state, never a score. It reads
          `availability` — the SAME per-item fact `publishItemHasContent` already
          computes for the tick-list below — so the two can never disagree about what
          the open document holds. Only the items that are the WORK (`nature: 'out'`)
          are readiness conditions; the writer's own material is a choice, covered by
          "held back" above, not a gap here. */}
      <section className="pb-list pb-checklist" aria-labelledby="pb-checklist-title">
        <h2 className="w-view-title pb-list__title" id="pb-checklist-title">
          What’s ready
        </h2>
        <ul className="pb-checklist__rows">
          {recipe.items
            .filter((item) => item.nature === 'out')
            .map((item) => {
              const ready = availability.get(item.id) === true
              return (
                <li
                  className="pb-checklist__row"
                  key={item.id}
                  data-state={ready ? 'ready' : 'missing'}
                >
                  <span className="w-value pb-checklist__label">{item.label}</span>
                  <span className="w-value pb-checklist__state">
                    {ready ? 'Ready' : (publishItemWhyNot(item, context) ?? 'Nothing written yet')}
                  </span>
                </li>
              )
            })}
        </ul>
      </section>

      {/* WHICH DOCUMENTS (ADR 0037 §3). Shown only when there is a choice to make: a
          job of one document has one answer, and a list of one is a question with no
          alternative. This is Scrivener's compile group, in the checkbox-and-size shape
          the item list below already uses. */}
      {projectDocuments.length > 1 ? (
        <section className="pb-list pb-scope" aria-labelledby="pb-scope-title">
          <h2 className="w-view-title pb-list__title" id="pb-scope-title">
            Which documents
          </h2>
          <p className="w-note pb-folder__label">
            The whole job, or one document out of it. Each one gets its own folder inside.
          </p>
          <ul className="pb-items">
            {projectDocuments.map((entry) => {
              const target = resolveDocument(entry.id)
              const id = `pb-doc-${entry.id}`
              const live = entry.id === doc.id
              return (
                <li className="pb-item" key={entry.id}>
                  <input
                    id={id}
                    className="pb-item__check"
                    type="checkbox"
                    checked={target !== null && scope.has(entry.id)}
                    disabled={target === null}
                    aria-describedby={`${id}-note`}
                    onChange={() => toggleDocument(entry.id)}
                  />
                  <div className="pb-item__body">
                    <label className="w-value pb-item__label" htmlFor={id}>
                      <Bidi>{entry.title || 'Untitled'}</Bidi>
                      {live ? <span className="w-meta pb-item__tag">open</span> : null}
                    </label>
                    <p className="w-note pb-item__note" id={`${id}-note`}>
                      {target === null
                        ? 'Still reading this one.'
                        : `${formatOf(entry.formatId)?.label ?? 'Document'} · about ${humanBytes(
                            publishBytes(filesFor(target)),
                          )}`}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}

      <section className="pb-list" aria-labelledby="pb-list-title">
        <h2 className="w-view-title pb-list__title" id="pb-list-title">
          What goes in
        </h2>
        <p className="w-note pb-folder__label">
          {projectDocuments.length > 1
            ? 'The same choice applies to every document you hand off.'
            : `From the document ${doc.title || 'Untitled'}.`}
        </p>
        {/* PER-RECIPIENT PACKAGES (P8 item 4, FILM-009, ADR 0103, see the file head) —
            each button PRE-FILLS the tick-list below with a named subset of the SAME
            items every checkbox already ticks from; it changes which boxes start
            ticked, never what a ticked box produces. Hidden entirely when the recipe
            declares no presets, exactly as every other optional recipe field already
            behaves in this view. */}
        {recipe.turnoverPresets && recipe.turnoverPresets.length > 0 ? (
          <div className="pb-presets" role="group" aria-label="Package for">
            {recipe.turnoverPresets.map((preset) => (
              <Tooltip
                key={preset.id}
                label={`Tick: ${preset.itemIds
                  .map((id) => recipe.items.find((item) => item.id === id)?.label)
                  .filter((label): label is string => Boolean(label))
                  .join(', ')}`}
              >
                <button
                  type="button"
                  className="ed-control pb-presets__button"
                  onClick={() => applyPreset(preset.itemIds)}
                >
                  {preset.label}
                </button>
              </Tooltip>
            ))}
          </div>
        ) : null}
        {recipe.folders.map((folder) => {
          const items = recipe.items.filter((item) => item.folder === folder.name)
          if (items.length === 0) return null
          return (
            <div className="pb-folder" key={folder.name}>
              <h3 className="w-row-title pb-folder__name">
                <code>{localizedFolderSegment(folder.name, deliveryRecipe.folders.find(({ name }) => name === folder.name)?.arabicName, rtl)}/</code>
              </h3>
              <p className="w-note pb-folder__label">{folder.label}</p>
              <ul className="pb-items">
                {items.map((item) => {
                  const available = availability.get(item.id) === true
                  const id = `pb-item-${item.id}`
                  return (
                    <li className="pb-item" key={item.id}>
                      <input
                        id={id}
                        className="pb-item__check"
                        type="checkbox"
                        // `selection` already folds `availability` in (ADR 0218), so
                        // this draws the value the report and the bytes read.
                        checked={selection.has(item.id)}
                        disabled={!available}
                        aria-describedby={`${id}-note`}
                        onChange={() => toggle(item.id)}
                      />
                      <div className="pb-item__body">
                        <label className="w-value pb-item__label" htmlFor={id}>
                          {item.label}
                          {item.nature === 'internal' ? (
                            <span className="w-meta pb-item__tag">yours — off unless you say so</span>
                          ) : null}
                        </label>
                        <p className="w-note pb-item__note" id={`${id}-note`}>
                          {available ? item.note : (publishItemWhyNot(item, context) ?? 'Nothing in this yet.')}
                        </p>
                        {/* The names as they will really be, project slug and all
                            (ADR 0030) — a list that showed the recipe's bare leaf names
                            would not match the archive the writer then opens. */}
                        <p className="w-meta pb-item__files">
                          {(deliveryRecipe.items.find((each) => each.id === item.id) ?? item).files.map((file, at) => (
                            <Fragment key={file.artifactId}>
                              {at ? ' · ' : null}
                              <bdi>{publishEntryFilename(slug, localizedLeaf(file.filename, file.arabicName, rtl))}</bdi>
                            </Fragment>
                          ))}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}

        <div className="pb-folder pb-folder--never">
          <h3 className="w-row-title pb-folder__name">Never in the folder</h3>
          <ul className="w-note pb-never">
            {/* The reason's menu-path separator wrapped for the accessibility tree
                (ADR 0147). This applies to whichever language the recipe is showing;
                the accessible name is Google's English "and then" in both — the
                Arabic wording for it belongs to the §A12 Arabic sitting. */}
            {recipe.neverIncluded.map((entry) => (
              <li key={entry.label}>
                <strong>{entry.label}</strong> — {withPathSeparators(entry.reason)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* THE PAGE'S ONE ACTION, PINNED TO THE FOOT OF ITS OWN SURFACE (F6, C-052).
       *
       * Measured before the fix: this button sat 4.28 screens below the fold of its own
       * page at 720p — a writer who came here to hand the job over had to scroll past
       * every checkbox in the recipe to find the one control the page exists for.
       *
       * It is `position: sticky` at the block-end of `.pb-view`, which is the same
       * mechanism `deliverables.css` already ships for its preview column (one pattern,
       * one implementation), turned to the other edge. Sticky rather than fixed on
       * purpose: the bar is still the last thing in the flow, so at the bottom of the
       * scroll it comes to rest at its natural place and covers nothing permanently.
       *
       * The OUTCOME lives in here with it, not in the flow above, and that is the whole
       * reason this is a section rather than a bare row: an action pinned where the
       * writer is looking whose result appears four screens away is F4's "silent
       * outcome" defect wearing a different hat. The heading this section used to carry
       * is gone — it said "Make the folder" a centimetre from a button that says "Make
       * the folder", which is repetition once the two are side by side — and the
       * section's name is now the region's own label, so a screen reader can still jump
       * straight here. */}
      <section className="pb-run" aria-label="Make the folder">
        <div className="pb-run__bar">
          <p className="w-value pb-run__facts">
            {chosenDocuments.length}{' '}
            {chosenDocuments.length === 1 ? 'document' : 'documents'} · {chosenFileCount}{' '}
            {chosenFileCount === 1 ? 'file' : 'files'} · about {humanBytes(estimatedBytes)} ·{' '}
            <code><ArchiveName name={`${rootFolder}/`} /></code> inside <ArchiveName name={archiveName} />
          </p>
          {sendPage.offered ? (
            <Tooltip label={sendPage.whyNot}>
              <button
                type="button"
                className="ed-control pb-run__send"
                aria-disabled={sendPage.ready ? undefined : true}
                aria-haspopup="dialog"
                onClick={sendPage.show}
              >
                Send a page…
              </button>
            </Tooltip>
          ) : null}
          {/* `aria-disabled`, not the attribute (ADR 0047 §2). This button used to grey
              natively and say NOTHING about why — which nobody had to notice while it was
              buried at the bottom of the page, and which is on screen the whole time now
              that the bar is pinned. A natively disabled button takes no pointer events,
              so the reason could never be read off it. */}
          <Tooltip label={blockedWhy}>
            <button
              type="button"
              className="ed-control ed-control--accent pb-run__go"
              aria-disabled={blocked ? true : undefined}
              onClick={() => {
                if (blocked) return
                void run()
              }}
            >
              {outcome.kind === 'working' ? 'Making it…' : 'Make the folder'}
            </button>
          </Tooltip>
        </div>

        <div className="pb-outcome" role="status" aria-live="polite">
          {outcome.kind === 'done' ? (
            <>
              {/* NOT "Saved" (F4, C-040). Nothing here saved anything: the file was
                  handed to the browser, which decides on its own whether and where it
                  lands. `handoffMessage` is that sentence, shared by every download in
                  the studio so none of them can quietly claim more. */}
              <p className="w-value pb-outcome__line">
                <ArchiveName name={outcome.handoff.filename} />{' '}
                {handoffMessage(outcome.handoff, outcome.paths.length)}
              </p>
              <ul className="w-meta pb-outcome__paths">
                {outcome.paths.map((path) => (
                  <li key={path}>
                    <code>{path}</code>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {outcome.kind === 'refused' ? (
            <>
              <p className="w-value pb-outcome__line pb-outcome__line--refused">
                Nothing was written. The folder is made in one piece or not at all:
              </p>
              <ul className="w-meta pb-outcome__paths">
                {outcome.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </section>
      {sendPage.window}
    </div>
  )
}
