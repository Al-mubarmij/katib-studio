/**
 * WHAT IS KNOWN OF AN AD, in the Inspector (ADR 0259 point 9): the name it went out by, the address it leads to,
 * whether it was refused and why, what it cost and sold, and each time it was refused before with the words
 * that were. In Ads they are of the ad that is pressed; on an ad's own page they stand among the document's.
 *
 * Precedent: `reference/patterns/an-ad-sheet-out-and-back.md`, in the Inspector's own cards and rows.
 */
import { lazy, useId, useState } from 'react'
import type { Refusal } from '@katib/core/adSheet'
import { languageNameIn } from '@katib/core/folderWords'
import { Bidi, fieldDir } from '@katib/ui'
import { Facts as Joined } from '@/shared/phone/rows'
import { useSomePages, useWrites } from '@/shared/projectLimit'
import { DAY_AND_YEAR, when } from '@/shared/when'
import { useHeldText } from '../facts/heldText'
import { useType, type TypePage, type TypeRowProps } from '../typeParts'
import { Row } from '../typeViews/facts'
import { isAdPage, useAdsHere } from './adsHere'
import { useAds, type AdRow, type Ads } from './useAds'
import '../facts/facts.css'

const PhoneAdRows = lazy(() => import('./PhoneAds').then((m) => ({ default: m.PhoneAdRows })))

/** The facts of the ad pressed in Ads. */
export function AdFacts() {
  const ads = useAds()
  const { ad: open } = useAdsHere()
  const acts = useType()!.acts
  const row = ads.rows.find(({ ad }) => ad.id === open)
  if (!row) return <p className="w-empty">No ad selected.</p>
  return (
    <>
      <section className="ed-insp-card fc-card" aria-label="Ad" key={row.ad.id}>
        <h3 className="w-card-title ed-insp-card-title">
          <Bidi>{row.ad.title || 'Untitled'}</Bidi>
        </h3>
        {row.out.length > 0 ? (
          <Row label="Status">
            <span className="w-value ed-insp-val">
              <Joined facts={row.out} />
            </span>
          </Row>
        ) : null}
        <AdRows row={row} ads={ads} />
        <button type="button" className="ed-control ed-control--accent" onClick={() => acts.goToSection(row.ad.page, '')}>
          Open
        </button>
      </section>
      <RefusedBefore refusals={row.refusals} />
    </>
  )
}

/** The same on the ad's own page, one for each language it is in. */
export function AdOnItsPage({ document, format, push }: TypeRowProps) {
  return isAdPage(format.id) ? <OnItsPage page={document.id} push={push} /> : null
}
function OnItsPage({ page, push }: { page: string; push?: (page: TypePage) => void }) {
  const ads = useAds()
  const somePages = useSomePages()
  const its = ads.rows.filter(({ ad }) => ad.page === page).slice(0, somePages ? 1 : undefined)
  if (its.length === 0) return null
  if (push)
    return its.map((row) => (
      <PhoneAdRows key={row.ad.id} row={row} ads={ads} heading={its.length > 1 ? languageNameIn(row.ad.language, 'en') : undefined} />
    ))
  return its.map((row, at) => (
    <div key={row.ad.id}>
      {its.length > 1 ? <h4 className="w-label ed-insp-key">{languageNameIn(row.ad.language, 'en')}</h4> : null}
      <AdRows row={row} ads={ads} address={at === 0} />
      <RefusedBefore refusals={row.refusals} />
    </div>
  ))
}

function HeldRow({ label, value, onKeep, multiline }: { label: string; value: string; onKeep: (text: string) => void; multiline?: boolean }) {
  const id = useId()
  const edits = useWrites()
  const text = useHeldText(value, onKeep)
  const field = { id, ...fieldDir(text.value), value: text.value, onBlur: text.settle }
  return multiline ? (
    <div className="ed-insp-row fc-note">
      <label className="w-label" htmlFor={id}>
        {label}
      </label>
      <textarea rows={2} className="ed-input ed-insp-note-input" {...field} {...edits.type((event) => text.type(event.target.value))} />
    </div>
  ) : (
    <Row label={label} htmlFor={id}>
      <input type="text" className="w-value ed-insp-number fc-text" autoComplete="off" {...field} {...edits.type((event) => text.type(event.target.value))} onKeyDown={(event) => event.key === 'Enter' && text.settle()} />
    </Row>
  )
}

