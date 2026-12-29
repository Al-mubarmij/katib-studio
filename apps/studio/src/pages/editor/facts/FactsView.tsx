/**
 * FACTS (ADR 0259 point 5), the row over Names and terms: everything the project says is true, each thing
 * once, with where it stands. One of them opens on its own page: how it is said in each language, the places
 * that still say it as it was, each with Replace where the new words can be put there, and the places that
 * say it as it is. What is known of it is the Inspector's (`FactFacts.tsx`).
 *
 * Precedent: `reference/patterns/a-fact-and-its-places.md` (Figma's variables and components: one thing
 * defined once, every use of it found and swapped; and Find in project's own list of places).
 */
import { lazy, Suspense, useEffect, useRef } from 'react'
import { nameOfFact, sayFact, setFactField, wordingOf, type Fact, type FactLanguage } from '@katib/core/projectFacts'
import { autoDir, Bidi, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { Facts as Joined } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { goToPlace } from '../find/goToPlace'
import { useType } from '../typeParts'
import { deleteFact, writeFact } from './factActs'
import { FactLine } from './FactLine'
import { useHeldText } from './heldText'
import { NotChanged } from '../find/NotChanged'
import { HANDED_OVER, leftOf, nowCalled, partsOf, replaceOne, stateOf, stillCalled, useFacts, useHolders, type FactRow, type Facts } from './useFacts'
import '../typeViews/typeViews.css'
import './facts.css'

const PhoneFacts = lazy(() => import('./PhoneFacts').then((m) => ({ default: m.PhoneFacts })))

export function FactsView({ phone }: { phone: { back: TopBarBack } }) {
  return useCompactShell() ? (
    <Suspense fallback={null}>
      <PhoneFacts back={phone.back} />
    </Suspense>
  ) : (
    <DeskFacts />
  )
}

export const LANGUAGE_NAMES: Record<FactLanguage, string> = { ar: 'Arabic', en: 'English' }

function DeskFacts() {
  const facts = useFacts()
  const acts = useType()!.acts
  const open = facts.facts.find(({ id }) => id === acts.fact)
  return open ? <FactPage key={open.id} fact={open} facts={facts} /> : <FactList facts={facts} />
}

function FactList({ facts }: { facts: Facts }) {
  const studio = useStudio()
  const acts = useType()!.acts
  const edits = useWrites()
  return (
    <div className="tv-view fc-view">
      <header className="tv-head">
        <h1 className="w-page-title tv-title">Facts</h1>
        {facts.facts.length > 0 ? (
          <button type="button" className="ed-control" {...edits.press(() => acts.showOver('send'))}>
            Send a page…
          </button>
        ) : null}
        <button type="button" className="ed-control" {...edits.press(() => writeFact(studio, acts))}>
          Add a fact
        </button>
      </header>
      {facts.facts.length === 0 ? (
        <p className="w-empty">No facts yet.</p>
      ) : (
        <ul className="fc-list" aria-label="Facts">
          {facts.facts.map((fact) => {
            const rows = facts.rowsOf(fact.id)
            const left = leftOf(fact, rows)
            return (
              <li key={fact.id}>
                <button type="button" className="fc-fact" onClick={() => acts.showFact(fact.id)}>
                  <FactSaid fact={fact} />
                  <span className="fc-fact__where w-meta">
                    <span>
                      <Joined facts={[stateOf(fact), ...[fact.settledBy || fact.source || []].flat(), ...(facts.ready ? [rows.length === 1 ? '1 place' : `${rows.length} places`] : [])]} />
                    </span>
                    {left.length > 0 ? <span className="fc-old"><Joined facts={left} /></span> : null}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/** What a fact is called and how it is said, with when only it is true. */
function FactSaid({ fact }: { fact: Fact }) {
  const name = nameOfFact(fact)
  const said = (['ar', 'en'] as const).map((language) => wordingOf(fact, language)).filter((words) => words && words !== name)
  return (
    <span className={cn('fc-fact__said', fact.state === 'overruled' && 'fc-fact__said--overruled')}>
      <Bidi className="fc-fact__name">{name || 'Untitled'}</Bidi>
      {said.map((words) => (
        <Bidi key={words} className="fc-fact__words">
          {words}
        </Bidi>
      ))}
      {fact.condition?.split('\n').filter((line) => line.trim()).map((line) => (
        <span key={line} className="w-meta">
          Only if <bdi>{line}</bdi>
        </span>
      ))}
    </span>
  )
}

function FactPage({ fact, facts }: { fact: Fact; facts: Facts }) {
  const studio = useStudio()
  const acts = useType()!.acts
  const edits = useWrites()
  const name = useHeldText(fact.name ?? '', (text) => facts.edit(fact.id, (now) => setFactField(now, 'name', text)))
  const field = useRef<HTMLInputElement>(null)
  const isNew = nameOfFact(fact) === ''
  useEffect(() => {
    if (isNew) field.current?.focus()
    // As it opens, and not as its name is taken off.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const rows = facts.rowsOf(fact.id)
  const { old, all, passed, now } = partsOf(rows)
  const holders = useHolders(fact, facts)
  return (
    <div className="tv-view fc-view">
      <header className="tv-head">
        <h1 className="w-visually-hidden">{nameOfFact(fact) || 'Untitled'}</h1>
        <input
          ref={field}
          className="w-page-title tv-title fc-name"
          aria-label="Name"
          placeholder={nameOfFact(fact) || 'Name'}
          {...autoDir(name.value || nameOfFact(fact))}
          value={name.value}
          {...edits.type((event) => name.type(event.target.value))}
          onBlur={name.settle}
          onKeyDown={(event) => event.key === 'Enter' && name.settle()}
        />
        <button type="button" className="ed-control" {...edits.press(() => deleteFact(studio, acts, fact))}>
          Delete
        </button>
      </header>
      <div className="fc-wordings">
        <Wording fact={fact} language="ar" facts={facts} />
        <Wording fact={fact} language="en" facts={facts} />
      </div>
      {old.length > 0 ? (
        <Places id="still" title={stillCalled(fact, old)} rows={old} facts={facts}>
          {all.length > 1 ? (
            <button type="button" className="ed-control" {...edits.press(() => facts.replace(all.map(({ place }) => place)))}>
              Replace all
            </button>
          ) : null}
        </Places>
      ) : null}
      <NotChanged
        rows={passed.map((row) => row.passed)}
        phone={false}
        onOpen={({ place }) => goToPlace(acts, place, facts.pageOf(place.pageId))}
        replace={replaceOne(passed, facts)}
      />
      {holders.length > 0 ? (
        <section aria-labelledby="fc-held">
          <div className="fc-head">
            <h2 id="fc-held" className="w-card-title">
              {HANDED_OVER}
            </h2>
          </div>
          <ul className="fc-list">
            {holders.map(({ who, facts: said }) => (
              <li key={who} className="fc-fact">
                <Bidi className="fc-fact__name">{who || 'Nobody named'}</Bidi>
                <span className="w-meta">
                  <Joined facts={said} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {now.length > 0 ? <Places id="now" title={nowCalled(fact)} rows={now} facts={facts} /> : null}
    </div>
  )
}

function Wording({ fact, language, facts }: { fact: Fact; language: FactLanguage; facts: Facts }) {
  const edits = useWrites()
  const now = wordingOf(fact, language)
  const words = useHeldText(now, (text) => facts.edit(fact.id, (held) => sayFact(held, language, text, { id: crypto.randomUUID(), now: new Date().toISOString() })))
  const area = useRef<HTMLTextAreaElement>(null)
  // As tall as what is in it, where the browser does not do that itself.
  useEffect(() => {
    const field = area.current
    if (!field || CSS.supports?.('field-sizing', 'content')) return
    field.style.blockSize = 'auto'
    field.style.blockSize = `${field.scrollHeight}px`
  }, [words.value])
  return (
    <textarea
      ref={area}
      className="ed-input ed-input--well fc-wording"
      rows={1}
      aria-label={LANGUAGE_NAMES[language]}
      placeholder={LANGUAGE_NAMES[language]}
      lang={language}
      dir={language === 'ar' && (words.value || now) ? 'rtl' : words.value ? 'auto' : 'ltr'}
      value={words.value}
      {...edits.type((event) => words.type(event.target.value))}
      onBlur={words.settle}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
        event.preventDefault()
        words.settle()
      }}
    />
  )
}

function Places({ id, title, rows, facts, children }: { id: string; title: string; rows: readonly FactRow[]; facts: Facts; children?: React.ReactNode }) {
  return (
    <section aria-labelledby={`fc-${id}`}>
      <div className="fc-head">
        <h2 id={`fc-${id}`} className="w-card-title">
          <Joined facts={[title, String(rows.length)]} />
        </h2>
        {children}
      </div>
      <ul className="fc-list fc-list--places">
        {rows.map((row) => (
          <Place key={row.place.id} row={row} facts={facts} />
        ))}
      </ul>
    </section>
  )
}

function Place({ row, facts }: { row: FactRow; facts: Facts }) {
  const acts = useType()!.acts
  const edits = useWrites()
  const { place, name, under, made, can } = row
  const go = () => goToPlace(acts, place, facts.pageOf(place.pageId))
  const said = `${name}, ${place.line}`
  return (
    <li className="fc-place">
      <button type="button" className="fc-place__go" onClick={go}>
        <span className="fc-place__page">
          <Bidi className="fc-fact__name">{name}</Bidi>
          <span className="w-meta">
            <Joined facts={under} />
          </span>
        </span>
        <span className="fc-place__line" {...autoDir(place.line)}>
          <FactLine place={place} />
        </span>
      </button>
      <span className="fc-place__acts">
        {made ? <span className="w-meta fc-old">{made}</span> : null}
        {can ? (
          <button type="button" className="ed-control" aria-label={`Replace: ${said}`} {...edits.press(() => facts.replace([place]))}>
            Replace
          </button>
        ) : place.old ? (
          <>
            {place.link ? (
              <button type="button" className="ed-control" aria-label={`Still right: ${said}`} {...edits.press(() => facts.right(place))}>
                Still right
              </button>
            ) : null}
            <button type="button" className="ed-control" aria-label={`Open: ${said}`} onClick={go}>
              Open
            </button>
          </>
        ) : null}
      </span>
    </li>
  )
}
