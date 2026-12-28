/**
 * HAND OFF ON A PHONE (ADR 0247 P3D; the phone design's §7.12, mocks 58, 58b): the delivery
 * language and "Package for" as two choice rows, which documents (a job of several only),
 * only the finding that would stop the folder, one card per folder, and the run bar pinned
 * at the foot with the folder's own facts. It runs the same packet engine the desk's
 * `PublishView` does — `publishPreflight`, `assembleProductionPacket`, `publishArchive` — so
 * a folder made on a phone is byte-for-byte the folder the desk would have written (ADR 0046):
 * nothing about assembling a packet is redrawn here, only the screen around it. The hooks
 * below are `DeskPublishView`'s own — the same scope-loading effect, the same language-
 * translated recipe, the same multi-document preflight and byte estimate — copied rather
 * than reimplemented, because a phone folder and a desk folder must never quietly disagree
 * about what a job of several documents contains.
 *
 * "Never in the folder" and each item's own file names are the desk's; the phone spec
 * (§7.12) leaves both to Help and keeps every row to its label and its state.
 *
 * Built on the deliverables' own local foundation (`InstrumentScreen`, `menuAct`), the same
 * idiom `PhonePackaging.tsx` set for a project-level instrument (ADR 0247 P3C).
 */
import { useCallback, useMemo, useState } from 'react'
import {
  assembleProductionPacket,
  buildPublishRegistry,
  documentIsPredominantlyArabic,
  documentPlayableRuntimeMinutes,
  handedTitle,
  isJobScoped,
  isSpokenSurface,
  publishBytes,
  publishFiles,
  madeFor,
  publishItemWhyNot,
  publishItemsForArchive,
  publishPreflight,
  lastVersionPanel,
  type Outgoing,
  type PublishContext,
  type PublishFinding,
  type PublishPart,
  type StudioDocument,
} from '@katib/core'
import { briefFieldsIn, isPublishLanguageCatalogued, publishChromeFor } from '@katib/packs'
import { downloadBytes, handoffMessage, humanBytes, type Handoff } from '@/shared/download'
import { sha256 } from '@/shared/sha256'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { ChoiceRow, OptionList } from '@/shared/phone/controls'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { backTo } from '@/shared/phone/phoneWords'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { ProjectLimit } from '@/shared/projectLimit'
import { factsLine } from '@/shared/FactsDot'
import { useType } from '../typeParts'
import { InstrumentScreen } from '../deliverables/phoneInstrument'
import { exportLabelsFor } from '../deliverables/exportLabels'
import { useKeptChoice } from './keptChoices'
import { ArchiveName, useAvailability, useFolderAskedFor, useHanded, useOutgoing, writeFolder } from './outgoing'
import { packagingCapsByArtifact, useSendPage, type PublishViewProps } from './PublishView'
import './phonePublish.css'

export interface PhonePublishSeam {
  /** Back from Hand off: the project's own screen. */
  back: TopBarBack
}

export interface PhonePublishProps extends PublishViewProps {
  phone: PhonePublishSeam
}

type Screen = { kind: 'overview' } | { kind: 'language' } | { kind: 'package-for' } | { kind: keyof Outgoing }

type Outcome =
  | { kind: 'idle' }
  | { kind: 'working' }
  /** Asked for before everything in it was read: made as soon as it is. */
  | { kind: 'waiting' }
  | { kind: 'done'; handoff: Handoff; paths: readonly string[] }
  | { kind: 'refused'; reasons: readonly string[] }

