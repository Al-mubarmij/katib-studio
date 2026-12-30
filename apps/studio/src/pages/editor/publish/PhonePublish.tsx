/**
 * HAND OFF ON A PHONE (ADR 0247 P3D; the phone design's §7.12, mocks 58, 58b): the delivery
 * language and "Package for" as two choice rows, which documents (a job of several only),
 * only the finding that would stop the folder, one card per folder, and the run bar pinned
 * at the foot with the folder's own facts. It runs the same packet engine the desk's
 * `PublishView` does — `publishPreflight`, `assembleProductionPacket`, `publishArchive` — so
 * a folder made on a phone is byte-for-byte the folder the desk would have written (ADR 0046):
 * nothing about assembling a packet is redrawn here, only the screen around it. What is
 * chosen, compared and made is `useFolder`'s, the desk's own.
 *
 * "Never in the folder" and each item's own file names are the desk's; the phone spec
 * (§7.12) leaves both to Help and keeps every row to its label and its state.
 *
 * Built on the deliverables' own local foundation (`InstrumentScreen`, `menuAct`), the same
 * idiom `PhonePackaging.tsx` set for a project-level instrument (ADR 0247 P3C).
 */
import { Suspense, useMemo, useState } from 'react'
import { quotesApart } from '@katib/ui'
import { publishItemWhyNot, type Outgoing } from '@katib/core'
import { handoffMessage, humanBytes } from '@/shared/download'
import { ChoiceRow, OptionList, PhoneField } from '@/shared/phone/controls'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { backTo } from '@/shared/phone/phoneWords'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { ProjectLimit } from '@/shared/projectLimit'
import { factsLine } from '@/shared/FactsDot'
import type { OpenLine } from '../catchUp/StillOpen'
import { useType } from '../typeParts'
import { InstrumentScreen } from '../deliverables/phoneInstrument'
import { changedPages, ChangesList, countsOf, keptAs, momentOfOne, Names } from './Handing'
import { ArchiveName } from './outgoing'
import { StillOpen, useSendPage, type PublishViewProps } from './PublishView'
import { useFolder, type Folder } from './useFolder'
import './phonePublish.css'

export interface PhonePublishSeam {
  /** Back from Hand off: the project's own screen. */
  back: TopBarBack
}

export interface PhonePublishProps extends PublishViewProps {
  phone: PhonePublishSeam
}

type Screen = { kind: 'overview' } | { kind: 'language' } | { kind: 'package-for' } | { kind: 'for' } | { kind: 'changes' } | { kind: keyof Outgoing }

