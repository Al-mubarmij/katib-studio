/**
 * FACTS ON A PHONE (ADR 0259 point 5): the list, and a fact as a screen of its own: how it is said, what is
 * known of it, whom it waits for, and its places, where a tap goes to the words and Replace stands at the end
 * of a row that still says it as it was.
 *
 * Precedent: `reference/patterns/a-fact-and-its-places.md`, in the forms of
 * `reference/patterns/the-instruments-on-a-phone.md`.
 */
import { useEffect, useId, useRef, useState } from 'react'
import { earlierOf, nameOfFact, pageOfFact, sayFact, setFactField, wordingOf, type Fact, type FactLanguage } from '@katib/core/projectFacts'
import { isDay } from '@katib/core/posts'
import { alreadyApproved } from '@katib/core/answers'
import { Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { CreateButton } from '@/pages/phone/CreateButton'
import { ChoiceRow, OptionList, PhoneField } from '@/shared/phone/controls'
import { Facts as Joined, ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { Sheet } from '@/shared/phone/Sheet'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { ProjectLimit, useSomePages, useWrites } from '@/shared/projectLimit'
import { DAY_AND_YEAR, when } from '@/shared/when'
import { AnsweredBy } from '../answers/AnsweredBy'
import { answerLimit } from '../answers/answering'
import { DayField, PickerRow } from '../calendar/DayField'
import { ByField, ForField } from '../catchUp/AskFields'
import { useDays } from '../catchUp/useDays'
import { DESTRUCTIVE_ROWS, EmptyLine, InstrumentScreen, menuAct, PlainHeading, REMOVE_ROW } from '../deliverables/phoneInstrument'
import { goToPlace } from '../find/goToPlace'
import { materialName } from '../materials/materialName'
import { useType } from '../typeParts'
import { answerFact, deleteFact, writeFact } from './factActs'
import { FactFrom, useFactFields, type FactState } from './FactFacts'
import { FactLine } from './FactLine'
import { useHeldText } from './heldText'
import { NotChanged, PlaceActs } from '../find/NotChanged'
import { actsAt, actsPassed, HANDED_OVER, leftOf, nowCalled, partsOf, stateOf, STATES, stillCalled, useFacts, useHolders, type FactRow, type Facts } from './useFacts'
import { waitForProof } from './waitingProof'
import './facts.css'

const LANGUAGES: readonly [FactLanguage, string][] = [['ar', 'Arabic'], ['en', 'English']]

export function PhoneFacts({ back }: { back: TopBarBack }) {
  const facts = useFacts()
  const studio = useStudio()
  const acts = useType()!.acts
  const edits = useWrites()
  const open = facts.facts.find(({ id }) => id === acts.fact)
  if (open) return <FactScreen key={open.id} fact={open} facts={facts} />
  return (
    <InstrumentScreen title="Facts" back={back} helpTopic="facts" rows={facts.facts.length > 0 ? [edits.row(menuAct('send', 'Send a page…', () => acts.showOver('send')))] : []}>
      {facts.facts.length === 0 ? (
        <EmptyLine>No facts yet.</EmptyLine>
      ) : (
        <PlainList label="Facts">
          {facts.facts.map((fact) => {
            const name = nameOfFact(fact)
            const rows = facts.rowsOf(fact.id)
            const left = leftOf(fact, rows)
            const said = LANGUAGES.map(([language]) => wordingOf(fact, language)).filter((words) => words && words !== name)
            return (
              <ListRow
                key={fact.id}
                className={fact.state === 'overruled' ? 'fc-phone-row fc-phone-row--overruled' : 'fc-phone-row'}
                title={name || 'Untitled'}
                titleWraps
                detail={said.length > 0 ? said.map((words) => <Words key={words} className="fc-says">{words}</Words>) : undefined}
                detailWraps
                extra={
                  <>
                    <Joined facts={[stateOf(fact, studio.activeProject), ...[fact.settledBy || fact.source || []].flat(), ...(facts.ready ? [rows.length === 1 ? '1 place' : `${rows.length} places`] : [])]} />
                    {left.length > 0 ? <span className="fc-old fc-still fc-phone-old"><Joined facts={left} /></span> : null}
                  </>
                }
                chevron
                onPress={() => acts.showFact(fact.id)}
              />
            )
          })}
        </PlainList>
      )}
      <CreateButton label="Add a fact" onPress={() => writeFact(studio, acts)} />
    </InstrumentScreen>
  )
}

function Field({ label, value, onKeep, multiline, language, focus }: { label: string; value: string; onKeep: (text: string) => void; multiline?: boolean; language?: FactLanguage; focus?: boolean }) {
  const text = useHeldText(value, onKeep)
  const ref = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  useEffect(() => {
    if (focus) ref.current?.focus()
    // As the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <PhoneField
      label={label}
      inputRef={ref}
      multiline={multiline}
      enterKeyHint={multiline && !language ? 'enter' : 'done'}
      value={text.value}
      onChange={text.type}
      onBlur={text.settle}
      onReturn={multiline && !language ? undefined : () => ref.current?.blur()}
      {...(language && { lang: language, dir: language === 'ar' ? ('rtl' as const) : ('ltr' as const) })}
    />
  )
}

function FactScreen({ fact, facts }: { fact: Fact; facts: Facts }) {
  const studio = useStudio()
  const acts = useType()!.acts
  const edits = useWrites()
  const id = useId()
  const { edit, state, ask, asked, askLimit } = useFactFields(fact)
  const { days } = useDays()
  const [choosing, setChoosing] = useState<'state' | 'proof' | null>(null)
  const [asking, setAsking] = useState<string | null>(null)
  const name = nameOfFact(fact)
  const rows = facts.rowsOf(fact.id)
  const { old, all, passed, now } = partsOf(rows)
  const earlier = earlierOf(fact)
  const holders = useHolders(fact, facts)
  const material = studio.projectMaterials.find((one) => one.id === fact.proof?.materialId)
  const read = (materialId: string, words?: { start: number; end: number }) => studio.activeDocument && acts.goToView(studio.activeDocument.id, 'material', materialId, words)
  // Who settled it and why, who said it, its proof and what was answered are the project's (ADR 0259 point 10).
  const somePages = useSomePages()
  const page = pageOfFact(fact)
  const shared = studio.liveRole !== null
  const mine = studio.liveMe !== null && alreadyApproved(page, { page: true }, studio.liveMe.id)
  const keep = (field: Parameters<typeof setFactField>[1]) => (text: string) => edit((held) => setFactField(held, field, text))
  return (
    <InstrumentScreen
      title={name || 'Untitled'}
      back={{ accessibleName: 'Back to Facts', onBack: () => acts.showFact(null) }}
      helpTopic="facts"
      pushed
      rows={[edits.row(menuAct(REMOVE_ROW, 'Delete', () => deleteFact(studio, acts, fact)))]}
      destructive={DESTRUCTIVE_ROWS}
    >
      <div className="phone-fields">
        <Field label="Name" value={fact.name ?? ''} onKeep={keep('name')} focus={name === ''} />
        {LANGUAGES.map(([language, label]) => (
          <Field key={language} label={label} multiline language={language} value={wordingOf(fact, language)} onKeep={(text) => edit((held) => sayFact(held, language, text, { id: crypto.randomUUID(), now: new Date().toISOString() }))} />
        ))}
      </div>
      {old.length > 0 ? (
        <Places title={stillCalled(fact, old)} rows={old} facts={facts}>
          {all.length > 1 ? <ListRow title="Replace all" tone="act" writes onPress={() => facts.replace(all.map(({ place }) => place))} /> : null}
        </Places>
      ) : null}
      <NotChanged rows={passed.map((row) => row.passed)} phone onOpen={({ place }) => goToPlace(acts, place, facts.pageOf(place.pageId))} acts={actsPassed(passed, facts)} />
      {holders.length > 0 ? (
        <ListGroup heading={HANDED_OVER}>
          {holders.map(({ who, facts: said }) => (
            <ListRow key={who} title={who || 'Nobody named'} detail={<Joined facts={said} />} />
          ))}
        </ListGroup>
      ) : null}
      {now.length > 0 ? <Places title={nowCalled(fact)} rows={now} facts={facts} /> : null}
      <ListGroup>
        <ChoiceRow label="State" answer={stateOf(fact, studio.activeProject)} onPress={() => setChoosing('state')} />
        {fact.state ? (
          <PickerRow label="On" htmlFor={`${id}-on`}>
            <DayField id={`${id}-on`} value={isDay(fact.on ?? '') ? fact.on! : null} words={days} onChange={(day) => keep('on')(day ?? '')} />
          </PickerRow>
        ) : (
          <>
            <PickerRow label="For" htmlFor={`${id}-for`}>
              <ForField id={`${id}-for`} value={asked?.for} onChange={(person) => ask({ for: person ?? undefined })} limit={askLimit} />
            </PickerRow>
            <PickerRow label="By" htmlFor={`${id}-by`}>
              <ByField id={`${id}-by`} value={asked?.by} onChange={(by) => ask({ by: by ?? undefined })} limit={askLimit} />
            </PickerRow>
          </>
        )}
        <FactFrom fact={fact} phone />
      </ListGroup>
      <div className="phone-fields">
        {fact.state && !somePages ? (
          <>
            <Field label={fact.state === 'settled' ? 'Settled by' : 'Overruled by'} value={fact.settledBy ?? ''} onKeep={keep('settledBy')} />
            <Field label="Why" multiline value={fact.why ?? ''} onKeep={keep('why')} />
          </>
        ) : null}
        <Field label="Only if" multiline value={fact.condition ?? ''} onKeep={keep('condition')} />
        {somePages ? null : <Field label="Said by" value={fact.source ?? ''} onKeep={keep('source')} />}
      </div>
      {!somePages && (fact.proof || studio.projectMaterials.length > 0) ? (
        <ListGroup heading="Proof">
          {fact.proof ? <ListRow title={fact.proof.quote} titleWraps detail={material && materialName(material)} chevron={!!material} onPress={material && (() => read(material.id, fact.proof))} /> : null}
          <ListRow title={fact.proof ? 'Change' : 'Choose…'} tone="act" writes haspopup="dialog" onPress={() => setChoosing('proof')} />
        </ListGroup>
      ) : null}
      {earlier.length > 0 ? (
        <ListGroup heading="Before">
          {earlier.map((one) => (
            <ListRow key={one.id} title={one.words} titleWraps detail={`${when(one.at, DAY_AND_YEAR)} – ${when(one.until ?? one.at, DAY_AND_YEAR)}`} />
          ))}
        </ListGroup>
      ) : null}
      {!somePages && page.sections.length > 0 && (shared || fact.comments?.some(({ verdict }) => verdict)) ? (
        <ListGroup heading="Answers">
          <AnsweredBy document={page} phone words whole />
          {shared && !studio.liveWithoutAccount ? (
            <ProjectLimit.Provider value={answerLimit(studio)}>
              <ListRow title="Approve" tone="act" writes disabled={mine} onPress={() => answerFact(studio, fact.id, 'approved')} />
              <ListRow title="Request a change…" tone="act" writes haspopup="dialog" onPress={() => setAsking('')} />
            </ProjectLimit.Provider>
          ) : null}
        </ListGroup>
      ) : null}
      <Sheet open={choosing === 'state'} onClose={() => setChoosing(null)} title="State">
        <OptionList
          legend="State"
          options={Object.entries(STATES).map(([value, label]) => ({ id: value, label }))}
          value={fact.state ?? 'open'}
          onChoose={(next, how) => {
            state(next as FactState)
            if (how === 'tap') setChoosing(null)
          }}
        />
      </Sheet>
      <Sheet open={choosing === 'proof'} onClose={() => setChoosing(null)} title="Proof">
        <PlainList label="Proof">
          {studio.projectMaterials.map((one) => (
            <ListRow
              key={one.id}
              title={materialName(one)}
              chevron
              onPress={() => {
                setChoosing(null)
                waitForProof(fact.id)
                read(one.id)
              }}
            />
          ))}
        </PlainList>
      </Sheet>
      <Sheet
        open={asking !== null}
        onClose={() => setAsking(null)}
        title="Request a change"
        close={null}
        cancel={() => setAsking(null)}
        holdOnSwipe={!!asking?.trim()}
        act={{
          label: 'Send',
          disabled: !asking?.trim(),
          onAct: () => {
            answerFact(studio, fact.id, 'change', asking!)
            setAsking(null)
          },
        }}
      >
        <ProjectLimit.Provider value={answerLimit(studio)}>
          <PhoneField label="Change" multiline value={asking ?? ''} onChange={setAsking} />
        </ProjectLimit.Provider>
      </Sheet>
    </InstrumentScreen>
  )
}

function Places({ title, rows, facts, children }: { title: string; rows: readonly FactRow[]; facts: Facts; children?: React.ReactNode }) {
  const acts = useType()!.acts
  return (
    <section aria-label={title}>
      <PlainHeading text={title}>
        <span className="fc-still">
          <Joined facts={[title, String(rows.length)]} />
        </span>
      </PlainHeading>
      <PlainList label={title}>
        {rows.map((row) => {
          const { place, name, under, made } = row
          const go = () => goToPlace(acts, place, facts.pageOf(place.pageId))
          const its = actsAt(row, facts)
          return (
            <ListRow
              key={place.id}
              className="fc-phone-row"
              title={name}
              // "Brief" over the words said there: the row stands on the side of the words.
              titleText={place.line}
              detail={<FactLine place={place} />}
              detailText={place.line}
              detailWraps
              // One name by itself stands where its own words start, as the lines over it do.
              extra={
                !made && under.length < 2 ? (
                  under[0]
                ) : (
                  <>
                    {made ? <span className="fc-old fc-phone-old">{made}</span> : null}
                    <Joined facts={under} />
                  </>
                )
              }
              onPress={go}
              chevron={its.length === 0}
              trailing={its.length > 0 ? <PlaceActs acts={its} phone /> : undefined}
            />
          )
        })}
        {children}
      </PlainList>
    </section>
  )
}
