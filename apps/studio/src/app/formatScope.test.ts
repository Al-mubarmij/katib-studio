/**
 * CAPABILITY FOLLOWS THE DOCUMENT'S FORMAT (ADR 0169).
 *
 * A project holds one job's documents (ADR 0029) — a script, and the newsletter, thread
 * and article cut from it. Before this, a capability reached a document through the
 * PROJECT type or through nothing at all, so every one of those documents was handed the
 * video's own paperwork. These tests pin the two halves of the fix:
 *
 *  · the pack DATA — which deliverables and which packaging destination each Format
 *    declares, and the two predicates that read them;
 *  · the REGISTRY — the rows that grey, with the sentence each one greys with.
 *
 * The table is written out per Format rather than derived, on purpose: a derived
 * assertion would restate the implementation and pass whatever it did. This one fails
 * when a Format's scope changes, which is exactly when a person should look.
 */
import { describe, expect, it } from 'vitest'
import {
  SPEAKING_WPM,
  clockTempos,
  formatClockWpm,
  isSpokenSurface,
  statesAPace,
  type Format,
} from '@katib/core'
import {
  LONG_VIDEO_DELIVERABLES_PROFILE,
  LONG_VIDEO_PROJECT_TYPE,
  deliverableNodesFor,
  formatFor,
  formatMeets,
  listFormats,
  packagingProfileForDocument,
} from '@katib/packs'

/* ---- the pack data ------------------------------------------------------------- */

/** What each first-party Format carries under Deliverables, in declared order. */
/** What any spoken document carries that cannot mark a Short. */
const SPOKEN: readonly string[] = [
  'deliverable.shot-list',
  'deliverable.on-screen-text',
  'deliverable.quote-cards',
  'deliverable.captions',
  'deliverable.translations',
  'deliverable.dubbing-script',
  'deliverable.pronunciation',
  'deliverable.teaser',
  'deliverable.handoff',
]

const DELIVERABLES_BY_FORMAT: Record<string, readonly string[]> = {
  'format.long-video': [
    'deliverable.shot-list',
    'deliverable.on-screen-text',
    'deliverable.quote-cards',
    'deliverable.captions',
    'deliverable.translations',
    'deliverable.dubbing-script',
    'deliverable.pronunciation',
    'deliverable.shorts',
    'deliverable.teaser',
    'deliverable.handoff',
  ],
  // A Short is spoken and shot, so it keeps every video output — except the Shorts
  // export, which lists what was MARKED as a Short, and a Short cannot mark one.
  'format.short-video': [
    'deliverable.shot-list',
    'deliverable.on-screen-text',
    'deliverable.quote-cards',
    'deliverable.captions',
    'deliverable.translations',
    'deliverable.dubbing-script',
    'deliverable.pronunciation',
    'deliverable.teaser',
    'deliverable.handoff',
  ],
  // The whole written half: two outputs, and both are genuinely theirs. A newsletter is
  // translated and handed over exactly as a script is.
  'format.newsletter': ['deliverable.translations', 'deliverable.handoff'],
  'format.thread': ['deliverable.translations', 'deliverable.handoff'],
  'format.article': ['deliverable.translations', 'deliverable.handoff'],
  // A count is an answer and no piece of writing (ADR 0261): nothing of it is translated or handed to an editor.
  'format.count': [],
  // The Message is written, not shot or spoken (ADR 0158), so inside a video project's
  // deliverables profile it carries what the other written Formats carry and nothing else.
  'format.message': ['deliverable.translations', 'deliverable.handoff'],
  // A Campaign's posts (ADR 0258), as they would stand in a video's job: written, and a film's words
  // are said on screen by whoever films it, from the page itself, so the same two.
  'format.instagram-post': ['deliverable.translations', 'deliverable.handoff'],
  'format.instagram-carousel': ['deliverable.translations', 'deliverable.handoff'],
  'format.instagram-reel': ['deliverable.translations', 'deliverable.handoff'],
  'format.instagram-stories': ['deliverable.translations', 'deliverable.handoff'],
  'format.x-post': ['deliverable.translations', 'deliverable.handoff'],
  'format.x-thread': ['deliverable.translations', 'deliverable.handoff'],
  'format.tiktok-video': ['deliverable.translations', 'deliverable.handoff'],
  'format.snapchat-spotlight': ['deliverable.translations', 'deliverable.handoff'],
  'format.snapchat-stories': ['deliverable.translations', 'deliverable.handoff'],
  // The Campaign's pages beside its posts (ADR 0258), written too.
  'format.profile': ['deliverable.translations', 'deliverable.handoff'],
  'format.creator': ['deliverable.translations', 'deliverable.handoff'],
  'format.replies': ['deliverable.translations', 'deliverable.handoff'],
  // The message by phone (ADR 0259 point 11), written like the rest.
  'format.phone-message': ['deliverable.translations', 'deliverable.handoff'],
  // The campaign's ad assets (ADR 0206). Written, not shot or spoken, so the same two —
  // and the row is here rather than derived for the reason the header gives: when a
  // Format's scope changes, a person should have to look.
  'format.google-search-ad': ['deliverable.translations', 'deliverable.handoff'],
  'format.microsoft-search-ad': ['deliverable.translations', 'deliverable.handoff'],
  'format.meta-ad': ['deliverable.translations', 'deliverable.handoff'],
  // The naming sheet is written and never spoken (ADR 0207), so it carries the same two
  // the other written Formats do, for the same reason.
  'format.naming': ['deliverable.translations', 'deliverable.handoff'],
  // The Line sheet is written, and its sections are single sentences (ADR 0214), so it
  // carries the two the written Formats carry. Translations because a load-bearing line
  // is one of the first things a campaign needs in a second language, and the Arabic is
  // its own write beside the English (ADR 0064).
  'format.lines': ['deliverable.translations', 'deliverable.handoff'],
  // The campaign's landing page (ADR 0211). Written, not shot or spoken, so the same two.
  'format.landing-page': ['deliverable.translations', 'deliverable.handoff'],
  // A show's (ADR 0238), as they would stand in a video's job: what is spoken keeps what any
  // spoken document does, and its own pages carry what the written Formats carry. A podcast
  // project declares its own list, which has none of the shoot's.
  'format.podcast-interview': SPOKEN,
  'format.podcast-conversation': SPOKEN,
  'format.podcast-solo': SPOKEN,
  'format.podcast-template': SPOKEN,
  'format.podcast-ideas': ['deliverable.translations', 'deliverable.handoff'],
  'format.podcast-questions': ['deliverable.translations', 'deliverable.handoff'],
  'format.podcast-guest': ['deliverable.translations', 'deliverable.handoff'],
  // A comic's page of jokes (ADR 0262), as it would stand in a video's job: spoken. A Stand-up project
  // declares no list at all.
  'format.jokes': SPOKEN,
  // Its sets are orders of them, with no words of their own.
  'format.set': [],
  // A night they were told, which is a record.
  'format.gig': [],
  // A note (ADR 0262). Written, so the same two if a video's job ever held one.
  'format.note': ['deliverable.translations', 'deliverable.handoff'],
  // The campaign's web page (ADR 0210). Written, not shot or spoken, so the same two —
  // and the row is here rather than derived for the reason the header gives: when a
  // Format's scope changes, a person should have to look.
  'format.web-page': ['deliverable.translations', 'deliverable.handoff'],
  // A strings sheet is written and never spoken (ADR 0212), so it carries the same two.
  // Translations belong here more plainly than anywhere else on this table: the same
  // product string written for a second language is the ordinary case, not the exception.
  'format.microcopy': ['deliverable.translations', 'deliverable.handoff'],
  // The long sales page, for the same reason (ADR 0216): read, never shot or spoken, so
  // inside a video project's profile it carries the two a written Format carries.
  'format.sales-page': ['deliverable.translations', 'deliverable.handoff'],
}

