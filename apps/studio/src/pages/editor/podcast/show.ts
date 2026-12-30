/**
 * THE SHOW'S EPISODES, READ WHOLE (ADR 0238): each with its number, its stage, its length and
 * why it is here, for the table of episodes, its facts in the Inspector and a phone's rows.
 *
 * The episodes themselves are read and changed by `typeViews/heldPages.ts`.
 *
 * What the writer is looking at (the season, the stage, the row) is held here for as long as the
 * studio is open, since the table and the Inspector both read it.
 */
import { useMemo } from 'react'
import { documentPlayableRuntimeMinutes, formatSeconds, runtimeTargetOf, sequenceStepOf, targetWpm, type Format, type StudioDocument } from '@katib/core'
import { cutLengthOf, episodeNumbers, episodeTypeOf, inSeasonOrder, seasonOf, seasonsOf, stageOf, type EpisodeType } from '@katib/core/episodes'
import { formatFor } from '@katib/packs'
import { EPISODE_STAGES } from '@katib/packs/podcast'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { useStudio } from '@/features/session/StudioProvider'
import { useType } from '../typeParts'
import { changed, useHeldPages } from '../typeViews/heldPages'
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

/** Why an episode's chapters cannot be copied or put in the folder. */
export const NOT_READY = 'Chapters need their times from the cut.'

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

export interface Look {
  /** The season shown, `null` for the latest there is. */
  season: number | 'all' | null
  stage: string | null
  selected: string | null
}
const FRESH: Look = { season: null, stage: null, selected: null }
let look: { projectId: string | null; now: Look } = { projectId: null, now: FRESH }

/** Every Format with stages is an episode's, in a podcast. */
const isEpisode = (formatId: string) => formatFor(formatId).stages !== undefined

/* ---- the show -------------------------------------------------------------------------- */

export function useShow() {
  const { documents, activeDocument, activeProject, moveDocument, openDocument } = useStudio()
  const { pace } = usePreferences()
  const acts = useType()?.acts
  const { projectId, openId, pages, ready, change } = useHeldPages(isEpisode)

  const guests = useMemo(() => showGuests({ activeProject, activeDocument, documents }), [activeProject, activeDocument, documents])
  const order = activeProject?.documentIds
  const episodes = useMemo<Episode[]>(() => {
    // Its place in the season counts, whichever folder it is in.
    const own = [...pages].sort((a, b) => (order?.indexOf(a.id) ?? -1) - (order?.indexOf(b.id) ?? -1))
    const numbers = episodeNumbers(own)
    return inSeasonOrder(own).map((doc) => {
      const format = formatFor(doc.formatId)
      const target = runtimeTargetOf(doc)
      // As long as the finished file is, once that is said.
      const seconds = Math.round(cutLengthOf(doc) ?? documentPlayableRuntimeMinutes(doc, targetWpm(target, format, pace), format) * 60)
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
  }, [pages, order, guests, pace])

  const seen = look.projectId === projectId ? look.now : FRESH
  const seasons = seasonsOf(episodes)
  return {
    /** Every episode has been read. */
    ready,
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
