/**
 * THE FOLDER HAND OFF MAKES, whatever draws it: the desk's view and the phone's screen choose the same things
 * over the same reading of the pages, and make the same folder of them to the byte (ADR 0027, ADR 0046).
 *
 * WHOM IT IS FOR (ADR 0259 point 9). A person who was handed something before has their last ticks, pages and
 * language back, and what changed since; once the folder is made, the words that went are kept on the project,
 * so that the next one can say it. A person who may not change the project makes the same folder and is shown
 * the same changes, and nothing is kept of it.
 */
import { sameName } from '@/shared/words'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  assembleProductionPacket,
  buildPublishRegistry,
  documentIsPredominantlyArabic,
  documentPlayableRuntimeMinutes,
  handedTitle,
  isJobScoped,
  isolateAuto,
  isSpokenSurface,
  lastVersionPanel,
  madeFor,
  placesOf,
  publishArchiveFilename,
  publishBytes,
  publishFiles,
  publishItemHasContent,
  publishItemsForArchive,
  publishPreflight,
  type HandOver,
  type LengthCap,
  type Project,
  type PublishContext,
  type PublishFile,
  type PublishFinding,
  type PublishItem,
  type PublishMade,
  type PublishPart,
  type StudioDocument,
} from '@katib/core'
import { goneOut } from '@katib/core/goneOut'
import { briefFieldsIn, formatFor, isPublishLanguageCatalogued, publishChromeFor, type PackagingProfile } from '@katib/packs'
import { downloadBytes, humanBytes, type Handoff } from '@/shared/download'
import { sha256 } from '@/shared/sha256'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { exportLabelsFor } from '../deliverables/exportLabels'
import type * as JobFiles from './jobFiles'
import { changedSince, wentAs } from '../went/wentAs'
import { useKeptChoice } from './keptChoices'
import { useAvailability, useFolderAskedFor, useHanded, useOutgoing, writeFolder } from './outgoing'
import type { PublishViewProps } from './PublishView'

type Outcome =
  | { kind: 'idle' }
  | { kind: 'working' }
  /** Asked for before everything in it was read: made as soon as it is. */
  | { kind: 'waiting' }
  /** `kept` is the hand-over the project keeps of it. */
  | { kind: 'done'; handoff: Handoff; paths: readonly string[]; kept: { id: string; who: string } | null }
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
function packagingCapsByArtifact(profile: PackagingProfile | null): Readonly<Record<string, LengthCap>> | undefined {
  if (!profile) return undefined
  return {
    'publish.packaging.titles': profile.title,
    'publish.packaging.description': profile.description,
    'publish.packaging.tags': profile.tags,
  }
}

/** The last hand-over to anybody, and to a person. Read here and not from `handOver.ts`, which comes with the
 *  rest of the folder's making. */
const lastOf = (project: Pick<Project, 'handOvers'> | null, who?: string): HandOver | undefined => {
  const all = (project?.handOvers ?? []).filter((one) => who === undefined || sameName(one.for, who))
  return all.length > 0 ? all.reduce((last, one) => (one.at > last.at ? one : last)) : undefined
}
const sameDay = (a: string, b: string) => new Date(a).toDateString() === new Date(b).toDateString()