describe('the deliverables a Format carries (ADR 0169)', () => {
  it.each(listFormats())('$id carries exactly what its surface allows', (format: Format) => {
    const expected = DELIVERABLES_BY_FORMAT[format.id]
    expect(expected, `Format “${format.id}” has no row in DELIVERABLES_BY_FORMAT.`).toBeDefined()
    const carried = deliverableNodesFor(LONG_VIDEO_DELIVERABLES_PROFILE, format).map((n) => n.id)
    expect(carried).toEqual(expected)
  })

  it('gives a written Format none of the shoot paperwork, and both of its own', () => {
    const newsletter = formatFor('format.newsletter')
    const carried = deliverableNodesFor(LONG_VIDEO_DELIVERABLES_PROFILE, newsletter).map((n) => n.id)
    for (const videoOnly of [
      'deliverable.shot-list',
      'deliverable.on-screen-text',
      'deliverable.quote-cards',
      'deliverable.captions',
      'deliverable.pronunciation',
      'deliverable.shorts',
      'deliverable.teaser',
    ]) {
      expect(carried, `a Newsletter is still offered ${videoOnly}`).not.toContain(videoOnly)
    }
    expect(carried).toContain('deliverable.translations')
    expect(carried).toContain('deliverable.handoff')
  })

  it('leaves the profile itself unfiltered — the packet engine still reads the whole list', () => {
    expect(LONG_VIDEO_DELIVERABLES_PROFILE.nodes.length).toBe(10)
  })

  it('declares a requirement on every node that names one, and none on the two universal ones', () => {
    const byId = Object.fromEntries(LONG_VIDEO_DELIVERABLES_PROFILE.nodes.map((n) => [n.id, n]))
    expect(byId['deliverable.shot-list']?.requires).toEqual(['spoken-surface'])
    expect(byId['deliverable.shorts']?.requires).toEqual(['reels'])
    expect(byId['deliverable.translations']?.requires).toBeUndefined()
    expect(byId['deliverable.handoff']?.requires).toBeUndefined()
  })
})

