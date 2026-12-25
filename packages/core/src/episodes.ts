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
import type { StudioDocument } from './document'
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

/** An episode's stage: the first of its Format's until one is chosen. */
export const stageOf = (episode: Pick<StudioDocument, 'episodeStage'>, stages: NonNullable<Format['stages']>) =>
  stages.find(({ id }) => id === episode.episodeStage) ?? stages[0]!

/**
 * Choose an episode's stage. One that `keepsNumber` (Published) keeps the number the episode has
 * now; leaving it lets go of a number the count would give it anyway, so a stage chosen by
 * mistake and put back leaves nothing behind. `episodes` is the show, in its order.
 */
export function setStage(doc: StudioDocument, stageId: string, stages: NonNullable<Format['stages']>, episodes: readonly Placed[]): StudioDocument {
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