export function PhonePublish(props: PhonePublishProps) {
  const {
    document: doc,
    format,
    project,
    projectDocuments,
    formatOf,
    recipe: ofType,
    deliverablesProfile,
    briefProfile,
    brief,
    takes,
    ownWords,
    chapterClock,
    pace,
    packagingProfile,
    projectLanguage,
    versions,
    dirty,
    now: nowFn,
    phone,
  } = props
  const projectTitle = handedTitle(ofType, project?.title ?? doc.title, doc.title)
  const { takes: takesStore, versions: versionsStore } = useStudioStorage()
  const keptAs = project?.id ?? doc.id

  const [screen, setScreen] = useState<Screen>({ kind: 'overview' })
  const [outcome, setOutcome] = useState<Outcome>({ kind: 'idle' })
  const [languageCode, setLanguageCode] = useKeptChoice<string>(`${keptAs}:language`, () => {
    if (projectLanguage && isPublishLanguageCatalogued(projectLanguage)) return projectLanguage
    return documentIsPredominantlyArabic(doc) ? 'ar' : 'en'
  })

  const languageOptions = useMemo(
    () => (deliverablesProfile?.languages ?? []).filter((option) => isPublishLanguageCatalogued(option.code)),
    [deliverablesProfile],
  )
  const { language, written, shownTitle, settings } = useOutgoing(props, languageCode)
  const chrome = useMemo(() => publishChromeFor(languageCode), [languageCode])

  // The whole job, or one document out of it — the same scope-loading the desk keeps
  // (`DeskPublishView`'s `loaded`/`resolveDocument`): the OPEN document is never loaded,
  // props hold it live; every other one is fetched once so its own size can be honest.
  const [leftOut, setLeftOut] = useKeptChoice<ReadonlySet<string>>(`${keptAs}:documents`, () => new Set())
  const [answers, setAnswers] = useKeptChoice<ReadonlyMap<string, boolean>>(`${keptAs}:items`, () => new Map())

  const { resolveDocument, prepSheet, made, recipe, deliveryRecipe, ready } = useHanded(props, languageCode, language)
  const contextFor = useCallback(
    (target: StudioDocument): PublishContext => ({
      ...written(target),
      prepSheet,
      made: madeFor(made, target.id),
      labels: exportLabelsFor(deliverablesProfile, language),
      chapterClock,
      briefFields: briefFieldsIn(briefProfile, languageCode),
      brief,
      takes: target.id === doc.id ? takes : takesStore.readTakes(target.id),
      ownWords,
      format: formatOf(target.formatId),
      pace,
      language,
      chrome,
      sectionNote: deliveryRecipe.sectionNote,
    }),
    [written, deliverablesProfile, briefProfile, brief, ownWords, chapterClock, formatOf, pace, language, languageCode, chrome, deliveryRecipe, prepSheet, made, doc.id, takes, takesStore],
  )

  const context = useMemo(() => contextFor(doc), [contextFor, doc])
  const chosenDocuments = useMemo(
    () =>
      projectDocuments
        .filter((entry) => !leftOut.has(entry.id))
        .map((entry) => resolveDocument(entry.id))
        .filter((entry): entry is StudioDocument => entry !== null),
    [projectDocuments, leftOut, resolveDocument],
  )
  const availability = useAvailability(recipe, context, contextFor, chosenDocuments)
  // "Send a page…" (ADR 0235 L-2), a row of the screen's More, as the desk has it beside the
  // folder's button: the same window, which a phone draws as its sheet.
  const sendPage = useSendPage(recipe, context, availability)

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
    [selection, setAnswers],
  )

  const toggleDocument = useCallback((id: string) => {
    setLeftOut((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setOutcome({ kind: 'idle' })
  }, [setLeftOut])

  // The files and the size, as the desk's own Hand off counts them (`PublishView.tsx`).
  const filesFor = useCallback(
    (target: StudioDocument) => publishFiles({ recipe: deliveryRecipe, context: contextFor(target), selection }),
    [contextFor, deliveryRecipe, selection],
  )
  const chosenFiles = useMemo(
    () => chosenDocuments.flatMap((target, index) => filesFor(target).filter(({ item }) => index === 0 || !isJobScoped(item))),
    [chosenDocuments, filesFor],
  )
  const estimatedBytes = useMemo(() => publishBytes(chosenFiles), [chosenFiles])
  const chosenFileCount = chosenFiles.length && chosenFiles.length + 1

  const jobItemIds = useMemo(() => recipe.items.filter(isJobScoped).map((item) => item.id), [recipe])

  // Only what would stop the folder (§7.12): the desk's own fuller "worth knowing"
  // list is the desk's; the phone states just the blocking fact, one document's
  // job-scoped finding said once rather than once per document (ADR 0037 §1).
  // The questions and the suggestions nobody has settled on the pages chosen (ADR 0259 point 7).
  const StillOpen = useType()?.parts.StillOpen
  const preflight = useMemo(() => {
    const targets = chosenDocuments.length > 0 ? chosenDocuments : [doc]
    const many = targets.length > 1
    const findings: PublishFinding[] = []
    for (const target of targets) {
      const report = publishPreflight({
        recipe,
        context: contextFor(target),
        selection,
        document: target,
        format: formatOf(target.formatId) ?? format,
        editsNotSaved: target.id !== doc.id && projectDocuments.some((entry) => entry.id === target.id && entry.editsNotSaved),
      })
      for (const finding of report.findings) {
        if (finding.kind !== 'refusal' && finding.kind !== 'unfinished') continue
        if (jobItemIds.some((id) => finding.id === `held-back:${id}` || finding.id === `empty:${id}`)) {
          if (!findings.some((known) => known.id === finding.id)) findings.push(finding)
          continue
        }
        findings.push(many ? { ...finding, message: `${target.title || 'Untitled'} — ${finding.message}` } : finding)
      }
    }
    return findings
  }, [chosenDocuments, doc, recipe, contextFor, selection, formatOf, format, projectDocuments, jobItemIds])

  const currentPresetId = useMemo(() => {
    const preset = (recipe.turnoverPresets ?? []).find((candidate) => {
      const wants = new Set(candidate.itemIds.filter((id) => availability.get(id) === true))
      if (wants.size !== selection.size) return false
      for (const id of wants) if (!selection.has(id)) return false
      return true
    })
    return preset?.id ?? null
  }, [recipe, availability, selection])

  const applyPreset = useCallback(
    (itemIds: readonly string[]) => {
      setAnswers(new Map(recipe.items.map((item) => [item.id, itemIds.includes(item.id)] as const)))
      setOutcome({ kind: 'idle' })
    },
    [recipe, setAnswers],
  )

  /** The version each document goes out at (ADR 0198), as on the desk. */
  const versionOf = useCallback(
    ({ id }: StudioDocument) => {
      if (recipe.versionPanel !== true) return undefined
      return id === doc.id ? lastVersionPanel(versions, dirty) : lastVersionPanel(versionsStore.listVersions(id), false)
    },
    [recipe, doc.id, versions, dirty, versionsStore],
  )

  const making = outcome.kind === 'working' || outcome.kind === 'waiting'
  const blocked = chosenFileCount === 0 || making
  const blockedWhy =
    making
      ? 'The folder is being written.'
      : chosenDocuments.length === 0
        ? 'Tick at least one document first.'
        : chosenFileCount === 0
          ? 'Tick at least one thing to put in the folder first.'
          : undefined

  const run = useCallback(async () => {
    setOutcome({ kind: 'working' })
    try {
      const generatedAt = (nowFn ?? (() => new Date().toISOString()))()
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
          setOutcome({
            kind: 'refused',
            reasons: assembly.issues.filter((issue) => issue.severity === 'error').map((issue) => `${target.title || 'Untitled'} — ${issue.message}`),
          })
          return
        }
        const targetFormat = formatOf(target.formatId) ?? format
        parts.push({
          documentTitle: target.title,
          packet: assembly.packet,
          items: publishItemsForArchive(options),
          runtimeSeconds: isSpokenSurface(targetFormat) ? Math.round(documentPlayableRuntimeMinutes(target, chapterClock.speakingWpm, targetFormat) * 60) : undefined,
          version: versionOf(target),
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
      })
      const handoff = downloadBytes(archive)
      setOutcome({ kind: 'done', handoff, paths: archive.paths })
    } catch {
      setOutcome({ kind: 'refused', reasons: ['Sorry, something unexpected stopped it. Try again.'] })
    }
  }, [chosenDocuments, contextFor, deliveryRecipe, selection, formatOf, format, nowFn, pace, projectTitle, shownTitle, doc, language, chrome, packagingProfile, versionOf, chapterClock])
  useFolderAskedFor(outcome.kind === 'waiting' && ready, run)

  const back: TopBarBack = { accessibleName: backTo('Hand off'), onBack: () => setScreen({ kind: 'overview' }) }

  if (screen.kind === 'language') {
    return (
      <InstrumentScreen key="language" title="Delivery language" back={back} helpTopic="handoff" pushed>
        <OptionList
          legend="Delivery language"
          options={languageOptions.map((option) => ({ id: option.code, label: option.label }))}
          value={languageCode}
          onChoose={(id) => {
            setLanguageCode(id)
            setScreen({ kind: 'overview' })
          }}
        />
      </InstrumentScreen>
    )
  }

  const setting = settings.find(({ field }) => field === screen.kind)
  if (setting) {
    return (
      <InstrumentScreen key={setting.field} title={setting.label} back={back} helpTopic="handoff" pushed>
        <OptionList
          legend={setting.label}
          options={setting.options}
          value={setting.value}
          onChoose={(id) => {
            setting.choose(id)
            setScreen({ kind: 'overview' })
          }}
        />
      </InstrumentScreen>
    )
  }

  if (screen.kind === 'package-for') {
    return (
      <InstrumentScreen key="package-for" title="Package for" back={back} helpTopic="handoff" pushed>
        <OptionList
          legend="Package for"
          options={(recipe.turnoverPresets ?? []).map((preset) => ({ id: preset.id, label: preset.label }))}
          value={currentPresetId}
          onChoose={(id) => {
            const preset = (recipe.turnoverPresets ?? []).find((candidate) => candidate.id === id)
            if (preset) applyPreset(preset.itemIds)
            setScreen({ kind: 'overview' })
          }}
        />
      </InstrumentScreen>
    )
  }

  const packageForAnswer = currentPresetId ? (recipe.turnoverPresets ?? []).find((preset) => preset.id === currentPresetId)?.label : '—'

  const beforeYouHandOff = (stillOpen: readonly string[]) =>
    preflight.length + stillOpen.length > 0 ? (
      <ListGroup heading="Before you hand off">
        {preflight.some(({ kind }) => kind === 'refusal') ? <p className="w-note pb-phone__lead">Something here would stop the folder being written.</p> : null}
        {preflight.map((finding) => (
          <ListRow key={finding.id} title={finding.message} />
        ))}
        {stillOpen.map((text, index) => (
          <ListRow key={index} title={factsLine(text)} titleText={text} titleWraps />
        ))}
      </ListGroup>
    ) : null

  return (
    <InstrumentScreen
      title="Hand off"
      back={phone.back}
      helpTopic="handoff"
      className="pb-phone"
      primary={{ label: making ? 'Making it…' : 'Make the folder', disabled: blocked, reason: blockedWhy, onPress: () => (ready ? void run() : setOutcome({ kind: 'waiting' })) }}
      rows={sendPage.moreRows}
    >
      <ListGroup>
        {languageOptions.length > 1 ? (
          <ChoiceRow label="Delivery language" answer={languageOptions.find((option) => option.code === languageCode)?.label ?? languageCode} onPress={() => setScreen({ kind: 'language' })} />
        ) : null}
        {/* These two are the project's; the rest of the screen is this person's own folder. */}
        <ProjectLimit.Provider value={props.editLimit ?? null}>
          {settings.map(({ field, label, options, value }) => (
            <ChoiceRow key={field} label={label} answer={options.find(({ id }) => id === value)?.label} onPress={() => setScreen({ kind: field })} />
          ))}
        </ProjectLimit.Provider>
        {(recipe.turnoverPresets ?? []).length > 0 ? <ChoiceRow label="Package for" answer={packageForAnswer ?? '—'} onPress={() => setScreen({ kind: 'package-for' })} /> : null}
      </ListGroup>

      {/* A folder of one document (ADR 0238) says which: the project's screen before it lists many. */}
      {recipe.oneDocument ? (
        <ListGroup>
          <ListRow title={doc.title || 'Untitled'} detail={format.label} />
        </ListGroup>
      ) : null}

      {projectDocuments.length > 1 ? (
        <ListGroup heading="Which documents">
          {projectDocuments.map((entry) => {
            const target = resolveDocument(entry.id)
            return (
              <ListRow
                key={entry.id}
                title={entry.title || 'Untitled'}
                detail={target === null ? 'Still reading this one.' : `${formatOf(entry.formatId)?.label ?? 'Document'} · about ${humanBytes(publishBytes(filesFor(target)))}`}
                checked={target !== null && !leftOut.has(entry.id)}
                checkAt="leading"
                disabled={target === null}
                onPress={() => toggleDocument(entry.id)}
              />
            )
          })}
        </ListGroup>
      ) : null}

      {StillOpen ? <StillOpen pages={chosenDocuments.length > 0 ? chosenDocuments : [doc]} draw={beforeYouHandOff} /> : beforeYouHandOff([])}

      {recipe.folders.map((folder) => {
        const items = recipe.items.filter((item) => item.folder === folder.name)
        if (items.length === 0) return null
        return (
          <ListGroup heading={folder.label} key={folder.name}>
            {items.map((item) => {
              const available = availability.get(item.id) === true
              return (
                <ListRow
                  key={item.id}
                  title={item.label}
                  reason={available ? undefined : (publishItemWhyNot(item, context) ?? 'Nothing written yet')}
                  checked={available && selection.has(item.id)}
                  checkAt="leading"
                  disabled={!available}
                  onPress={() => toggle(item.id)}
                />
              )
            })}
          </ListGroup>
        )
      })}

      <p className="w-value pb-phone__facts">
        {chosenDocuments.length} {chosenDocuments.length === 1 ? 'document' : 'documents'} · {chosenFileCount} {chosenFileCount === 1 ? 'file' : 'files'} · about {humanBytes(estimatedBytes)}
      </p>

      {outcome.kind === 'done' ? (
        <p className="w-value pb-phone__outcome">
          <ArchiveName name={outcome.handoff.filename} /> {handoffMessage(outcome.handoff, outcome.paths.length)}
        </p>
      ) : null}
      {outcome.kind === 'refused' ? (
        <div className="pb-phone__outcome" role="status" aria-live="polite">
          <p className="w-value">Nothing was written. The folder is made in one piece or not at all:</p>
          <ul className="w-meta">
            {outcome.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {sendPage.window}
    </InstrumentScreen>
  )
}