describe('formatMeets — the requirement half of the declaration (ADR 0169)', () => {
  const script = formatFor('format.long-video')
  const newsletter = formatFor('format.newsletter')

  it('an empty or absent requirement is met by anything, including no Format at all', () => {
    expect(formatMeets(newsletter, undefined)).toBe(true)
    expect(formatMeets(newsletter, [])).toBe(true)
    expect(formatMeets(null, undefined)).toBe(true)
  })

  it('an unresolved Format meets no requirement — when in doubt, no', () => {
    expect(formatMeets(null, ['spoken-surface'])).toBe(false)
    expect(formatMeets(undefined, ['reels'])).toBe(false)
  })

  it('reads both answers off shipped pack data, never a list of format ids', () => {
    expect(formatMeets(script, ['spoken-surface'])).toBe(isSpokenSurface(script))
    expect(formatMeets(newsletter, ['spoken-surface'])).toBe(false)
    expect(formatMeets(script, ['reels'])).toBe(true)
    expect(formatMeets(formatFor('format.short-video'), ['reels'])).toBe(false)
  })

  it('requires ALL of them, not any', () => {
    // A Short is spoken but cannot mark Shorts, so it fails the pair.
    expect(formatMeets(formatFor('format.short-video'), ['spoken-surface', 'reels'])).toBe(false)
    expect(formatMeets(script, ['spoken-surface', 'reels'])).toBe(true)
  })
})

describe('packaging is where the destination and the Format meet (ADR 0169)', () => {
  const destination = LONG_VIDEO_PROJECT_TYPE.packagingProfileId

  it('the YouTube video project packages its script and its Short', () => {
    expect(packagingProfileForDocument(destination, formatFor('format.long-video'))?.id).toBe(
      'packaging.youtube',
    )
    expect(packagingProfileForDocument(destination, formatFor('format.short-video'))?.id).toBe(
      'packaging.youtube',
    )
  })

  it('and packages none of the written documents cut from it', () => {
    for (const id of ['format.newsletter', 'format.thread', 'format.article']) {
      expect(
        packagingProfileForDocument(destination, formatFor(id)),
        `${id} still resolves a packaging profile`,
      ).toBeNull()
    }
  })

  it('is null when either half is missing, so a row can never open onto nothing', () => {
    expect(packagingProfileForDocument(undefined, formatFor('format.long-video'))).toBeNull()
    expect(packagingProfileForDocument('packaging.nowhere', formatFor('format.long-video'))).toBeNull()
    expect(packagingProfileForDocument(destination, null)).toBeNull()
  })

  it('declares the destination on the two video Formats and on no other', () => {
    const declaring = listFormats()
      .filter((format) => (format.packagingProfileIds ?? []).length > 0)
      .map((format) => format.id)
    expect(declaring).toEqual(['format.long-video', 'format.short-video'])
  })
})

/* ---- the two clocks read the same predicate ------------------------------------ */

/**
 * `clockTempos` and `formatClockWpm` decide which of a Format's numbers is the speaking
 * clock and which is the reading one. Until ADR 0169 they asked `lengthUnit === 'run-min'
 * || 'sec'` — a second, coincidental spelling of "is this said aloud" that happened to
 * agree with `isSpokenSurface` for every shipped Format. They now ask the predicate. This
 * guard is what makes the old spelling impossible to reintroduce by accident: if a pack
 * ever declares a spoken Format measured in words (or a read one measured in run-minutes),
 * the two spellings part company and this fails, naming the Format.
 */
describe('the clocks and the surface cannot disagree (ADR 0169)', () => {
  it.each(listFormats())('$id measures itself the way its surface reads', (format: Format) => {
    const measuredAsSpoken = format.lengthUnit === 'run-min' || format.lengthUnit === 'sec'
    expect(measuredAsSpoken).toBe(isSpokenSurface(format))
  })

  it('gives a written Format its tempo as the READING clock, not a speaking rate', () => {
    const newsletter = formatFor('format.newsletter')
    expect(newsletter.tempoWpm).toBe(240)
    expect(clockTempos(newsletter)).toEqual({ readingWpm: 240, speakingWpm: SPEAKING_WPM })
    expect(formatClockWpm(newsletter)).toBe(240)
  })

  it('gives the script its tempo as the SPEAKING clock', () => {
    const script = formatFor('format.long-video')
    expect(clockTempos(script).speakingWpm).toBe(script.tempoWpm)
    expect(formatClockWpm(script)).toBe(script.tempoWpm)
  })

  // A HALF-MADE DECLARATION IS THE ONE WAY ADR 0215's GATE COULD LIE. Every surface that
  // shows a reading figure now asks `statesAPace`, which reads `tempoWpm` alone; the
  // sentence saying where that number came from lives in a second field. A Format that
  // declared a source and no number would state a pace nobody could see, and one that
  // declared a number with no source would put an unlabelled figure on screen, which is
  // exactly what ADR 0042 §1 exists to stop. They are one declaration, so they arrive
  // together or not at all.
  it.each(listFormats())('$id declares a pace and its source together, or neither', (format: Format) => {
    expect(statesAPace(format)).toBe(format.tempoSource !== undefined)
  })
})
