/**
 * WHAT EACH TIMELINE LANE HOLDS: the one reading behind the desk's lanes (`TimelineLanes.tsx`,
 * the Shelf's Rhythm) and a phone's (`pages/phone/reviewSheet.tsx`, the phone design's §6.13),
 * so a lane's cards, their order, their words and a lane's empty sentence are one thing on
 * both. The desk draws a card as wide as its time; a phone draws it as a row.
 *
 * Every lane is a compact, jumpable reading of existing document data: nothing here is new
 * writer state, and a format exposes only the lanes it declares.
 */
import {
  anchorForSection,
  derivedChapters,
  formatFrontTime,
  formatSeconds,
  heldBeatsForSection,
  keptTakesFor,
  reelSections,
  runtimeMinutesForText,
  shotCoverage,
  type DocTakes,
  type StudioDocument,
  type TimelineLane,
} from '@katib/core'
import { ladderFor, ladderRungFor } from '@katib/packs'

/** Labels belong beside their data, never in the pack: packs choose lanes, not chrome copy. */
export const LANE_LABELS: Record<TimelineLane, string> = {
  sections: 'Sections',
  threads: 'Keywords',
  promises: 'Promises',
  motifs: 'Motifs',
  curves: 'Curves',
  // The lane id stays `reels`; the writer's word is "Shorts" (ADR 0030).
  reels: 'Shorts',
  'held-beats': 'Held beats',
  takes: 'Takes',
  // The awareness-ladder ribbon (ADR 0216). "Awareness" is the trade's own word for
  // this ladder and the word the Campaign brief already uses to a writer — "Advertising
  // calls these the stages of awareness" — so the lane, the Inspector's row and the
  // brief all say one thing (ADR 0039). Not "Stages": that would name the ladder's
  // rungs rather than what they are rungs OF, and it is the vaguer of the two.
  stages: 'Awareness',
  // Not "Coverage": that word is already the Findings check for empty and short sections
  // (`findCoverage`) — a different fact entirely (ADR 0039, ADR 0095). "Exposure" is the corpus's own settled name for this reading
  // (`research/coverage-and-exposure-views.md`) and collides with nothing shipped.
  exposure: 'Exposure',
}

/**
 * What a lane says when it has nothing to show. A phone keeps only the first sentence of each
 * (§6.13: the lanes' standing captions and their second sentences are Help's).
 */
export const LANE_EMPTY: Record<Exclude<TimelineLane, 'curves'>, string> = {
  sections: 'No sections yet.',
  threads: 'No keywords yet.',
  promises: 'No promises marked yet.',
  motifs: 'No motifs marked yet.',
  'held-beats': 'No Held Beats added yet.',
  takes: 'No takes yet. File a take on a section to keep a version of it.',
  stages: 'No blocks marked yet. Say who a block is written for in the Inspector.',
  exposure: 'No footage marked yet.',
  reels: 'Nothing marked as a Short yet.',
}

/** A short, neutral preview: enough to recognise a place without creating a second editor. */
export function openingLine(body: string): string {
  const text = body.trim().replace(/\s+/g, ' ')
  if (!text) return ''
  const sentence = text.match(/^.*?[.!?](\s|$)/)?.[0]?.trim() ?? text
  const words = sentence.split(' ')
  return words.length > 12 ? `${words.slice(0, 12).join(' ')}…` : sentence
}

export function sectionTitle(title: string): string {
  return title.trim() || 'Untitled section'
}

/** The speaking clock for one section's words, in seconds, at the Format's tempo. */
export function spokenSeconds(body: string, tempoWpm: number): number {
  return runtimeMinutesForText(body, tempoWpm) * 60
}

/**
 * One card in a lane.
 *  · `section`: a stretch of the piece — its title, its opening line (empty when nothing is
 *    written), what the lane adds (`meta`, or the keywords that tag it), and the seconds its
 *    words take to say. A promise's two ends carry which end they are (`end`); the desk
 *    prefixes the title with it, a phone reads it from the third line.
 *  · `held`: a Held Beat — exact declared silence, its seconds and the intention.
 *  · `unavailable`: a promise whose setup section is gone; it names what is lost, and jumps nowhere.
 */
export type LaneCard =
  | {
      kind: 'section'
      key: string
      sectionId: string
      title: string
      line: string
      seconds: number
      meta?: string
      keywords?: readonly string[]
      end?: 'Setup' | 'Payoff'
    }
  | { kind: 'held'; key: string; sectionId: string; title: string; seconds: number; intention: string }
  | { kind: 'unavailable'; key: string; line: string }

export interface LaneContext {
  takes: DocTakes
  tempoWpm: number
  /** The ladder the Format declares (`Format.sectionLadderId`, ADR 0216), for the Awareness lane. */
  ladderId?: string
}

/**
 * The cards of one lane, in the piece's order. `curves`, `exposure` and `motifs` are drawn, not
 * carded, so they have none here.
 */
