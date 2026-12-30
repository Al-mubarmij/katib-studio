/**
 * Katib core: A SHOW'S EPISODES (ADR 0238 point 10). What an episode says of its place in the
 * show, and the one rule its number is counted by.
 *
 * THE ORDER is the project's own (`Project.documentIds`), the one home the order of documents
 * has, so a drag in the table of episodes is the drag of a document. `sequence.ts` holds the
 * other half a season is planned by: why each one is there.
 *
 * THE NUMBER IS COUNTED, and stored only where counting could not say it:
 *   · The count goes in the season's order and starts at 1 in each season
 *     (`reference/patterns/episodes-in-a-table.md`, element 2: "the episode's number in its
 *     season", which is Apple's own field). A show that counts through its seasons types the
 *     number on a season's first episode.
 *   · A number the writer typed is kept, and the count goes on from it: a show that is at 214
 *     types that once.
 *   · An episode marked published keeps the number it had, wherever it is dragged (`setStage`).
 *   · The count never gives a number another episode of the season holds.
 *   · A trailer and a bonus have none.
 *
 * Every field is absent until used and read through these functions, so a damaged value is
 * never the reason a show will not open. Pure: no clock, no DOM, no I/O. Which stages a show
 * has is the pack's data (`Format.stages`). Fetched with a podcast, never at the start.
 */
import { isYes, pageMark, sameWords, writtenSections, type StudioDocument } from './document'
import { picturesSeen, samePictures } from './pictures'
import { MAX_PLANNED_SECONDS } from './plannedLength'
import type { Format } from './types'

export type EpisodeType = NonNullable<StudioDocument['episodeType']>
type Placed = Pick<StudioDocument, 'id' | 'season' | 'episodeNumber' | 'episodeType'>

/** The largest season or number the studio keeps, so a slipped key cannot make a wide column. */
export const MAX_EPISODE_NUMBER = 99_999

const whole = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= MAX_EPISODE_NUMBER ? value : undefined

/** The season an episode is in: the first, until one is said. */
export const seasonOf = (episode: Pick<StudioDocument, 'season'>): number => whole(episode.season) ?? 1

/** A trailer or a bonus, or null for a full episode. */
export const episodeTypeOf = ({ episodeType }: Pick<StudioDocument, 'episodeType'>): EpisodeType | null =>
  episodeType === 'trailer' || episodeType === 'bonus' ? episodeType : null

/** The number an episode holds, typed or kept; undefined where it is counted. */
export const heldNumberOf = (episode: Placed): number | undefined => (episodeTypeOf(episode) ? undefined : whole(episode.episodeNumber))

/** How long the finished audio file is, in seconds, or none. */
export const cutLengthOf = ({ cutSeconds }: Pick<StudioDocument, 'cutSeconds'>): number | undefined =>
  Number.isFinite(cutSeconds) && cutSeconds! > 0 && cutSeconds! <= MAX_PLANNED_SECONDS ? cutSeconds : undefined

/** The show's seasons, first to last. */
export const seasonsOf = (episodes: readonly Placed[]): number[] => [...new Set(episodes.map(seasonOf))].sort((a, b) => a - b)

/** The episodes season by season, each season in the order given. */
export const inSeasonOrder = <T extends Placed>(episodes: readonly T[]): T[] =>
  episodes
    .map((episode, at) => ({ episode, at }))
    .sort((a, b) => seasonOf(a.episode) - seasonOf(b.episode) || a.at - b.at)
    .map(({ episode }) => episode)

/** Every episode's number in its season, by its id; null for a trailer or a bonus. */
export function episodeNumbers(episodes: readonly Placed[]): Map<string, number | null> {
  const numbers = new Map<string, number | null>()
  for (const season of seasonsOf(episodes)) {
    const inSeason = episodes.filter((episode) => seasonOf(episode) === season)
    const taken = new Set(inSeason.map(heldNumberOf))
    let last = 0
    for (const episode of inSeason) {
      if (episodeTypeOf(episode)) {
        numbers.set(episode.id, null)
        continue
      }
      let number = heldNumberOf(episode)
      if (number === undefined) {
        number = last + 1
        while (taken.has(number)) number += 1
        taken.add(number)
      }
      numbers.set(episode.id, number)
      last = number
    }
  }
  return numbers
}

/** One field set, or taken away with null; the same document where nothing changes. */
function withField<K extends 'season' | 'episodeNumber' | 'episodeType' | 'episodeStage'>(
  doc: StudioDocument,
  field: K,
  value: StudioDocument[K] | null,
): StudioDocument {
  if ((doc[field] ?? null) === value) return doc
  const { [field]: _was, ...rest } = doc
  return (value === null ? rest : { ...rest, [field]: value }) as StudioDocument
}