export function useFolder(props: PublishViewProps) {
  const { document: doc, format, project, projectDocuments, formatOf, recipe: ofType, deliverablesProfile, briefProfile, brief, takes, ownWords, chapterClock, pace, packagingProfile, versions, dirty, projectLanguage } = props
  const clock = props.now
  const now = useCallback(() => (clock ?? (() => new Date().toISOString()))(), [clock])
  // A folder of one document is named for it (ADR 0238), and the job's for the job.
  const projectTitle = handedTitle(ofType, project?.title ?? doc.title, doc.title)
  const { takes: takesStore, versions: versionsStore, live } = useStudioStorage()
  // What Hand off was last told for this job, still there after a trip back to a page.
  const keptAs = project?.id ?? doc.id
  const [outcome, setOutcome] = useState<Outcome>({ kind: 'idle' })

  /* ---- whom it is for ----------------------------------------------------------------------- */
  const [who, nameWho] = useKeptChoice<string>(`${keptAs}:for`, () => lastOf(project)?.for ?? '')
  // Its ticks, pages and language, for somebody it was made for by name.
  const before = who === '' ? undefined : lastOf(project, who)
  /** The hand-over it is compared with: their last, or one before it; none for `null`. */
  const [since, setSince] = useState<string | null | undefined>(undefined)

  /* ---- the delivery language (ADR 0101, 0102) ------------------------------------------------ */
  // Only the languages this build has the folder's words in, never one that would come out in English.
  const languageOptions = useMemo(() => (deliverablesProfile?.languages ?? []).filter((option) => isPublishLanguageCatalogued(option.code)), [deliverablesProfile])
  // It starts on the project's own (ADR 0243 §1), or else on the writing's.
  const [languageCode, setLanguageCode] = useKeptChoice<string>(`${keptAs}:language`, () => {
    if (before && isPublishLanguageCatalogued(before.language)) return before.language
    if (projectLanguage && isPublishLanguageCatalogued(projectLanguage)) return projectLanguage
    return documentIsPredominantlyArabic(doc) ? 'ar' : 'en'
  })
  const { language, written, asTyped, sayUntil, shownTitle, settings, aboutPage } = useOutgoing(props, languageCode)
  const chrome = useMemo(() => publishChromeFor(languageCode), [languageCode])

  /* ---- the files made of every page, fetched with Hand off (ADR 0129) ------------------------- */
  const [jobs, setJobs] = useState<typeof JobFiles | null>()
  useEffect(() => {
    void import('./jobFiles').then(setJobs, () => setJobs(null))
  }, [])

  const { resolveDocument, prepSheet, made: typesOwn, recipe: said, deliveryRecipe: delivered, ready: handedReady } = useHanded(props, languageCode, language)
  const ready = handedReady && jobs !== undefined
  const withoutJob = useCallback(
    (target: StudioDocument): PublishContext => ({
      // With the per-section note, in the folder's language (ADR 0195). A recipe that declares none sends none.
      ...written(target, delivered.sectionNote),
      prepSheet,
      labels: exportLabelsFor(deliverablesProfile, language),
      chapterClock,
      briefFields: briefFieldsIn(briefProfile, languageCode),
      brief,
      // Each document's own Takes: the open one's live, any other's as they were filed.
      takes: target.id === doc.id ? takes : takesStore.readTakes(target.id),
      // The JOB's own names, for every document in it, never the studio-wide list (ADR 0186).
      ownWords,
      format: formatOf(target.formatId),
      pace,
      language,
      chrome,
    }),
    [written, deliverablesProfile, briefProfile, brief, ownWords, chapterClock, formatOf, pace, language, languageCode, chrome, delivered, prepSheet, doc.id, takes, takesStore],
  )

  /* ---- which documents: the whole job, or some of it (ADR 0037 §3) ---------------------------- */
  const [leftOut, setLeftOut] = useKeptChoice<ReadonlySet<string>>(`${keptAs}:documents`, () => new Set(before?.only ? projectDocuments.flatMap(({ id }) => (before.only!.includes(id) ? [] : [id])) : []))
  const chosenDocuments = useMemo(
    () => projectDocuments.filter(({ id }) => !leftOut.has(id)).flatMap(({ id }) => resolveDocument(id) ?? []),
    [projectDocuments, leftOut, resolveDocument],
  )
  const toggleDocument = useCallback(
    (id: string) => {
      setLeftOut((current) => {
        const next = new Set(current)
        if (!next.delete(id)) next.add(id)
        return next
      })
      setOutcome({ kind: 'idle' })
    },
    [setLeftOut],
  )

  /* ---- what goes in: one value, and the default is the recipe's own (ADR 0218) ----------------- */
  // `answers` holds only what a hand moved; the rest is the recipe's `out` items that have something in them.
  const [answers, setAnswers] = useKeptChoice<ReadonlyMap<string, boolean>>(`${keptAs}:items`, () => new Map(before ? ofType.items.map(({ id }) => [id, before.items.includes(id)] as const) : []))

  const sharedProject = useMemo(() => project && { ...project, documentIds: project.documentIds ?? projectDocuments.map(({ id }) => id) }, [project, projectDocuments])
  /** The version each document goes out at (ADR 0198), for a recipe that says it. */
  const versionOf = useCallback(
    ({ id }: StudioDocument) => {
      if (ofType.versionPanel !== true) return undefined
      return id === doc.id ? lastVersionPanel(versions, dirty) : lastVersionPanel(versionsStore.listVersions(id), false)
    },
    [ofType, doc.id, versions, dirty, versionsStore],
  )
  const going = useMemo(() => (chosenDocuments.length > 0 ? chosenDocuments : [doc]), [chosenDocuments, doc])
  const contexts = useMemo(() => going.map(withoutJob), [going, withoutJob])
  /** Those that went to their readers, and say something else now. */
  const changedOut = useMemo(
    () =>
      new Set(
        going.flatMap((page) => {
          if (!goneOut(page, formatFor(page.formatId))) return []
          const went = wentAs(page, page.id === doc.id ? versions : versionsStore.listVersions(page.id))
          return went && changedSince(page, went) ? [page.id] : []
        }),
      ),
    [going, doc.id, versions, versionsStore],
  )
  const { ofPages, deliveredWithPages } = useMemo(
    () => ({ ofPages: jobs ? jobs.withPages(said, false) : said, deliveredWithPages: jobs ? jobs.withPages(delivered, languageCode.startsWith('ar')) : delivered }),
    [jobs, said, delivered, languageCode],
  )
  const jobOf = useCallback(
    (selection: ReadonlySet<string>, at: string) =>
      jobs?.jobFiles({
        project: sharedProject,
        title: shownTitle ? shownTitle(projectTitle, doc) : projectTitle,
        who,
        at,
        recipe: deliveredWithPages,
        contexts,
        typed: going.map(asTyped),
        changedSince: changedOut,
        made: typesOwn,
        projects: (projectLanguage ?? (documentIsPredominantlyArabic(doc) ? 'ar' : 'en')).startsWith('ar') ? 'ar' : 'en',
        selection,
        versionOf,
      }),
    [jobs, sharedProject, shownTitle, projectTitle, doc, who, deliveredWithPages, contexts, going, asTyped, changedOut, typesOwn, projectLanguage, versionOf],
  )
  /** The files as they would be: which of them there are, how large, and what a tick adds. */
  const drafted = useMemo(() => jobOf(new Set(ofPages.items.flatMap(({ id }) => ((answers.get(id) ?? true) ? [id] : []))), now()), [jobOf, ofPages, answers, now])
  const made = drafted?.made ?? typesOwn
  const { recipe, deliveryRecipe } = useMemo(
    () => (jobs && drafted ? { recipe: jobs.withPictures(ofPages, drafted.pictures), deliveryRecipe: jobs.withPictures(deliveredWithPages, drafted.pictures) } : { recipe: ofPages, deliveryRecipe: deliveredWithPages }),
    [jobs, drafted, ofPages, deliveredWithPages],
  )
  const contextWith = useCallback((target: StudioDocument, own: PublishMade | undefined): PublishContext => ({ ...withoutJob(target), made: madeFor(own, target.id) }), [withoutJob])
  const contextFor = useCallback((target: StudioDocument) => contextWith(target, made), [contextWith, made])
  const context = useMemo(() => contextFor(doc), [contextFor, doc])
  const availability = useAvailability(recipe, context, contextFor, chosenDocuments)
  const selection = useMemo<ReadonlySet<string>>(
    () => new Set(recipe.items.flatMap(({ id, nature }) => (availability.get(id) === true && (answers.get(id) ?? nature === 'out') ? [id] : []))),
    [recipe, availability, answers],
  )
  const toggle = useCallback(
    (id: string) => {
      const wanted = !selection.has(id)
      setAnswers((current) => new Map(current).set(id, wanted))
      setOutcome({ kind: 'idle' })
    },
    [selection, setAnswers],
  )
  /** A named set of answers for one kind of recipient (ADR 0103): it ticks, and locks nothing. What is the
   *  writer's own it ticks only while there is some: pages ticked later do not bring their remarks along. */
  const applyPreset = useCallback(
    (itemIds: readonly string[]) => {
      setAnswers(new Map(recipe.items.map(({ id, nature }) => [id, itemIds.includes(id) && (nature === 'out' || availability.get(id) === true)] as const)))
      setOutcome({ kind: 'idle' })
    },
    [recipe, availability, setAnswers],
  )
  const setWho = useCallback(
    (name: string) => {
      const next = name.trim()
      if (next === who) return
      nameWho(next)
      setSince(undefined)
      setOutcome({ kind: 'idle' })
      const last = next === '' ? undefined : lastOf(project, next)
      if (!last) return
      setAnswers(new Map(recipe.items.map(({ id }) => [id, last.items.includes(id)] as const)))
      setLeftOut(new Set(last.only ? projectDocuments.flatMap(({ id }) => (last.only!.includes(id) ? [] : [id])) : []))
      if (isPublishLanguageCatalogued(last.language)) setLanguageCode(last.language)
    },
    [who, nameWho, project, projectDocuments, recipe, setAnswers, setLeftOut, setLanguageCode],
  )

  /* ---- what changed since they were last given anything --------------------------------------- */
  /** The pages whose words are in what is ticked, as they would be kept. */
  const statesIn = useCallback(
    (job: NonNullable<typeof drafted>, ticked: ReadonlySet<string>) => {
      const going = new Set(
        recipe.items.flatMap((item) => {
          if (!ticked.has(item.id) || item.nature !== 'out') return []
          if (item.id === 'pages') return job.sources
          return job.pagesOf(item.id) ?? (isJobScoped(item) ? [] : job.sources.filter(({ typed }) => publishItemHasContent(item, contextFor(typed))))
        }),
      )
      return job.sources.filter((source) => going.has(source)).map(job.state)
    },
    [recipe, contextFor],
  )
  const earlier = useMemo(() => jobs?.handOversFor(project, who) ?? [], [jobs, project, who])
  const changesOf = useCallback((job: NonNullable<typeof drafted>, ticked: ReadonlySet<string>) => (jobs && since !== null ? jobs.changesFor(sharedProject, who, since, statesIn(job, ticked)) : null), [jobs, sharedProject, who, since, statesIn])
  const changes = useMemo(() => (drafted && earlier.length > 0 && chosenDocuments.length > 0 ? changesOf(drafted, selection) : null), [drafted, earlier, chosenDocuments, changesOf, selection])

  /* ---- the report before it (ADR 0036 §5) ------------------------------------------------------ */
  // In one folder what is the whole job's is made once, with its first page.
  const { ownRecipe, ownDelivery } = useMemo(() => {
    const own = (of: typeof recipe) => (of.oneFolder ? { ...of, items: of.items.filter((item) => !isJobScoped(item)) } : of)
    return { ownRecipe: own(recipe), ownDelivery: own(deliveryRecipe) }
  }, [recipe, deliveryRecipe])
  const preflight = useMemo(() => {
    const targets = chosenDocuments.length > 0 ? chosenDocuments : [doc]
    const many = targets.length > 1
    const jobItemIds = recipe.items.filter(isJobScoped).map(({ id }) => id)
    let wouldRefuse = false
    const findings: PublishFinding[] = []
    for (const [index, target] of targets.entries()) {
      const report = publishPreflight({
        recipe: index === 0 ? recipe : ownRecipe,
        context: contextFor(target),
        selection,
        document: target,
        format: formatOf(target.formatId) ?? format,
        // A saved document whose crash backup is newer than its save goes in WITHOUT those edits (ADR 0217).
        editsNotSaved: target.id !== doc.id && projectDocuments.some((entry) => entry.id === target.id && entry.editsNotSaved),
      })
      // In one folder a page with no file of its own has its words in the job's: it lacks nothing.
      const said = recipe.oneFolder && index > 0 ? report.findings.filter(({ id }) => id !== 'nothing-selected' && !id.startsWith('refusal:registry.invalid-definition')) : report.findings
      wouldRefuse = wouldRefuse || (said === report.findings ? report.wouldRefuse : said.some(({ kind }) => kind === 'refusal'))
      for (const finding of said) {
        // What is said of the job's own items, and of its Brief, is said once, and of no document.
        if (finding.id.startsWith('missing:brief:') || jobItemIds.some((id) => finding.id === `held-back:${id}` || finding.id === `empty:${id}`)) {
          if (!findings.some((known) => known.id === finding.id)) findings.push(finding)
          continue
        }
        findings.push(many ? { ...finding, id: `${target.id}:${finding.id}`, message: `${isolateAuto(target.title || 'Untitled')} — ${finding.message}` } : finding)
      }
    }
    return { wouldRefuse, findings }
  }, [recipe, ownRecipe, contextFor, selection, chosenDocuments, projectDocuments, doc, format, formatOf])

  /* ---- how much it is, and what it is called --------------------------------------------------- */
  /** What a document puts in the folder of its own: nothing where every item is the whole job's. */
  const about = (target: StudioDocument) => aboutPage(target, recipe.oneFolder ? null : humanBytes(publishBytes(publishFiles({ recipe: deliveryRecipe, context: contextFor(target), selection }))))
  const { fileCount, bytes, parts } = useMemo(() => {
    const parts = chosenDocuments.map((target, index) => ({ documentTitle: target.title, files: publishFiles({ recipe: index === 0 ? deliveryRecipe : ownDelivery, context: contextFor(target), selection }) }))
    const files = parts.flatMap(({ files }, index) => files.filter(({ item }) => index === 0 || !isJobScoped(item)))
    const pictures = selection.has('pictures') ? (drafted?.pictures ?? []).reduce((sum, { kept }) => sum + kept.size, 0) : 0
    // With the page that opens it.
    return { fileCount: files.length && files.length + 1, bytes: publishBytes(files) + pictures, parts }
  }, [chosenDocuments, contextFor, deliveryRecipe, ownDelivery, selection, drafted])
  const previewAt = now()
  /** It went out on this day already, so its name has the hour. */
  const again = (project?.handOvers ?? []).some(({ at }) => sameDay(at, previewAt))
  const mine = Math.max(0, chosenDocuments.indexOf(doc))
  /** The file as it will be called in the folder: where several documents go, the open one's. */
  const { at } = placesOf({ recipe: deliveryRecipe, parts: parts.length ? parts : [{ documentTitle: doc.title, files: [] }], projectTitle, generatedAt: previewAt, again }, language.dir === 'rtl')
  const nameOnDisk = (item: PublishItem, file: PublishFile) => at(mine, { item, file }).entryName
  /** Of an item that goes, the files with something in them: an empty one is not made. */
  const filled = new Set(parts.flatMap(({ files }) => files.map(({ file }) => file.artifactId)))
  const filesOf = ({ id, files }: PublishItem) => (selection.has(id) ? files.filter(({ artifactId }) => filled.has(artifactId)) : files)
  const making = outcome.kind === 'working' || outcome.kind === 'waiting'
  const blocked = fileCount === 0 || making
  const blockedWhy = making ? 'The folder is being written.' : chosenDocuments.length === 0 ? 'Tick at least one document first.' : fileCount === 0 ? 'Tick at least one thing to put in the folder first.' : undefined

  const { onChangeProject, editLimit = null } = props
  const keeps = project !== null && onChangeProject !== undefined && editLimit === null
  const run = useCallback(async () => {
    setOutcome({ kind: 'working' })
    try {
      const generatedAt = now()
      const job = jobOf(selection, generatedAt)
      if (!jobs || !job) throw new Error('What makes the folder did not arrive.')
      const files: Record<string, string | Uint8Array> = { ...job.made.files }
      if (selection.has('pictures'))
        for (const { file, of, kept } of job.pictures) {
          const read = await job.made.read?.(of, kept)
          if (!read) return setOutcome({ kind: 'refused', reasons: [`${isolateAuto(of.title || 'Untitled')} — a picture of it is not on this device.`] })
          files[file.artifactId] = read
        }
      const now_ = { ...job.made, files }
      const parts: PublishPart[] = []
      for (const target of chosenDocuments) {
        const options = { recipe: parts.length === 0 ? deliveryRecipe : ownDelivery, context: contextWith(target, now_), selection }
        const items = publishItemsForArchive(options)
        // In one folder a page with no file of its own has its words in the job's.
        if (recipe.oneFolder && items.length === 0) continue
        const targetFormat = formatOf(target.formatId) ?? format
        const assembly = await assembleProductionPacket({ document: target, format: targetFormat, definitionId: deliveryRecipe.id, registry: buildPublishRegistry(options), generatedAt, sha256, pace })
        // The engine refuses a packet whole; the folder does too, and says which document stopped it.
        if (!assembly.ok || !assembly.packet)
          return setOutcome({ kind: 'refused', reasons: assembly.issues.filter(({ severity }) => severity === 'error').map((issue) => `${isolateAuto(target.title || 'Untitled')} — ${issue.message}`) })
        parts.push({
          documentTitle: target.title,
          packet: assembly.packet,
          items,
          // The index's runtime line (C-083, ADR 0105), only for what is said out loud.
          runtimeSeconds: isSpokenSurface(targetFormat) ? Math.round(documentPlayableRuntimeMinutes(target, chapterClock.speakingWpm, targetFormat) * 60) : undefined,
        })
      }
      const archive = await writeFolder({
        recipe: deliveryRecipe,
        parts,
        projectTitle,
        shownTitle: shownTitle && ((title) => shownTitle(title, doc)),
        generatedAt,
        sha256,
        language,
        chrome,
        caps: packagingCapsByArtifact(packagingProfile),
        handing: jobs.handingOf(job, who, changesOf(job, selection), { language }, sayUntil),
        available: new Set(recipe.items.flatMap(({ id }) => (availability.get(id) === true ? [id] : []))),
        again,
      })
      const handoff = downloadBytes(archive)
      const states = statesIn(job, selection)
      const id = crypto.randomUUID()
      const kept = keeps && states.length > 0
      if (kept) {
        const all = projectDocuments.every((entry) => chosenDocuments.some((target) => target.id === entry.id))
        onChangeProject((held) => jobs.keptHandOver(held, { id, at: generatedAt, for: who, items: [...selection], language: languageCode, ...(!all && { only: chosenDocuments.map((target) => target.id) }) }, states, job.names))
        // Whoever hands the same pages over next, on another device, is told of it.
        void live.sendNow()
        // What was just said stays on screen; the next time Hand off opens, it is compared with this one.
        setSince((current) => (current === undefined ? (earlier[0]?.id ?? null) : current))
      }
      setOutcome({ kind: 'done', handoff, paths: archive.paths, kept: kept ? { id, who } : null })
    } catch {
      // The raw exception (a browser engine's own sentence) never reaches the writer: the studio's own fact and
      // a next step, the same pattern `FailureRow` ships elsewhere (C-083.12).
      setOutcome({ kind: 'refused', reasons: ['Sorry, something unexpected stopped it. Try again.'] })
    }
  }, [now, jobOf, jobs, selection, chosenDocuments, deliveryRecipe, ownDelivery, contextWith, recipe, formatOf, format, pace, chapterClock.speakingWpm, projectTitle, shownTitle, doc, language, chrome, packagingProfile, who, changesOf, availability, again, statesIn, keeps, projectDocuments, onChangeProject, languageCode, earlier, sayUntil, live])
  useFolderAskedFor(outcome.kind === 'waiting' && ready, run)

  /** It was made and not sent: they do not have these words. */
  const undo = useCallback(() => {
    if (outcome.kind !== 'done' || !outcome.kept || !jobs) return
    const { id } = outcome.kept
    onChangeProject!((held) => jobs.withoutHandOver(held, id))
    setSince(undefined)
    setOutcome({ ...outcome, kept: null })
  }, [outcome, jobs, onChangeProject])

  return {
    projectTitle, language, languageCode, setLanguageCode, languageOptions, settings,
    who, setWho, names: useMemo(() => (jobs ? jobs.handedTo(project) : []), [jobs, project]), earlier, since: since ?? earlier[0]?.id, setSince, changes,
    recipe, deliveryRecipe, resolveDocument, leftOut, toggleDocument, chosenDocuments, context, availability, selection, toggle, applyPreset,
    preflight, about, fileCount, bytes, nameOnDisk, filesOf, archiveName: publishArchiveFilename(projectTitle, previewAt, again),
    outcome, making, blocked, blockedWhy, undo,
    make: () => {
      if (!blocked) void (ready ? run() : setOutcome({ kind: 'waiting' }))
    },
  }
}
export type Folder = ReturnType<typeof useFolder>