export function laneCards(document: StudioDocument, lane: TimelineLane, context: LaneContext): LaneCard[] {
  const { takes, tempoWpm, ladderId } = context
  const sectionCard = (
    section: StudioDocument['sections'][number],
    extra: { meta?: string; keywords?: readonly string[] } = {},
  ): LaneCard => ({
    kind: 'section',
    key: section.id,
    sectionId: section.id,
    title: sectionTitle(section.title),
    line: openingLine(section.body),
    seconds: spokenSeconds(section.body, tempoWpm),
    ...extra,
  })

  switch (lane) {
    case 'sections':
      return document.sections.map((section) => sectionCard(section))
    case 'threads':
      return document.sections
        .filter((section) => (section.threads ?? []).length > 0)
        .map((section) => sectionCard(section, { keywords: section.threads ?? [] }))
    case 'promises': {
      const sectionsById = new Map(document.sections.map((section) => [section.id, section]))
      const order = (id: string) => document.sections.findIndex((section) => section.id === id) + 1 || Number.MAX_SAFE_INTEGER
      const promises = [...(document.promises ?? [])].sort((a, b) => order(a.setupSectionId) - order(b.setupSectionId))
      return promises.flatMap((promise): LaneCard[] => {
        const setup = sectionsById.get(promise.setupSectionId)
        const payoff = promise.payoffSectionId ? sectionsById.get(promise.payoffSectionId) : undefined
        const payoffCard: LaneCard[] = payoff
          ? [
              {
                kind: 'section',
                key: `${promise.id}-payoff`,
                sectionId: payoff.id,
                title: sectionTitle(payoff.title),
                line: openingLine(payoff.body),
                seconds: spokenSeconds(payoff.body, tempoWpm),
                meta: 'Payoff',
                end: 'Payoff',
              },
            ]
          : []
        if (!setup) return [{ kind: 'unavailable', key: `${promise.id}-setup`, line: promise.setupText }, ...payoffCard]
        return [
          {
            kind: 'section',
            key: `${promise.id}-setup`,
            sectionId: setup.id,
            title: sectionTitle(setup.title),
            line: openingLine(promise.setupText),
            seconds: spokenSeconds(setup.body, tempoWpm),
            meta: payoff ? 'Setup' : promise.payoffSectionId ? 'Payoff section is gone.' : 'No payoff marked',
            end: 'Setup',
          },
          ...payoffCard,
        ]
      })
    }
    case 'held-beats':
      return document.sections.flatMap((section) =>
        heldBeatsForSection(document, section.id).map(
          (beat): LaneCard => ({
            kind: 'held',
            key: beat.id,
            sectionId: section.id,
            title: sectionTitle(section.title),
            // EXACT declared silence rather than a spoken estimate (ADR 0017).
            seconds: beat.durationSeconds,
            intention: beat.intention ?? '',
          }),
        ),
      )
    /*
     * TAKES — the alternates kept for each section, across the whole document (N5). Only
     * KEPT takes are counted: a cut take is still on disk and still restorable from the
     * Inspector, but it is not an alternate the writer is currently weighing. Sections with
     * none are left out — this is a lane about where the alternates ARE.
     */
    case 'takes':
      return document.sections.flatMap((section) => {
        const anchor = anchorForSection(takes, section.id)
        const kept = anchor ? keptTakesFor(takes, anchor.id) : []
        return kept.length > 0 ? [sectionCard(section, { meta: `${kept.length} ${kept.length === 1 ? 'take' : 'takes'}` })] : []
      })
    /*
     * THE AWARENESS-LADDER RIBBON (ADR 0216): the blocks the writer marked, in order, each
     * with its rung. An unmarked block is left out; nothing counts the marks or calls an
     * order wrong (ADR 0004). A rung this build cannot resolve shows its stored id.
     */
    case 'stages': {
      const ladder = ladderFor(ladderId)
      return document.sections
        .filter((section) => section.stage !== undefined)
        .map((section) => sectionCard(section, { meta: ladderRungFor(ladder, section.stage)?.label ?? section.stage }))
    }
    case 'reels':
      return reelSections(document).map((section) => sectionCard(section))
    case 'curves':
    case 'exposure':
    case 'motifs':
      return []
  }
}

/** One marked shot on the Exposure bar: where it starts and how much it covers, in per cent of the runtime. */
export interface ExposureSpan {
  id: string
  sectionId: string
  left: number
  width: number
  /** The sentence its tooltip and its accessible name both say. */
  sentence: string
}

/**
 * EXPOSURE — the footage-coverage bar's own clock (P7 Feature B, ADR 0095).
 *
 * The chapter list is the SAME derivation `previewChapters` (`./preview`) builds — held silence
 * folded in only when this Format also declares `held-beats` — and `shotCoverage` is the one
 * reader (ADR 0078), not re-derived here. Position carries the `~` (ADR 0004/0051): it is a
 * cumulative estimate. Length does not — the studio's own convention for a spoken-length figure.
 */
export function exposureSpans(
  document: StudioDocument,
  { tempoWpm, heldDeclared }: { tempoWpm: number; heldDeclared: boolean },
): { spans: ExposureSpan[]; totalSeconds: number } {
  const chapters = derivedChapters(document, {
    speakingWpm: tempoWpm,
    heldSecondsForSection: (sectionId) =>
      heldDeclared ? heldBeatsForSection(document, sectionId).reduce((total, beat) => total + beat.durationSeconds, 0) : 0,
  })
  const last = chapters.at(-1)
  const totalSeconds = last ? last.startSeconds + last.durationSeconds : 0
  if (totalSeconds <= 0) return { spans: [], totalSeconds }
  const spans = shotCoverage(document, chapters, tempoWpm).map((shot): ExposureSpan => {
    const left = Math.min(100, Math.max(0, (shot.coverage.start / totalSeconds) * 100))
    const width = Math.min(100 - left, Math.max(0, (shot.coverage.duration / totalSeconds) * 100))
    const what = shot.row.visual.trim() || 'Untitled shot'
    return {
      id: shot.id,
      sectionId: shot.row.anchor.sectionId,
      left,
      width,
      sentence: `${what} — about ${formatFrontTime(shot.coverage.start)} into the video, about ${formatSeconds(shot.coverage.duration)} of footage`,
    }
  })
  return { spans, totalSeconds }
}