export const setSeason = (doc: StudioDocument, season: number | null): StudioDocument => withField(doc, 'season', whole(season) ?? null)

export const setEpisodeNumber = (doc: StudioDocument, number: number | null): StudioDocument => withField(doc, 'episodeNumber', whole(number) ?? null)

export const setEpisodeType = (doc: StudioDocument, type: EpisodeType | null): StudioDocument => withField(doc, 'episodeType', type)

type Stages = NonNullable<Format['stages']>
/** What of a document `stageOf` reads: its words and its answers, for a stage that rests on a yes. */
export type Staged = Pick<StudioDocument, 'episodeStage'> & Partial<Pick<StudioDocument, 'sections' | 'comments' | 'finalFor' | 'materials' | 'picture'>>

/** The stage chosen for it, whatever has become of its words: the first of its Format's until one is. */
export const chosenStage = (doc: Pick<StudioDocument, 'episodeStage'>, stages: Stages) => stages.find(({ id }) => id === doc.episodeStage) ?? stages[0]!

/** The page without the parts nobody is asked about. */
const askedOf = (doc: Staged, but: readonly string[]) => ({ ...doc, sections: (doc.sections ?? []).filter(({ role }) => role === undefined || !but.includes(role)) }) as StudioDocument
/** What a stage chosen for the page stands for: its words, and its pictures where it has any. */
const markOf = (doc: StudioDocument): string => [pageMark(doc), ...picturesSeen(doc).map(({ on, key }) => `${on}:${key}`)].join(' ')

/**
 * An episode's stage, or a post's, as it stands. One that `rests` on a yes reads as its `else` once the
 * words or the pictures are none that anybody approved whole, and as itself again once they are back: nothing is written
 * for it, so whoever changes the words, wherever they are, it is so at once. A stage chosen over words
 * that had changed stands for those words (`withStageChosen`), and where nobody has said yes it rests on
 * nothing.
 */
export function stageOf(doc: Staged, stages: Stages) {
  const stage = chosenStage(doc, stages)
  const yeses = stage.rests ? (doc.comments ?? []).filter((comment) => isYes(comment) && comment.verdict!.whole) : []
  if (!stage.rests || yeses.length === 0) return stage
  const { but, else: other } = stage.rests
  const asked = askedOf(doc, but)
  const now = writtenSections(asked)
  const left = new Set((doc.sections ?? []).filter((section) => !asked.sections.includes(section)).map(({ id }) => id))
  const covered = yeses.some(({ verdict }) => {
    const covers = verdict!.covers.filter(({ id }) => !left.has(id))
    return covers.length === now.length && now.every((part) => covers.some((was) => was.id === part.id && sameWords(was, part))) && samePictures(asked, { pictures: verdict!.pictures?.filter(({ on }) => !left.has(on)) })
  })
  return covered || doc.finalFor === markOf(asked) ? stage : (stages.find(({ id }) => id === other) ?? stage)
}

/** The document whose stage somebody has just chosen, seeing its words: one that rests on a yes stands for
 *  these words from now, whichever were approved. */
export function withStageChosen(doc: StudioDocument, stages: Stages): StudioDocument {
  const { finalFor, ...next } = doc
  const stage = chosenStage(next, stages)
  if (stage.rests && stageOf(next, stages) !== stage) return { ...next, finalFor: markOf(askedOf(next, stage.rests.but)) }
  return finalFor === undefined ? doc : next
}

/**
 * Choose an episode's stage. One that `keepsNumber` (Published) keeps the number the episode has
 * now; leaving it lets go of a number the count would give it anyway, so a stage chosen by
 * mistake and put back leaves nothing behind. `episodes` is the show, in its order.
 */
export function setStage(doc: StudioDocument, stageId: string, stages: Stages, episodes: readonly Placed[]): StudioDocument {
  const from = stageOf(doc, stages)
  const to = stages.find(({ id }) => id === stageId)
  if (!to) return doc
  const staged = withField(doc, 'episodeStage', to === stages[0] ? null : to.id)
  if (from === to || !from.keepsNumber === !to.keepsNumber) return staged
  const counted = (as: Placed) => episodeNumbers(episodes.map((episode) => (episode.id === doc.id ? as : episode))).get(doc.id) ?? null
  if (to.keepsNumber) return heldNumberOf(doc) === undefined ? withField(staged, 'episodeNumber', counted(doc)) : staged
  const { episodeNumber: held, ...free } = staged
  return held !== undefined && held === counted(free) ? free : staged
}
