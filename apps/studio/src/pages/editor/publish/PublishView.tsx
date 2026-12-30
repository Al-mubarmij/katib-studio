import { Fragment, Suspense, lazy, useCallback, useMemo, useState } from 'react'
import { PAGES_TO_SEND } from '@katib/packs/pagesToSend'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import './sendPage.css'
import {
  isJobScoped,
  localizedFolderSegment,
  localizedLeaf,
  publishEntryFilename,
  publishFileContent,
  publishItemWhyNot,
  type Brief,
  type ChapterClock,
  type DocTakes,
  type DocumentVersion,
  type Format,
  type LexiconEntry,
  type PaceDefaults,
  type Project,
  type PublishContext,
  type PublishFile,
  type PublishItem,
  type PublishLanguage,
  type PublishMade,
  type PublishRecipe,
  type StudioDocument,
} from '@katib/core'
import { wholePublishRecipe, type BriefProfile, type DeliverablesProfile, type PackagingProfile } from '@katib/packs'
import { Bidi, quotesApart } from '@katib/ui'
import { HelpLink } from '@/shared/helpLink'
import { withPathSeparators } from '@/shared/PathSeparator'
import { handoffMessage, humanBytes } from '@/shared/download'
import { toastFoot } from '@/shared/phone/toastFoot'
import { Tooltip } from '@/shared/Tooltip'
import { useCompactShell } from '@/shared/useCompactShell'
import { OpenToAll } from '@/shared/projectLimit'
import { factsLine } from '@/shared/FactsDot'
import type { OpenLine } from '../catchUp/StillOpen'
import { useType } from '../typeParts'
import { ForWhom, Kept, WhatChanged } from './Handing'
import { ArchiveName, OutgoingSelect } from './outgoing'
import type { PhonePublishSeam } from './PhonePublish'
import type { PageToSend } from './SendPageWindow'
import { useFolder } from './useFolder'
import './publish.css'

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
  project: (Pick<Project, 'id' | 'title' | 'metadata'> & Partial<Pick<Project, 'documentIds' | 'handOvers' | 'wentOut' | 'sharedId'>>) | null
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
  /** Every page of the project with words that wait for Save (`StudioValue.unsaved`). */
  unsaved?: ReadonlySet<string>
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
  // A page of the type's own is chosen and sent in the window File ▸ Send a page… opens.
  const type = useType()
  const acts = type?.parts.sends ? type.acts : null
  const show = useCallback(() => {
    if (!ready) return
    if (acts) return acts.showOver('send:own')
    setLoaded(true)
    setOpen(true)
  }, [ready, acts])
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

