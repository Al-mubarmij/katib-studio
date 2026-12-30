/**
 * A SHEET THAT CAME BACK, READ OVER THE ADS (ADR 0259 point 9): what would change, ad by ad, what is in the sheet
 * and not here, and what is here and not in the sheet, before any of it is the project's. Nothing in a sheet
 * changes an ad's words; one that has others says so.
 *
 * Precedent: Google Ads Editor's import, `reference/patterns/an-ad-sheet-out-and-back.md`.
 */
import { useId } from 'react'
import { type AdNews, type Refusal } from '@katib/core/adSheet'
import { isolateAuto } from '@katib/core'
import { Bidi } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import { useType } from '../typeParts'
import { Row } from '../typeViews/facts'
import { bringSheet, type SheetHere } from './adsHere'
import { refusedAs, type Ads } from './useAds'
import { NONE_FOUND, useSheetBack } from './useSheetBack'

/** What would be kept of one ad. */
export function News({ one: { refused, accepted, figures, otherWords } }: { one: AdNews }) {
  return (
    <>
      {refused ? <Bidi className="w-value">{refusedAs(refused.why)}</Bidi> : null}
      {accepted ? <span className="w-value">Accepted</span> : null}
      {figures.map(({ label, was, now }) => (
        <span key={label} className="w-value">
          <Bidi>{label}</Bidi>{' '}
          {was === undefined ? null : (
            <>
              <del className="fc-was">
                <Bidi>{was}</Bidi>
              </del>{' '}
            </>
          )}
          <Bidi>{now}</Bidi>
        </span>
      ))}
      {otherWords ? <span className="w-meta">The sheet has other words</span> : null}
    </>
  )
}
export const RefusedWords = ({ words }: { words: Refusal['words'] }) =>
  words.map(({ label, words: said }) => (
    <Bidi key={label} className="fc-fact__words fc-says">
      {said}
    </Bidi>
  ))

export function SheetBack({ sheet, ads }: { sheet: SheetHere; ads: Ads }) {
  const back = useSheetBack(sheet, ads)
  const edits = useWrites()
  const acts = useType()!.acts
  const bring = () => bringSheet(acts)
  const id = useId()
  return (
    <div className="tv-view fc-view">
      <header className="tv-head">
        <h1 className="w-page-title tv-title">
          <Bidi>{sheet.name}</Bidi>
        </h1>
        <button type="button" className="ed-control" onClick={back.leave}>
          Cancel
        </button>
        {back.news.length > 0 ? (
          <button type="button" className="ed-control ed-control--accent" {...edits.press(back.keep)}>
            Keep changes
          </button>
        ) : null}
      </header>
      {back.read ? (
        <>
          <section aria-label="Columns">
            {(['status', 'reason'] as const).map((which) => (
              <Row key={which} label={which === 'status' ? 'Status' : 'Reason'} htmlFor={`${id}-${which}`}>
                <select id={`${id}-${which}`} className="w-value ed-insp-select" value={back[which] ?? ''} onChange={(event) => back.choose({ [which]: event.target.value === '' ? null : Number(event.target.value) })}>
                  <option value="">None</option>
                  {back.columns.map(({ at, head }) => (
                    <option key={at} value={at}>
                      {head}
                    </option>
                  ))}
                </select>
              </Row>
            ))}
            {back.others.length > 0 ? (
              <div className="fc-acts fc-ticks">
                {back.others.map(({ at, head }) => (
                  <label key={at} className="share-check w-value">
                    <input type="checkbox" checked={back.figures.has(at)} onChange={(event) => back.tick(at, event.target.checked)} />
                    <Bidi>{head}</Bidi>
                  </label>
                ))}
              </div>
            ) : null}
          </section>
          {back.news.length > 0 ? (
            <ul className="fc-list fc-list--facts" aria-label="Changes">
              {back.news.map((one) => (
                <li key={one.ad.id} className="fc-fact">
                  <span className="fc-fact__said">
                    <span className="fc-fact__name">
                      <Bidi>{one.ad.name}</Bidi>
                    </span>
                    <Bidi className="w-meta">{one.ad.title || 'Untitled'}</Bidi>
                    {one.refused ? <RefusedWords words={one.refused.words} /> : null}
                  </span>
                  <span className="fc-fact__where">
                    <News one={one} />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="w-empty">Nothing in this sheet is new.</p>
          )}
          {back.rest.map(({ label, names }) => (
            <p key={label} className="w-note">
              {label}: {names.map(isolateAuto).join(', ')}
            </p>
          ))}
        </>
      ) : ads.ready ? (
        <>
          <p className="w-empty">{NONE_FOUND}</p>
          <button type="button" className="ed-control" onClick={bring}>
            Choose another…
          </button>
        </>
      ) : null}
    </div>
  )
}
