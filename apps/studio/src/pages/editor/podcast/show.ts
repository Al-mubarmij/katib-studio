/**
 * THE SHOW'S EPISODES, READ WHOLE (ADR 0238): each with its number, its stage, its length and
 * why it is here, for the table of episodes, its facts in the Inspector and a phone's rows.
 *
 * The open episode is read as it is on the page; the others are read from where they are kept,
 * and again only when one was saved since. A change to one that is not open shows at once and is
 * saved behind it, one after another, so a number typed fast loses no digit; one that could not
 * be saved goes back to what is kept, and says so.
 *
 * What the writer is looking at (the season, the stage, the row) is held here for as long as the
 * studio is open, since the table and the Inspector both read it.
 */
import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { documentPlayableRuntimeMinutes, formatSeconds, projectIdOf, runtimeTargetOf, sequenceStepOf, targetWpm, type Format, type StudioDocument } from '@katib/core'
import { episodeNumbers, episodeTypeOf, inSeasonOrder, seasonOf, seasonsOf, stageOf, type EpisodeType } from '@katib/core/episodes'
import { formatFor } from '@katib/packs'
import { EPISODE_STAGES } from '@katib/packs/podcast'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { errorNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { useType } from '../typeParts'
import { guestsOn, showGuests, type Guest } from './guest'

export interface Episode {
  id: string
  /** Its title, or "Untitled". */
  title: string
  doc: StudioDocument
  /** Who is on it, but those in the Trash. */
  guests: Guest[]
  season: number
  /** Null for a trailer or a bonus. */
  number: number | null
  type: EpisodeType | null
  stage: NonNullable<Format['stages']>[number]
  /** "49:03", or null while nothing in it has a length. */
  length: string | null
  /** The seconds the column sorts by. */
  seconds: number
  /** "Over by 4:03", where it is longer than its target. */
  over: string | null
  reason: string
}

const EPISODE_TYPES = { trailer: 'Trailer', bonus: 'Bonus' } as const
export const TYPE_CHOICES = [{ id: 'full', label: 'Full' }, ...(['trailer', 'bonus'] as const).map((id) => ({ id, label: EPISODE_TYPES[id] }))]

/** Where there is no number to show. */
export const NONE = '—'

/** What stands where the number does: its number, or what it is. */
export const numberWord = ({ number, type }: Episode): string => (number === null ? EPISODE_TYPES[type!] : String(number))

/** An episode in a line about others: its number, with its season's where the show has several. */
export const nameIn = (episode: Episode, seasons: readonly number[]): string => (seasons.length > 1 && episode.number !== null ? `S${episode.season} E${episode.number}` : numberWord(episode))

/** "4 · Edited · 46:10", or by how much it is over in the length's place. */
export const factsOf = (episode: Episode): string[] => [numberWord(episode), episode.stage.label, episode.over ?? episode.length].filter((fact) => fact !== null)

/** "9 episodes · 2 drafts · 1 recorded", one count for each stage in use. */
export const countsOf = (episodes: readonly Episode[]): string[] => [
  `${episodes.length} ${episodes.length === 1 ? 'episode' : 'episodes'}`,
  ...EPISODE_STAGES.flatMap((stage) => {
    const at = episodes.filter((episode) => episode.stage === stage).length
    return at === 0 ? [] : [`${at} ${stage.count[at === 1 ? 0 : 1]}`]
  }),
]

/* ---- what is kept while the studio is open -------------------------------------------- */

/** The episodes that are not open, by id, each as it was when `at` was its last save. */
const kept = new Map<string, { at: string; doc: StudioDocument | null }>()
/** What is being read, and how many changes are on their way to each. */
const reading = new Map<string, string>()
const saving = new Map<string, number>()

export interface Look {
  /** The season shown, `null` for the latest there is. */
  season: number | 'all' | null
  stage: string | null
  selected: string | null
}
const FRESH: Look = { season: null, stage: null, selected: null }
let look: { projectId: string | null; now: Look } = { projectId: null, now: FRESH }

let turn = 0
const listeners = new Set<() => void>()
const changed = () => {
  turn += 1
  for (const tell of listeners) tell()
}
const listen = (tell: () => void) => {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}

/* ---- the show -------------------------------------------------------------------------- */

export function useShow() {
  const { documents, activeDocument, activeProject, readDocument, changeDocument, moveDocument, openDocument, showNotice } = useStudio()
  const { pace } = usePreferences()
  const acts = useType()?.acts
  const now = useSyncExternalStore(listen, () => turn)
  const projectId = activeProject?.id ?? null
  const order = activeProject?.documentIds
  const openId = activeDocument?.id

  const rows = useMemo(() => {
    const place = (id: string) => (order?.indexOf(id) ?? -1) >>> 0
    return documents
      .filter((doc) => projectIdOf(doc) === projectId && formatFor(doc.formatId).stages)
      .sort((a, b) => place(a.id) - place(b.id))
  }, [documents, order, projectId])

  const stale = rows.filter((row) => row.id !== openId && !saving.has(row.id) && kept.get(row.id)?.at !== row.updatedAt)
  const staleKey = stale.map((row) => `${row.id} ${row.updatedAt}`).join()
  useEffect(() => {
    const fresh = stale.filter((row) => reading.get(row.id) !== row.updatedAt)
    if (fresh.length === 0) return
    for (const row of fresh) reading.set(row.id, row.updatedAt)
    void Promise.all(
      fresh.map(async (row) => {
        const doc = await readDocument(row.id).catch(() => undefined)
        // One that would not load keeps its row, with what the list of documents knows of it.
        if (!saving.has(row.id)) kept.set(row.id, { at: row.updatedAt, doc: doc ?? null })
        if (reading.get(row.id) === row.updatedAt) reading.delete(row.id)
      }),
    ).then(changed)
    // The rows, as they were last saved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staleKey, now])

  const guests = useMemo(() => showGuests({ activeProject, activeDocument, documents }), [activeProject, activeDocument, documents])
  const episodes = useMemo<Episode[]>(() => {
    const docs = rows.map((row): StudioDocument => (row.id === openId ? activeDocument! : (kept.get(row.id)?.doc ?? ({ ...row, sections: [] } as unknown as StudioDocument))))
    const numbers = episodeNumbers(docs)
    return inSeasonOrder(docs).map((doc) => {
      const format = formatFor(doc.formatId)
      const target = runtimeTargetOf(doc)
      const seconds = Math.round(documentPlayableRuntimeMinutes(doc, targetWpm(target, format, pace), format) * 60)
      const past = target ? seconds - target.minutes * 60 : 0
      return {
        id: doc.id,
        title: doc.title.trim() || 'Untitled',
        doc,
        guests: guestsOn(doc, guests),
        season: seasonOf(doc),
        number: numbers.get(doc.id) ?? null,
        type: episodeTypeOf(doc),
        stage: stageOf(doc, EPISODE_STAGES),
        length: seconds > 0 ? formatSeconds(seconds) : null,
        seconds,
        over: past > 0 ? `Over by ${formatSeconds(past)}` : null,
        reason: sequenceStepOf(doc)?.reason ?? '',
      }
    })
    // `now` says an episode that is not open was read or changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, guests, activeDocument, openId, pace, now])

  /** Change one episode, open or not. `key` joins one field's typing into one step of Undo. */
  const change = (id: string, edit: (doc: StudioDocument) => StudioDocument, key?: string) => {
    if (id === openId) return void changeDocument(id, edit, key && `${key}:${id}`)
    const held = kept.get(id)
    const next = held?.doc && edit(held.doc)
    if (!held || !next || next === held.doc) return
    kept.set(id, { ...held, doc: next })
    saving.set(id, (saving.get(id) ?? 0) + 1)
    changed()
    void changeDocument(id, edit).then((done) => {
      const left = (saving.get(id) ?? 1) - 1
      if (left > 0) saving.set(id, left)
      else saving.delete(id)
      if (!done) {
        kept.delete(id)
        showNotice(errorNotice('Sorry, that could not be changed.'))
      }
      changed()
    })
  }

  const seen = look.projectId === projectId ? look.now : FRESH
  const seasons = seasonsOf(episodes)
  return {
    /** Every episode has been read. */
    ready: rows.every((row) => row.id === openId || kept.has(row.id)),
    episodes,
    seasons,
    season: seen.season === 'all' || (seen.season !== null && seasons.includes(seen.season)) ? seen.season : (seasons.at(-1) ?? 1),
    stage: seen.stage,
    /** The episode the Inspector describes: the row pressed, else the one last open. */
    selected: episodes.find(({ id }) => id === seen.selected) ?? episodes.find(({ id }) => id === openId) ?? null,
    see: (next: Partial<Look>) => {
      look = { projectId, now: { ...seen, ...next } }
      changed()
    },
    change,
    move: moveDocument,
    open: (id: string) => {
      if (id === openId) acts?.showView(null)
      else void openDocument(id)
    },
  }
}

export type Show = ReturnType<typeof useShow>

/** The rows in view: the season chosen, then the stage. */
export const inView = ({ episodes, season, stage }: Show): Episode[] =>
  episodes.filter((episode) => (season === 'all' || episode.season === season) && (stage === null || episode.stage.id === stage))