/** Hand off from what the start knows of the type's recipe. */
export const HandOff = ({ recipe, ...props }: Omit<PublishViewProps, 'recipe'> & { recipe: Pick<PublishRecipe, 'id'> }) => <PublishView {...props} recipe={wholePublishRecipe(recipe.id)!} />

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
  const { document: doc, projectDocuments, dirty, unsaved } = props
  const folder = useFolder(props)
  const { recipe, deliveryRecipe, language, languageCode, languageOptions, availability, selection, context, chosenDocuments, preflight, outcome, making, blocked, blockedWhy } = folder
  // The package's words are the folder's language, and this view's are the studio's (ADR 0101): what is drawn
  // here reads `recipe`, and `deliveryRecipe` only for the names as they will be on disk.
  const type = useType()
  const sendPage = useSendPage(recipe, context, availability)
  const rtl = language.dir === 'rtl'
  /** The files as they will be called; of many, how many. In one folder a page's own is called what the page is. */
  const namesOnDisk = (files: readonly PublishFile[], item: PublishItem) => {
    if (files.length > 6) return [`${files.length} files`]
    if (recipe.oneFolder && !isJobScoped(item)) return []
    const named = (file: PublishFile) => (recipe.oneFolder || item.folder === '' ? file.filename : publishEntryFilename(folder.slug, localizedLeaf(file.filename, file.arabicName, rtl)))
    return files.map(named).filter(Boolean)
  }
  // A page left open keeps its words that wait for Save, and the folder takes them as they stand.
  const othersUnsaved = projectDocuments.some(({ id }) => id !== doc.id && unsaved?.has(id))

  const beforeYouHandOff = (stillOpen: readonly OpenLine[]) =>
    preflight.findings.length + stillOpen.length === 0 ? (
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
          {preflight.findings.filter(({ kind }) => kind === 'refusal').map((finding) => (
            <li className="pb-finding" key={finding.id} data-kind={finding.kind}>
              <span className="w-value pb-finding__text">{quotesApart(finding.message)}</span>
            </li>
          ))}
          {stillOpen.map(({ text, go }, index) => (
            <li className="pb-finding" key={index}>
              {go ? (
                <button type="button" className="ed-link w-value pb-finding__text" onClick={go}>
                  {factsLine(text)}
                </button>
              ) : (
                <span className="w-value pb-finding__text">{factsLine(text)}</span>
              )}
            </li>
          ))}
          {preflight.findings.filter(({ kind }) => kind !== 'refusal').map((finding) => (
            <li className="pb-finding" key={finding.id} data-kind={finding.kind}>
              <span className="w-value pb-finding__text">{quotesApart(finding.message)}</span>
            </li>
          ))}
        </ul>
      </>
    )

  return (
    <div className="pb-view">
      <header className="pb-head">
        <h1 className="w-page-title pb-head__title">Hand off</h1>
        <p className="w-meta pb-head__meta">
          <Bidi>{folder.projectTitle}</Bidi>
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
              onChange={(event) => folder.setLanguageCode(event.target.value)}
            >
              {languageOptions.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {props.project ? <ForWhom folder={folder} shared={props.project.sharedId !== undefined} /> : null}
        {folder.settings.map((setting) => (
          <OutgoingSelect key={setting.field} setting={setting} limit={props.editLimit ?? null} />
        ))}
        {/* The file-naming paragraph that used to sit here (what a filename looks like,
            and why it is plain ASCII) moved to the "handoff" Help page: no surveyed tool
            prints a standing explanation permanently under its title
            (research/view-headers-and-standing-explainers.md, 2026-08-21) — this header
            already named the project once, with no generated "For {project}" sentence,
            which is why it needed no change there. The fact is asserted against the
            "handoff" Help page in helpContent.test.ts. */}
        {/* WHAT THE FOLDER IS MADE FROM, said while a page of it has words that wait for Save
            (ADR 0217): the folder takes the open page, and each page left open, as it stands.
            Words an earlier session left are said per document in the report below. */}
        {othersUnsaved ? (
          <p className="w-note pb-head__note">
            Some documents have edits you have not saved. The folder takes them as they are on
            screen, so those edits are in it.
          </p>
        ) : dirty ? (
          <p className="w-note pb-head__note">
            This document has edits you have not saved. The folder takes it as it is on
            screen, so those edits are in it.
          </p>
        ) : null}
      </header>

      <WhatChanged folder={folder} />

      {/* Facts, in plain sentences, and never a score: no count out of ten, no
          percentage, no traffic light and no "ready to hand off" badge (ADR 0004;
          ADR 0024 refused the same shape for titles). The head says either that nothing
          would stop it or how many things would, in words. */}
      <section className="pb-preflight" aria-labelledby="pb-preflight-title">
        <h2 className="w-view-title pb-preflight__title" id="pb-preflight-title">
          Before you hand off
        </h2>
        {type ? (
          <Suspense fallback={beforeYouHandOff([])}>
            <StillOpen pages={chosenDocuments.length > 0 ? chosenDocuments : [doc]} draw={beforeYouHandOff} />
          </Suspense>
        ) : (
          beforeYouHandOff([])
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
          {recipe.oneFolder ? null : (
            <p className="w-note pb-folder__label">
              The whole job, or one document out of it. Each one gets its own folder inside.
            </p>
          )}
          <ul className="pb-items">
            {projectDocuments.map((entry) => {
              const target = folder.resolveDocument(entry.id)
              const id = `pb-doc-${entry.id}`
              const live = entry.id === doc.id
              return (
                <li className="pb-item" key={entry.id}>
                  <input
                    id={id}
                    className="pb-item__check"
                    type="checkbox"
                    checked={target !== null && !folder.leftOut.has(entry.id)}
                    disabled={target === null}
                    aria-describedby={`${id}-note`}
                    onChange={() => folder.toggleDocument(entry.id)}
                  />
                  <div className="pb-item__body">
                    <label className="w-value pb-item__label" htmlFor={id}>
                      <Bidi>{entry.title || 'Untitled'}</Bidi>
                      {live ? <span className="w-meta pb-item__tag">open</span> : null}
                    </label>
                    <p className="w-note pb-item__note" id={`${id}-note`}>
                      {target === null
                        ? 'Still reading this one.'
                        : folder.about(target)}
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
        {recipe.oneFolder ? null : <p className="w-note pb-folder__label">
          {projectDocuments.length > 1
            ? 'The same choice applies to every document you hand off.'
            : `From the document ${doc.title || 'Untitled'}.`}
        </p>}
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
                  onClick={() => folder.applyPreset(preset.itemIds)}
                >
                  {preset.label}
                </button>
              </Tooltip>
            ))}
          </div>
        ) : null}
        {recipe.folders.map((place) => {
          const items = recipe.items.filter((item) => item.folder === place.name)
          if (items.length === 0) return null
          return (
            <div className="pb-folder" key={place.name}>
              {place.name === '' ? null : <h3 className="w-row-title pb-folder__name">
                <code>{localizedFolderSegment(place.name, deliveryRecipe.folders.find(({ name }) => name === place.name)?.arabicName, rtl)}/</code>
              </h3>}
              {place.label ? <p className="w-note pb-folder__label">{place.label}</p> : null}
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
                        onChange={() => folder.toggle(item.id)}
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
                          {namesOnDisk((deliveryRecipe.items.find((each) => each.id === item.id) ?? item).files, item).map((name, at) => (
                            <Fragment key={name}>
                              {at ? ' · ' : null}
                              <Bidi>{name}</Bidi>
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
      <section ref={toastFoot} className="pb-run" aria-label="Make the folder">
        <div className="pb-run__bar">
          <p className="w-value pb-run__facts">
            {chosenDocuments.length}{' '}
            {chosenDocuments.length === 1 ? 'document' : 'documents'} · {folder.fileCount}{' '}
            {folder.fileCount === 1 ? 'file' : 'files'} · about {humanBytes(folder.bytes)} · <ArchiveName name={folder.archiveName} />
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
              onClick={folder.make}
            >
              {making ? 'Making it…' : 'Make the folder'}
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
              <Kept folder={folder} />
            </>
          ) : null}
          {outcome.kind === 'refused' ? (
            <>
              <p className="w-value pb-outcome__line pb-outcome__line--refused">
                Nothing was written. The folder is made in one piece or not at all:
              </p>
              <ul className="w-meta pb-outcome__paths">
                {outcome.reasons.map((reason) => (
                  <li key={reason}>{quotesApart(reason)}</li>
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

/** What nobody has settled on the pages chosen, on the desk and on a phone. */
export const StillOpen = lazy(() => import('../catchUp/StillOpen').then((m) => ({ default: m.StillOpen })))
