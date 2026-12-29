/**
 * ADS ON A PHONE (ADR 0259 point 9): the list, the refused first, and an ad as a screen of its own with what came
 * back of it; and the sheet that came back as a screen, its Keep in the bar.
 *
 * Precedent: `reference/patterns/an-ad-sheet-out-and-back.md`, in the forms of
 * `reference/patterns/the-instruments-on-a-phone.md`.
 */
import { Fragment, useRef, useState } from 'react'
import { Bidi } from '@katib/ui'
import { CreateButton } from '@/pages/phone/CreateButton'
import { ChoiceRow, FactRow, OptionList, PhoneField, SwitchRow } from '@/shared/phone/controls'
import { Facts as Joined, FactsDot, ListGroup, ListRow, ownDirection, PlainList } from '@/shared/phone/rows'
import { Sheet } from '@/shared/phone/Sheet'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useSomePages, useWrites } from '@/shared/projectLimit'
import { DAY_AND_YEAR, when } from '@/shared/when'
import { EmptyLine, InstrumentScreen, PlainHeading } from '../deliverables/phoneInstrument'
import { useHeldText } from '../facts/heldText'
import { useType } from '../typeParts'
import { bringSheet, pickAd, useAdsHere, type SheetHere } from './adsHere'
import { News, RefusedWords } from './SheetBack'
import { factsOfAd, refusedAs, textsByKind, useAds, type AdRow, type Ads } from './useAds'
import { NONE_FOUND, useSheetBack } from './useSheetBack'
import '../facts/facts.css'

export function PhoneAds({ back }: { back: TopBarBack }) {
  const ads = useAds()
  const { ad, sheet } = useAdsHere()
  const acts = useType()!.acts
  const bring = () => bringSheet(acts)
  if (sheet?.projectId === ads.projectId) return <PhoneSheetBack sheet={sheet} ads={ads} />
  const open = ads.rows.find((row) => row.ad.id === ad)
  if (open) return <AdScreen key={open.ad.id} row={open} ads={ads} />
  return (
    <InstrumentScreen title="Ads" back={back} helpTopic="ads">
      {ads.rows.length === 0 ? (
        ads.ready ? <EmptyLine>No ads yet.</EmptyLine> : null
      ) : (
        <PlainList label="Ads">
          {ads.rows.map((row) => (
            <ListRow
              key={row.ad.id}
              className="fc-phone-row"
              title={row.ad.title || 'Untitled'}
              titleWraps
              detail={
                <>
                  {row.refused ? <Bidi className="fc-phone-words">{refusedAs(row.refused.why)}</Bidi> : null}
                  {/* The row has two lines for them; the rest is in the ad. */}
                  {textsByKind(row.ad).slice(0, row.refused ? 1 : 2).map(({ label, words }) => (
                    <span key={label} className="fc-phone-words" {...ownDirection(words.join(' '))}>
                      {words.map((one, at) => (
                        <Fragment key={at}>
                          {at > 0 ? <FactsDot /> : null}
                          {one}
                        </Fragment>
                      ))}
                    </span>
                  ))}
                </>
              }
              detailWraps
              extra={<Joined facts={[...factsOfAd(row), ...row.figures.map(({ label, said }) => `${label} ${said}`)]} />}
              chevron
              onPress={() => pickAd(row.ad.id)}
            />
          ))}
        </PlainList>
      )}
      {ads.rows.length > 0 ? <CreateButton label="Bring in a sheet" onPress={bring} /> : null}
    </InstrumentScreen>
  )
}

function AdScreen({ row, ads }: { row: AdRow; ads: Ads }) {
  const acts = useType()!.acts
  return (
    <InstrumentScreen title={row.ad.title || 'Untitled'} back={{ accessibleName: 'Back to Ads', onBack: () => pickAd(null) }} helpTopic="ads" pushed>
      <ListGroup>
        <ListRow title="Open" tone="act" onPress={() => acts.goToSection(row.ad.page, '')} />
      </ListGroup>
      {row.out.length > 0 ? (
        <ListGroup>
          <FactRow label="Status" value={row.out.join(' · ')} />
        </ListGroup>
      ) : null}
      <PhoneAdRows row={row} ads={ads} />
    </InstrumentScreen>
  )
}

function Field({ label, value, onKeep, multiline }: { label: string; value: string; onKeep: (text: string) => void; multiline?: boolean }) {
  const text = useHeldText(value, onKeep)
  const ref = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  return <PhoneField label={label} inputRef={ref} multiline={multiline} enterKeyHint={multiline ? 'enter' : 'done'} value={text.value} onChange={text.type} onBlur={text.settle} onReturn={multiline ? undefined : () => ref.current?.blur()} />
}