export function PhonePublish(props: PhonePublishProps) {
  const { document: doc, format, projectDocuments, phone } = props
  const folder = useFolder(props)
  const { recipe, languageOptions, languageCode, settings, availability, selection, context, chosenDocuments, outcome, making, who, changes, earlier } = folder
  const [screen, setScreen] = useState<Screen>({ kind: 'overview' })
  const sendPage = useSendPage(recipe, context, availability)
  const type = useType()
  // Only what would stop the folder, and what the writer left unfinished; the rest is the desk's.
  const preflight = folder.preflight.findings.filter(({ kind }) => kind === 'refusal' || kind === 'unfinished')
  const currentPresetId = useMemo(() => {
    const preset = (recipe.turnoverPresets ?? []).find((candidate) => {
      const wants = new Set(candidate.itemIds.filter((id) => availability.get(id) === true))
      return wants.size === selection.size && [...wants].every((id) => selection.has(id))
    })
    return preset?.id ?? null
  }, [recipe, availability, selection])

  const back: TopBarBack = { accessibleName: backTo('Hand off'), onBack: () => setScreen({ kind: 'overview' }) }

  if (screen.kind === 'language') {
    return (
      <InstrumentScreen key="language" title="Delivery language" back={back} helpTopic="handoff" pushed>
        <OptionList
          legend="Delivery language"
          options={languageOptions.map((option) => ({ id: option.code, label: option.label }))}
          value={languageCode}
          onChoose={(id) => {
            folder.setLanguageCode(id)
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
            if (preset) folder.applyPreset(preset.itemIds)
            setScreen({ kind: 'overview' })
          }}
        />
      </InstrumentScreen>
    )
  }

  if (screen.kind === 'for') return <ForScreen folder={folder} shared={props.project?.sharedId !== undefined} back={back} done={() => setScreen({ kind: 'overview' })} />
  if (screen.kind === 'changes' && changes)
    return (
      <InstrumentScreen key="changes" title="What changed" back={back} helpTopic="handoff" pushed>
        <OptionList legend="Since" headed options={earlier.map(({ id, at }) => ({ id, label: momentOfOne(at) }))} value={folder.since ?? null} onChoose={folder.setSince} />
        <div className="pb-phone__facts">
          <ChangesList changes={changes.pages} />
        </div>
      </InstrumentScreen>
    )
  const packageForAnswer = currentPresetId ? (recipe.turnoverPresets ?? []).find((preset) => preset.id === currentPresetId)?.label : '—'

  const beforeYouHandOff = (stillOpen: readonly OpenLine[]) =>
    preflight.length + stillOpen.length > 0 ? (
      <ListGroup heading="Before you hand off">
        {preflight.some(({ kind }) => kind === 'refusal') ? <p className="w-note pb-phone__lead">Something here would stop the folder being written.</p> : null}
        {preflight.map((finding) => (
          <ListRow key={finding.id} title={finding.message} titleWraps />
        ))}
        {stillOpen.map(({ text, go }, index) => (
          <ListRow key={index} title={factsLine(text)} titleText={text} titleWraps {...(go && { onPress: go, chevron: true })} />
        ))}
      </ListGroup>
    ) : null

  return (
    <InstrumentScreen
      title="Hand off"
      back={phone.back}
      helpTopic="handoff"
      className="pb-phone"
      primary={{ label: making ? 'Making it…' : 'Make the folder', disabled: folder.blocked, reason: folder.blockedWhy, onPress: folder.make }}
      rows={sendPage.moreRows}
    >
      <ListGroup>
        {props.project ? <ChoiceRow label="For" answer={who || '—'} onPress={() => setScreen({ kind: 'for' })} /> : null}
        {changes ? <ChoiceRow label="What changed" answer={countsOf(changes.pages) || changedPages(changes.pages)} onPress={() => setScreen({ kind: 'changes' })} /> : null}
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
            const target = folder.resolveDocument(entry.id)
            return (
              <ListRow
                key={entry.id}
                title={entry.title || 'Untitled'}
                detail={target === null ? 'Still reading this one.' : folder.about(target)}
                checked={target !== null && !folder.leftOut.has(entry.id)}
                checkAt="leading"
                disabled={target === null}
                onPress={() => folder.toggleDocument(entry.id)}
              />
            )
          })}
        </ListGroup>
      ) : null}

      {type ? (
        <Suspense fallback={beforeYouHandOff([])}>
          <StillOpen pages={chosenDocuments.length > 0 ? chosenDocuments : [doc]} draw={beforeYouHandOff} />
        </Suspense>
      ) : (
        beforeYouHandOff([])
      )}

      {recipe.folders.map((place) => {
        const items = recipe.items.filter((item) => item.folder === place.name)
        if (items.length === 0) return null
        return (
          <ListGroup heading={place.label || 'What goes in'} key={place.name}>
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
                  onPress={() => folder.toggle(item.id)}
                />
              )
            })}
          </ListGroup>
        )
      })}

      <p className="w-value pb-phone__facts">
        {chosenDocuments.length} {chosenDocuments.length === 1 ? 'document' : 'documents'} · {folder.fileCount} {folder.fileCount === 1 ? 'file' : 'files'} · about {humanBytes(folder.bytes)}
      </p>

      {outcome.kind === 'done' ? (
        <>
          <p className="w-value pb-phone__outcome">
            <ArchiveName name={outcome.handoff.filename} /> {handoffMessage(outcome.handoff, outcome.paths.length)}
          </p>
          {outcome.kept ? (
            <ListGroup>
              <ListRow title="Undo" detail={keptAs(outcome.kept.who)} onPress={folder.undo} />
            </ListGroup>
          ) : null}
        </>
      ) : null}
      {outcome.kind === 'refused' ? (
        <div className="pb-phone__outcome" role="status" aria-live="polite">
          <p className="w-value">Nothing was written. The folder is made in one piece or not at all:</p>
          <ul className="w-meta">
            {outcome.reasons.map((reason) => (
              <li key={reason}>{quotesApart(reason)}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {sendPage.window}
    </InstrumentScreen>
  )
}

/** The name, typed or taken from those there are, on a page of its own as every choice of this screen is. */
function ForScreen({ folder: { who, setWho, names }, shared, back, done }: { folder: Folder; shared: boolean; back: TopBarBack; done: () => void }) {
  const [typed, setTyped] = useState(who)
  const take = (name: string) => {
    setWho(name)
    done()
  }
  return (
    <InstrumentScreen
      key="for"
      title="For"
      back={{
        ...back,
        onBack: () => {
          setWho(typed)
          back.onBack()
        },
      }}
      helpTopic="handoff"
      pushed
    >
      <PhoneField label="Name" value={typed} onChange={setTyped} onReturn={() => take(typed)} enterKeyHint="done" autoComplete="off" />
      <ListGroup>
        <Names names={names} shared={shared} draw={(name) => <ListRow key={name} title={name} checked={name === who} onPress={() => take(name)} />} />
      </ListGroup>
    </InstrumentScreen>
  )
}
