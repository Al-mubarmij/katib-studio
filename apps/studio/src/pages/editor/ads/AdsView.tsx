/**
 * ADS (ADR 0259 point 9), the row under Calendar: every ad of the project with its words, and beside them
 * whether it was refused and why, and what it cost and sold as it was typed or as a sheet had it. The refused
 * stand first. Nothing is added up, put in an order by its figures, or coloured (ADR 0004). What is known of
 * the one that is pressed is the Inspector's (`AdFacts.tsx`). A sheet that came back is read over the list
 * until it is kept or left (`SheetBack.tsx`).
 *
 * Precedent: `reference/patterns/an-ad-sheet-out-and-back.md`.
 */
import { lazy, Suspense } from 'react'
import { Bidi, sideOf, Words } from '@katib/ui'
import { Facts as Joined } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { useType } from '../typeParts'
import { bringSheet, pickAd, useAdsHere } from './adsHere'
import { factsOfAd, refusedAs, textsByKind, useAds } from './useAds'
import '../typeViews/typeViews.css'
import '../facts/facts.css'

const PhoneAds = lazy(() => import('./PhoneAds').then((m) => ({ default: m.PhoneAds })))
const SheetBack = lazy(() => import('./SheetBack').then((m) => ({ default: m.SheetBack })))

export function AdsView({ phone }: { phone: { back: TopBarBack } }) {
  return useCompactShell() ? (
    <Suspense fallback={null}>
      <PhoneAds back={phone.back} />
    </Suspense>
  ) : (
    <DeskAds />
  )
}

function DeskAds() {
  const ads = useAds()
  const { ad: open, sheet } = useAdsHere()
  const edits = useWrites()
  const acts = useType()!.acts
  const bring = () => bringSheet(acts)
  if (sheet?.projectId === ads.projectId)
    return (
      <Suspense fallback={null}>
        <SheetBack sheet={sheet} ads={ads} />
      </Suspense>
    )
  return (
    <div className="tv-view fc-view">
      <header className="tv-head">
        <h1 className="w-page-title tv-title">Ads</h1>
        {ads.rows.length > 0 ? (
          <button type="button" className="ed-control" {...edits.press(bring)}>
            Bring in a sheet…
          </button>
        ) : null}
      </header>
      {ads.rows.length === 0 ? (
        ads.ready ? <p className="w-empty">No ads yet.</p> : null
      ) : (
        <ul className="fc-list fc-list--facts" aria-label="Ads">
          {ads.rows.map((row) => (
            <li key={row.ad.id}>
              <button type="button" className="fc-fact" aria-pressed={row.ad.id === open} onClick={() => pickAd(row.ad.id)}>
                <span className="fc-fact__said" dir={sideOf(textsByKind(row.ad).flatMap(({ words }) => words))}>
                  <span className="fc-fact__name">
                    <Bidi>{row.ad.title || 'Untitled'}</Bidi>
                  </span>
                  <span className="w-meta">
                    <Joined facts={factsOfAd(row)} />
                  </span>
                  {textsByKind(row.ad).map(({ label, words, dir }) => (
                    <span key={label} className="fc-fact__words fc-says" dir={dir}>
                      <Joined facts={words} />
                    </span>
                  ))}
                </span>
                <span className="fc-fact__where w-meta">
                  {row.refused ? <Words className="w-value">{refusedAs(row.refused.why)}</Words> : null}
                  {row.figures.map(({ label, said }) => (
                    <span key={label}>
                      <Bidi>{label}</Bidi> <Words className="w-value">{said}</Words>
                    </span>
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
