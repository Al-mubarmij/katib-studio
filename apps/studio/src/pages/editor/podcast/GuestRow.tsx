/**
 * GUEST, IN AN EPISODE'S ROWS (ADR 0238 P-2b): who is on it, chosen from the show's guests or a new
 * one, and the way to each one's page. A guest's own page lists the episodes they are in, the newest
 * first. The Inspector and a phone's Properties have both.
 *
 * Precedent: `reference/patterns/a-guests-sheet.md`; on a phone
 * `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { setGuest } from '@katib/core/guests'
import { Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ChevronDownIcon } from '@/shared/icons'
import { FactRow } from '@/shared/phone/controls'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { useKebabMenu } from '@/shared/overflowCollapse'
import { useWrites } from '@/shared/projectLimit'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import { useType, type TypePage } from '../typeParts'
import { newGuest, showGuests } from './guest'
import { GuestNames } from './GuestNames'
import { nameIn, useShow, type Episode, type Show } from './show'
import './guest.css'

type Push = (page: TypePage) => void
const CHOOSE = 'Choose a guest'
const NEW = 'New guest'

/** Every guest of the show, whether they are on this episode, and what may be done. */
function useGuests(show: Show, episode: Episode | undefined) {
  const studio = useStudio()
  const acts = useType()?.acts
  return {
    all: showGuests(studio),
    on: (id: string) => episode?.guests.some((guest) => guest.id === id) === true,
    set: (id: string, on: boolean) => episode && show.change(episode.id, (doc) => setGuest(doc, id, on)),
    open: (id: string) => void studio.openDocument(id),
    add: () => acts && episode && void newGuest(studio, acts, episode.id),
  }
}

export function GuestRow({ show, episode, push }: { show: Show; episode: Episode; push?: Push }) {
  return push ? (
    <ListRow title="Guest" value={episode.guests.length > 0 ? <GuestNames guests={episode.guests} /> : CHOOSE} chevron onPress={() => push({ title: 'Guest', Page: () => <GuestsPage id={episode.id} /> })} />
  ) : (
    <DeskGuest show={show} episode={episode} />
  )
}

function DeskGuest({ show, episode }: { show: Show; episode: Episode }) {
  const edits = useWrites()
  const menu = useKebabMenu(true)
  const { all, on, set, open, add } = useGuests(show, episode)
  const items: MenuBarItem[] = [
    ...all.map(({ id, name }) => edits.row({ kind: 'action', id: `guest.${id}`, label: name, checked: on(id), run: () => set(id, !on(id)) })),
    ...(all.length > 0 ? [{ kind: 'separator', id: 'guest.open-break' } as const] : []),
    ...episode.guests.map(({ id, name }): MenuBarItem => ({ kind: 'action', id: `guest.open.${id}`, label: `Open “${name}”`, run: () => open(id) })),
    edits.row({ kind: 'action', id: 'guest.new', label: NEW, run: add }),
  ]
  return (
    <div className="ed-insp-row">
      <span className="w-label ed-insp-key">Guest</span>
      <button type="button" ref={menu.buttonRef} className="ed-control ep-choose ep-guest" aria-haspopup="menu" aria-expanded={menu.at !== null} onMouseDown={menu.onKebabMouseDown} onClick={menu.onKebabClick}>
        <span className="ep-guest__names">{episode.guests.length > 0 ? <GuestNames guests={episode.guests} /> : CHOOSE}</span>
        <ChevronDownIcon size={14} />
      </button>
      {menu.at ? <ContextMenu key={`${menu.at.x}-${menu.at.y}`} label="Guest" items={items} x={menu.at.x} y={menu.at.y} onClose={menu.close} /> : null}
    </div>
  )
}

/** The list a phone's row pushes: a tick for each, then their pages. */
function GuestsPage({ id }: { id: string }) {
  const show = useShow()
  const episode = show.episodes.find((one) => one.id === id)
  const { all, on, set, open, add } = useGuests(show, episode)
  if (!episode) return null
  return (
    <>
      <ListGroup>
        {all.map((guest) => (
          <ListRow key={guest.id} title={guest.name} checked={on(guest.id)} writes onPress={() => set(guest.id, !on(guest.id))} />
        ))}
        <ListRow title={NEW} tone="act" writes onPress={add} />
      </ListGroup>
      {episode.guests.length > 0 ? (
        <ListGroup>
          {episode.guests.map((guest) => (
            <ListRow key={guest.id} title={`Open “${guest.name}”`} tone="act" onPress={() => open(guest.id)} />
          ))}
        </ListGroup>
      ) : null}
    </>
  )
}

/* ---- On a guest's own page --------------------------------------------------------------- */

const EPISODES = 'Episodes'

/** The episodes a guest is in, the newest first, each named "S2 E7" or "7". */
function useEpisodesOf(guestId: string) {
  const { ready, episodes, seasons, open } = useShow()
  const theirs = episodes.filter(({ guests }) => guests.some(({ id }) => id === guestId)).reverse()
  return { ready, open, theirs: theirs.map((episode) => ({ id: episode.id, title: episode.title, name: nameIn(episode, seasons) })) }
}

export function GuestEpisodes({ id, push }: { id: string; push?: Push }) {
  const { ready, theirs, open } = useEpisodesOf(id)
  if (!ready) return null
  if (push)
    return theirs.length === 0 ? (
      <FactRow label={EPISODES} value={0} />
    ) : (
      <ListRow title={EPISODES} value={theirs.length} chevron onPress={() => push({ title: EPISODES, Page: () => <EpisodesPage id={id} /> })} />
    )
  return (
    <div className="ed-insp-row ep-in">
      <span className="w-label ed-insp-key">{EPISODES}</span>
      {theirs.length === 0 ? (
        <span className="w-value ed-insp-val">0</span>
      ) : (
        <ul className="ep-in__list">
          {theirs.map(({ id: episode, title, name }) => (
            <li key={episode}>
              <button type="button" className="ed-link" onClick={() => open(episode)}>
                {name} · <Bidi>{title}</Bidi>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function EpisodesPage({ id }: { id: string }) {
  const { theirs, open } = useEpisodesOf(id)
  return (
    <ListGroup>
      {theirs.map(({ id: episode, title, name }) => (
        <ListRow key={episode} title={title} detail={name} chevron onPress={() => open(episode)} />
      ))}
    </ListGroup>
  )
}