/** What is known of an ad: on its own screen here, and in Properties while it is open. */
export function PhoneAdRows({ row: { ad, name, refused, refusals, figures }, ads, heading }: { row: AdRow; ads: Ads; heading?: string }) {
  const edits = useWrites()
  const [adding, setAdding] = useState<{ label: string; said: string } | null>(null)
  const leadsTo = <Field label="Leads to" value={ad.leadsTo} onKeep={(text) => ads.leadsTo(ad, text)} />
  // What came back of it is the project's, and not on their device (C9-12).
  if (useSomePages()) return <div className="phone-fields">{leadsTo}</div>
  return (
    <>
      <ListGroup heading={heading}>
        {name ? <FactRow label="Name" value={name} /> : null}
        <SwitchRow label="Refused" checked={refused !== null} onChange={(on) => ads.refuse(ad, on)} />
      </ListGroup>
      <div className="phone-fields">
        {refused ? <Field key={refused.at} label="Reason" multiline value={refused.why} onKeep={(text) => ads.why(ad, text)} /> : null}
        {leadsTo}
        {figures.map(({ label, said }) => (
          <Field key={label} label={label} value={said} onKeep={(text) => ads.figure(ad, label, text)} />
        ))}
      </div>
      <ListGroup>
        <ListRow title="Add a figure" tone="act" writes haspopup="dialog" onPress={() => setAdding({ label: '', said: '' })} />
      </ListGroup>
      {refusals.length > 0 ? (
        <ListGroup heading="Refused words">
          {refusals.map(({ at, words, why }) => (
            <ListRow key={at} className="fc-phone-row" title={<span className="fc-fact__said"><RefusedWords words={words} /></span>} titleWraps detail={when(at, DAY_AND_YEAR)} extra={why ? <Bidi>{why}</Bidi> : undefined} />
          ))}
        </ListGroup>
      ) : null}
      <Sheet
        open={adding !== null}
        onClose={() => setAdding(null)}
        title="Add a figure"
        close={null}
        cancel={() => setAdding(null)}
        holdOnSwipe={!!adding?.said.trim()}
        act={{
          label: 'Add',
          disabled: edits.limit !== null || !adding?.label.trim() || !adding.said.trim(),
          onAct: () => {
            ads.figure(ad, adding!.label.trim(), adding!.said.trim())
            setAdding(null)
          },
        }}
      >
        <div className="phone-fields">
          <PhoneField label="Name" placeholder="Cost" enterKeyHint="next" value={adding?.label ?? ''} onChange={(label) => setAdding((now) => now && { ...now, label })} />
          <PhoneField label="Figure" enterKeyHint="done" value={adding?.said ?? ''} onChange={(said) => setAdding((now) => now && { ...now, said })} />
        </div>
      </Sheet>
    </>
  )
}

const COLUMNS = { status: 'Status', reason: 'Reason' }
function PhoneSheetBack({ sheet, ads }: { sheet: SheetHere; ads: Ads }) {
  const back = useSheetBack(sheet, ads)
  const edits = useWrites()
  const acts = useType()!.acts
  const bring = () => bringSheet(acts)
  const [choosing, setChoosing] = useState<keyof typeof COLUMNS | null>(null)
  const head = (at: number | null) => back.columns.find((one) => one.at === at)?.head ?? 'None'
  return (
    <InstrumentScreen
      title={sheet.name}
      back={{ accessibleName: 'Back to Ads', onBack: back.leave }}
      helpTopic="ads"
      pushed
      primary={back.news.length > 0 ? { label: 'Keep', disabled: edits.limit !== null, onPress: back.keep } : undefined}
    >
      {back.read ? (
        <>
          <PlainHeading>Changes</PlainHeading>
          {back.news.length > 0 ? (
            <PlainList label="Changes">
              {back.news.map((one) => (
                <ListRow
                  key={one.ad.id}
                  className="fc-phone-row"
                  title={one.ad.name}
                  detail={one.ad.title || 'Untitled'}
                  detailWraps
                  extra={
                    <span className="fc-fact__said">
                      <News one={one} />
                    </span>
                  }
                />
              ))}
            </PlainList>
          ) : (
            <EmptyLine>Nothing in this sheet is new.</EmptyLine>
          )}
          {back.rest.map(({ label, names }) => (
            <ListGroup key={label} heading={label}>
              {names.map((name) => (
                <ListRow key={name} title={name} />
              ))}
            </ListGroup>
          ))}
          <ListGroup heading="Columns">
            <ChoiceRow label="Status" answer={head(back.status)} onPress={() => setChoosing('status')} />
            <ChoiceRow label="Reason" answer={head(back.reason)} onPress={() => setChoosing('reason')} />
            {back.others.map(({ at, head: label }) => (
              <SwitchRow key={at} label={label} checked={back.figures.has(at)} onChange={(on) => back.tick(at, on)} />
            ))}
          </ListGroup>
        </>
      ) : ads.ready ? (
        <>
          <EmptyLine>{NONE_FOUND}</EmptyLine>
          <ListGroup>
            <ListRow title="Choose another…" tone="act" onPress={bring} />
          </ListGroup>
        </>
      ) : null}
      <Sheet open={choosing !== null} onClose={() => setChoosing(null)} title={choosing ? COLUMNS[choosing] : ''}>
        <OptionList
          legend={choosing ? COLUMNS[choosing] : ''}
          options={[{ id: '', label: 'None' }, ...back.columns.map(({ at, head: label }) => ({ id: String(at), label }))]}
          value={String((choosing && back[choosing]) ?? '')}
          onChoose={(at, how) => {
            back.choose({ [choosing!]: at === '' ? null : Number(at) })
            if (how === 'tap') setChoosing(null)
          }}
        />
      </Sheet>
    </InstrumentScreen>
  )
}