function AdRows({ row, ads, address = true }: { row: AdRow; ads: Ads; address?: boolean }) {
  const { ad, name } = row
  const somePages = useSomePages()
  return (
    <>
      {name ? (
        <Row label="Name">
          <span className="w-value ed-insp-val">
            <Bidi>{name}</Bidi>
          </span>
        </Row>
      ) : null}
      {address ? <HeldRow label="Leads to" value={ad.leadsTo} onKeep={(text) => ads.leadsTo(ad, text)} /> : null}
      {somePages ? null : <CameBack row={row} ads={ads} />}
    </>
  )
}

/** What came back of it, which the project keeps and not the page (C9-12). */
function CameBack({ row: { ad, refused, figures }, ads }: { row: AdRow; ads: Ads }) {
  const edits = useWrites()
  const id = useId()
  return (
    <>
      <Row label="Refused" htmlFor={`${id}-refused`}>
        <input id={`${id}-refused`} type="checkbox" checked={refused !== null} {...edits.tick((event) => ads.refuse(ad, event.target.checked))} />
      </Row>
      {refused ? <HeldRow key={refused.at} label="Reason" multiline value={refused.why} onKeep={(text) => ads.why(ad, text)} /> : null}
      {figures.map(({ label, said }) => (
        <HeldRow key={label} label={label} value={said} onKeep={(text) => ads.figure(ad, label, text)} />
      ))}
      <NewFigure key={figures.length} onAdd={(label, said) => ads.figure(ad, label, said)} />
    </>
  )
}

/** What it cost, what it sold, or whatever else is worth knowing of it: its name and what is said. */
function NewFigure({ onAdd }: { onAdd: (label: string, said: string) => void }) {
  const edits = useWrites()
  const [label, setLabel] = useState('')
  const [said, setSaid] = useState('')
  const add = () => {
    if (label.trim() && said.trim()) onAdd(label.trim(), said.trim())
  }
  return (
    <div className="ed-insp-row">
      <input type="text" className="w-label ed-insp-number fc-text" aria-label="New figure" placeholder="New figure" list="ad-figures" autoComplete="off" {...fieldDir(label)} value={label} {...edits.type((event) => setLabel(event.target.value))} />
      <datalist id="ad-figures">
        <option value="Cost" />
        <option value="Sold" />
      </datalist>
      <input
        type="text"
        className="w-value ed-insp-number fc-text"
        aria-label={label.trim() || 'Its figure'}
        autoComplete="off"
        {...fieldDir(said)}
        value={said}
        {...edits.type((event) => setSaid(event.target.value))}
        onBlur={add}
        onKeyDown={(event) => event.key === 'Enter' && !event.nativeEvent.isComposing && add()}
      />
    </div>
  )
}

/** The words that were refused, each time, so that nobody writes them again. */
function RefusedBefore({ refusals }: { refusals: readonly Refusal[] }) {
  if (refusals.length === 0) return null
  return (
    <section className="ed-insp-card fc-card" aria-label="Refused words">
      <h3 className="w-card-title ed-insp-card-title">Refused words</h3>
      {refusals.map(({ at, why, words, over }) => (
        <div key={at} className="fc-before fc-fact__said">
          {words.map(({ label, words: said }) => (
            <Bidi key={label} className="w-value fc-says">
              {said}
            </Bidi>
          ))}
          <span className="w-meta">{when(at, DAY_AND_YEAR)}</span>
          {over && why ? <Bidi className="w-meta">{why}</Bidi> : null}
        </div>
      ))}
    </section>
  )
}
