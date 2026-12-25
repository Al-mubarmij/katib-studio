/**
 * EPISODES ON A PHONE (ADR 0238; the phone design's Part 5): the season on a screen of its own,
 * under the project screen's All episodes. A tap opens an episode, a held
 * press its menu, and Edit gives each row the handle the Outline's rows have. An episode's facts
 * are in its Properties.
 *
 * Precedent: `reference/patterns/episodes-in-a-table.md` (a phone's rows), in the form of the
 * Outline on a phone (`OutlineSheet.tsx`).
 */
import { useRef, useState } from 'react'
import { EPISODE_STAGES } from '@katib/packs/podcast'
import { cn } from '@katib/ui'
import { ChevronDownIcon } from '@/shared/icons'
import { useRowReorder } from '@/shared/phone/rowReorder'
import { Facts, PlainList } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { ContextMenu } from '../ContextMenu'
import { EmptyLine, InstrumentScreen, PlainHeading } from '../deliverables/phoneInstrument'
import type { MenuBarItem } from '../MenuBar'
import { episodeMenu } from './episodeMenu'
import { OrderRow } from './OrderRow'
import { countsOf, factsOf, inView, useShow, type Episode, type Show } from './show'
import './podcast.css'

export function PhoneEpisodes({ back }: { back: TopBarBack }) {
  const show = useShow()
  const edits = useWrites()
  const { ready, episodes, seasons, season, stage, see } = show
  const [editing, setEditing] = useState(false)
  const shown = inView(show)
  const canOrder = shown.length > 1

  return (
    <InstrumentScreen
      title="Episodes"
      back={back}
      helpTopic="podcast"
      primary={canOrder ? { label: editing ? 'Done' : 'Edit', onPress: () => setEditing(!editing), ...(edits.limit ? { disabled: true, reason: edits.limit } : {}) } : undefined}
    >
      {ready && episodes.length > 0 ? (
        <>
          <div className="ep-phone__pickers">
            {seasons.length > 1 ? (
              <Picker
                label="Season"
                value={season === 'all' ? 'All seasons' : `Season ${season}`}
                rows={[...seasons.map((one) => ({ id: String(one), label: `Season ${one}` })), { id: 'all', label: 'All seasons' }]}
                onChoose={(id) => see({ season: id === 'all' ? 'all' : Number(id) })}
              />
            ) : null}
            <Picker
              label="Stage"
              value={EPISODE_STAGES.find(({ id }) => id === stage)?.label ?? 'All stages'}
              rows={[{ id: '', label: 'All stages' }, ...EPISODE_STAGES]}
              onChoose={(id) => see({ stage: id || null })}
            />
          </div>
          <p className="w-meta ep-phone__counts">
            <Facts facts={countsOf(episodes.filter((episode) => season === 'all' || episode.season === season))} />
          </p>
        </>
      ) : null}
      {ready && shown.length === 0 ? <EmptyLine>{episodes.length === 0 ? 'No episodes yet.' : 'No episodes at this stage.'}</EmptyLine> : null}
      {ready
        ? (season === 'all' ? seasons : [season]).map((one) => (
            <Season key={one} show={show} name={season === 'all' && seasons.length > 1 ? `Season ${one}` : null} rows={shown.filter((episode) => episode.season === one)} editing={editing && canOrder} />
          ))
        : null}
    </InstrumentScreen>
  )
}

function Picker({ label, value, rows, onChoose }: { label: string; value: string; rows: readonly { id: string; label: string }[]; onChoose: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const [button, setButton] = useState<HTMLButtonElement | null>(null)
  const items: MenuBarItem[] = rows.map((row) => ({ kind: 'action', id: `ep-${label}-${row.id}`, label: row.label, checked: row.label === value, run: () => onChoose(row.id) }))
  return (
    <>
      <button ref={setButton} type="button" className="ep-phone__picker" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {value}
        <ChevronDownIcon size={18} />
      </button>
      {open ? <ContextMenu label={label} items={items} x={0} y={0} anchor={button} onClose={() => setOpen(false)} /> : null}
    </>
  )
}

function Season({ show, name, rows, editing }: { show: Show; name: string | null; rows: Episode[]; editing: boolean }) {
  const edits = useWrites()
  const list = useRef<HTMLDivElement>(null)
  const [held, setHeld] = useState<{ episode: Episode; row: HTMLElement } | null>(null)
  const reorder = useRowReorder({ rows, listRef: list, onMove: show.move, scroller: () => document.scrollingElement })
  const { drag } = reorder
  if (rows.length === 0) return null
  return (
    <div ref={list} className={cn(drag && 'is-dragging')}>
      {name ? <PlainHeading>{name}</PlainHeading> : null}
      <PlainList label={name ?? 'Episodes'}>
        {rows.map((episode, index) => (
          <OrderRow
            key={episode.id}
            id={episode.id}
            name={episode.title}
            index={index}
            count={rows.length}
            reorder={reorder}
            editing={editing}
            onHold={(row) => setHeld({ episode, row })}
            title={episode.title}
            detail={<Facts facts={factsOf(episode)} />}
            chevron
            onPress={() => show.open(episode.id)}
          />
        ))}
      </PlainList>
      <p className="w-visually-hidden" aria-live="polite">
        {reorder.said}
      </p>
      {held ? <ContextMenu label={held.episode.title} items={episodeMenu(show, held.episode, rows, edits)} x={0} y={0} lift={held.row} onClose={() => setHeld(null)} /> : null}
    </div>
  )
}
