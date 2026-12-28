/**
 * FIND IN PROJECT ON A PHONE (ADR 0258 point 13): a screen with the search over its list. A tap ticks a
 * place, and the arrow after it goes there; a place that is out has no box, and a tap goes to it. The two
 * acts are the bar at the foot, and the new words are typed in a sheet, with each way a number is
 * written under them. A cut opens whole, with the page it came from and the act that puts it back or into
 * the writing at the foot, the form a material's words have.
 *
 * Precedent: `reference/patterns/words-found-across-the-project.md`, in the forms of
 * `reference/patterns/the-instruments-on-a-phone.md` and `reference/patterns/search-on-a-phone.md`.
 */
import { useState } from 'react'
import { Bidi, autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ChevronRightIcon } from '@/shared/icons'
import { PhoneField } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { useHistoryLayer } from '@/shared/phone/historyStack'
import { Facts, ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { SearchBand } from '@/shared/phone/SearchBand'
import { Sheet } from '@/shared/phone/Sheet'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { splitBody } from '../canvas/sync'
import { EmptyLine, InstrumentScreen, PlainHeading } from '../deliverables/phoneInstrument'
import { useType } from '../typeParts'
import { Picker } from '../typeViews/Picker'
import { usePutCut } from './cuts'
import { goToPlace } from './goToPlace'
import { Line } from './Line'
import type { PlaceRow } from './placeRows'
import { useCopyAgain, Writings } from './shared'
import { useDrawn } from '../typeViews/useDrawn'
import { useFind, type Find } from './useFind'
import './find.css'

const NOTHING = 'Tick a place first.'

export function PhoneFind({ back }: { back: TopBarBack }) {
  const find = useFind()
  const { limit } = useWrites()
  const { dismissNotice } = useStudio()
  const acts = useType()?.acts
  const copy = useCopyAgain(find)
  /** The new words as they were when the sheet opened, which Cancel goes back to. */
  const [replacing, setReplacing] = useState<Pick<Find, 'to' | 'said'> | null>(null)
  const [drawn, more] = useDrawn(find.typed)
  /** The cut that shows whole, by its place. */
  const [whole, setWhole] = useState<PlaceRow | null>(null)
  useHistoryLayer(whole !== null, () => setWhole(null))
  const putCut = usePutCut(acts)
  const go = ({ place }: PlaceRow) => acts && goToPlace(acts, place, find.pageOf(place.pageId))
  const open = () => {
    // What the last act said stands at the foot, where the new words are typed.
    dismissNotice()
    setReplacing({ to: find.to, said: find.said })
  }
  const cancel = () => {
    if (replacing) find.see(replacing)
    setReplacing(null)
  }
  const tickable = find.rows.some(({ can }) => can)

  const cut = whole && find.cutOf(whole.place)
  if (cut) {
    const { label, put } = putCut(cut)
    return (
      <InstrumentScreen title={whole.name} back={{ accessibleName: 'Back to Find in project', onBack: () => setWhole(null) }} helpTopic="find-in-project">
        <div className="fp-phone-cut">
          {splitBody(cut.section.body)
            .filter(({ text }) => text.trim() !== '')
            .map(({ text }, at) => (
              <p key={at} {...autoDir(text)}>
                {text}
              </p>
            ))}
        </div>
        <ListGroup>
          <ListRow title={whole.facts[0]} detail={whole.facts[1]} chevron onPress={() => go(whole)} />
        </ListGroup>
        <DockedToolbar label={whole.name} end={{ label, onPress: put, disabled: limit !== null, reason: limit ?? undefined }} />
      </InstrumentScreen>
    )
  }

  let left = drawn
  return (
    <InstrumentScreen title="Find in project" back={back} helpTopic="find-in-project">
      <SearchBand label="Find" placeholder="Find" value={find.typed} onChange={find.type} />
      <div className="tv-phone__pickers">
        <Picker label="Look in" value={find.scopes.find(({ id }) => id === find.scope)!.label} rows={find.scopes} onChoose={(scope) => find.see({ scope })} />
      </div>
      <p className="w-meta tv-phone__counts" role="status">
        {find.count}
      </p>
      {find.again.length > 0 ? (
        <section aria-label="To make again">
          <PlainHeading>To make again</PlainHeading>
          <PlainList label="To make again">
            {find.again.map((row) => (
              <ListRow key={row.place.id} className="fp-phone-row" title={row.name} detail={row.place.line} detailWraps extra={<Under row={row} />} chevron onPress={() => go(row)} />
            ))}
            <ListRow title="Copy" tone="act" onPress={() => void copy()} />
          </PlainList>
        </section>
      ) : null}
      {find.count !== null && find.rows.length === 0 && find.again.length === 0 ? <EmptyLine>No places found.</EmptyLine> : null}
      {find.groups.map((group) => {
        const rows = group.rows.slice(0, Math.max(0, left))
        left -= group.rows.length
        return rows.length === 0 ? null : (
          <section key={group.id} aria-label={group.name}>
            <PlainHeading>{group.typed ? <Bidi>{group.name}</Bidi> : group.name}</PlainHeading>
            <PlainList label={group.name}>
              {rows.map((row) => {
                const { place, can, name } = row
                const ticked = can && find.isTicked(place)
                return (
                  <ListRow
                    key={place.id}
                    className="fp-phone-row"
                    title={name}
                    detail={<Line place={place} put={ticked ? find.put(place) : null} />}
                    detailText={place.line}
                    detailWraps
                    extra={<Under row={row} />}
                    checked={can ? ticked : undefined}
                    checkAt="leading"
                    onPress={() => (can && limit === null ? find.tick([place], !ticked) : find.cutOf(place) ? setWhole(row) : go(row))}
                    trailing={
                      can && limit === null ? (
                        <button type="button" className="fp-phone-go" aria-label={`Open “${name}”`} onClick={() => go(row)}>
                          <ChevronRightIcon size={18} />
                        </button>
                      ) : undefined
                    }
                    chevron={!can || limit !== null}
                  />
                )
              })}
            </PlainList>
          </section>
        )
      })}
      {left < 0 ? <div ref={more} className="fp-more" /> : null}
      {tickable ? (
        <DockedToolbar
          label="Find in project"
          start={
            find.holds
              ? { label: find.toHold > 0 ? `Put ${find.toHold} on hold` : 'Put on hold', onPress: find.hold, disabled: limit !== null || find.toHold === 0, reason: limit ?? NOTHING }
              : undefined
          }
          end={{ label: 'Replace…', onPress: open, disabled: limit !== null || !find.rows.some(({ place, can }) => can && find.isTicked(place)), reason: limit ?? NOTHING }}
        />
      ) : null}
      <Sheet
        open={replacing !== null}
        onClose={cancel}
        title="Replace"
        heading={false}
        close={null}
        cancel={cancel}
        holdOnSwipe={find.to.trim() !== ''}
        act={{
          label: 'Replace',
          disabled: find.replacing === 0,
          onAct: () => {
            find.replace()
            setReplacing(null)
          },
        }}
      >
        <PhoneField label="Replace with" enterKeyHint="done" value={find.to} onChange={(to) => find.see({ to })} />
        <Writings find={find} />
      </Sheet>
    </InstrumentScreen>
  )
}

/** Under the words: what they are, and who makes them again, before the facts of their page. */
function Under({ row: { where, row, by, made, facts } }: { row: PlaceRow }) {
  const at = [[where, row].filter(Boolean).join(', '), by].filter((one): one is string => Boolean(one))
  if (!made) return <Facts facts={[...at, ...facts]} />
  return (
    <>
      <span className="fp-made fp-phone-made">
        <Facts facts={at} />
      </span>
      <Facts facts={facts} />
    </>
  )
}
