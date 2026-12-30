import { describe, expect, it } from 'vitest'
import {
  clockTempos,
  isSpokenSurface,
  publishFileContent,
  type DeliverableSetDefinition,
  type DocTakes,
  type Format,
  type PublishContext,
  type StudioDocument,
} from '@katib/core'
import { CAMPAIGN_PUBLISH_RECIPE } from '@katib/packs/campaign'
import { withPages } from '@katib/packs/folderItems'
import { PODCAST_PUBLISH_RECIPE } from '@katib/packs/podcast'
import {
  LONG_VIDEO_BRIEF_PROFILE,
  LONG_VIDEO_PUBLISH_RECIPE,
  publishRecipeFor,
  LONG_VIDEO_DELIVERABLES_PROFILE,
  NEWSLETTER_FORMAT,
  LONG_VIDEO_FORMAT,
  deliverableSetsForFormat,
  listFormats,
} from '@katib/packs'
import { exportLabelsFor } from '../deliverables/exportLabels'

/**
 * THE ROW 5 GUARD (roadmap "The road" row 5; ADR 0157) — **a Format may declare only a
 * Deliverable Set whose deliverables it can produce.**
 *
 * The engine already checks the declaration EXISTS: `publishPreflight` refuses with
 * `registry.definition-not-declared` when the document's Format has not named the set
 * being assembled (`packages/core/src/publish.ts:1841`, ADR 0021/ADR 0037 §3). Nothing
 * checked the declaration was TRUE. ADR 0037 §3 rests its whole argument on that
 * truth — a Short "really does produce these files, so the declaration is true rather
 * than a fiction" — and the roadmap's own note is that today every Format points at
 * `publish.long-video` (`packages/packs/src/formats.ts`), so the day a Format is
 * pointed at a set it cannot write a single file for, nothing would say so.
 *
 * WHAT "CAN PRODUCE" MEANS HERE, and where each half comes from:
 *
 * · A file's emptiness has two causes, and only one of them is a fact about the Format.
 *   `buildPublishRegistry` leaves out a file whose serializer returns nothing, whether
 *   that is because the writer wrote no shot rows (a fact about the DOCUMENT) or
 *   because this Format is never read aloud (a fact about the FORMAT — ADR 0081's
 *   `isSpokenSurface`, gating the teleprompter script, the spoken chapter clock and the
 *   shot list). Row 5 is about Formats, so this guard holds the document side maximal:
 *   one document carrying every kind of record a writer can make, and the same document
 *   read once under the Format itself and once under a teleprompter-surfaced twin of it.
 *   What only the twin can write is what the FORMAT withholds.
 *
 * · So an artifact lands in one of three states, and the guard has a rule for each:
 *   **produced** (fine), **withheld by the Format's own surface** (ADR 0081's stated
 *   exception — allowed, and listed in `WITHHELD_BY_SURFACE` below so it cannot change
 *   unseen), and **producible by nothing** (the gap row 5 names — a failure).
 *
 * · And the set as a whole must survive: a Format that can write NOT ONE file of a set
 *   it declares is the row's own example, "Newsletter pointing at a shot list".
 *
 * The guard is a table like `vocabulary.test.ts`, `patterns.test.ts` and
 * `precedents.test.ts`: the claim is DATA here, a stale row fails, and adding a Format
 * or a set means answering it.
 */

const NOW = '2026-09-03T08:00:00.000Z'
const LABELS = exportLabelsFor(LONG_VIDEO_DELIVERABLES_PROFILE)
const BRIEF_FIELDS = LONG_VIDEO_BRIEF_PROFILE.fields.map((field) => ({
  id: field.id,
  label: field.label,
}))

/**
 * Everything a writer can put in a document, in one document — sections, materials, a
 * brief, comments, packaging, shot rows, screen notes, quote cards, pronunciation
 * terms, a marked short, a teaser, a translation and words that need a source. It is deliberately maximal: this guard is about
 * what a FORMAT can produce, so anything still empty here is empty for a reason that is
 * not the writer's.
 */
function fullyWrittenDocument(format: Format): StudioDocument {
  return {
    id: `doc-${format.id}`,
    title: 'Why Chernobyl Exploded',
    formatId: format.id,
    status: 'draft',
    sections: [
      {
        id: 's1',
        role: 'hook',
        title: 'Hook',
        body: 'It was not the reactor that failed first.',
        reel: true,
      },
      {
        id: 's2',
        title: 'Context',
        body: 'The test began at midnight.',
        // Words marked as needing a source (ADR 0257 VD-15), which the sources table lists.
        'need:n1': { id: 'n1', start: 15, end: 26, quote: 'at midnight', prefix: 'The test began ', suffix: '.', state: 'attached', on: '2026-12-24' },
      },
    ],
    materials: [
      { id: 'm1', title: 'INSAG-7', sources: [{ id: 's1', text: 'IAEA' }], body: 'Working notes about the report.' },
    ],
    translations: [{ id: 'tr-1', language: 'Arabic', code: 'ar', sections: { s2: 'بدأ الاختبار عند منتصف الليل.' } }],
    brief: { fields: { 'key-message': 'A safety test destroyed the reactor.' } },
    comments: [
      {
        id: 'c1',
        anchor: {
          id: 'a1',
          sectionId: 's1',
          start: 0,
          end: 6,
          quote: 'It was',
          prefix: '',
          suffix: ' not',
          state: 'attached',
        },
        body: 'Check this against the transcript.',
        state: 'open',
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
    packaging: {
      titles: [{ id: 'title-1', text: 'Why Chernobyl Exploded' }],
      primaryTitleId: 'title-1',
      thumbnailTexts: [{ id: 'thumb-1', text: 'THE TEST' }],
      primaryThumbnailTextId: 'thumb-1',
      description: 'What actually happened on 26 April 1986.',
      tags: 'chernobyl, nuclear',
      pinnedComment: 'Sources in the description.',
    },
    deliverables: {
      shots: [
        {
          id: 'shot-1',
          anchor: {
            id: 'shot-a1',
            sectionId: 's1',
            start: 11,
            end: 22,
            quote: 'the reactor',
            prefix: 'It was not ',
            suffix: ' that failed first.',
            state: 'attached',
          },
          visual: 'Archive of the control room',
          footageType: 'footage.archive',
          source: 'IAEA',
          notes: '',
          createdAt: NOW,
        },
      ],
      screenNotes: [
        {
          id: 'note-1',
          kind: 'lower-third',
          anchor: {
            id: 'note-a1',
            sectionId: 's2',
            start: 0,
            end: 8,
            quote: 'The test',
            prefix: '',
            suffix: ' began',
            state: 'attached',
          },
          primary: 'Valery Legasov',
          secondary: 'Kurchatov Institute',
          createdAt: NOW,
        },
        {
          id: 'note-2',
          kind: 'quote-card',
          anchor: {
            id: 'note-a2',
            sectionId: 's2',
            start: 9,
            end: 14,
            quote: 'began',
            prefix: 'The test ',
            suffix: ' at midnight.',
            state: 'attached',
          },
          primary: 'Valery Legasov',
          secondary: 'INSAG-7',
          quoteText: 'The reactor was not the first thing to fail.',
          createdAt: NOW,
        },
      ],
      terms: [{ id: 't1', term: 'Chernobyl', respelling: 'chur-NOH-bil' }],
      shorts: {
        s1: {
          title: 'What actually failed first',
          hook: 'The reactor was not first.',
          coverLine: 'NOT THE REACTOR',
          caption: 'What actually failed.',
        },
      },
      teaser: { picture: 'The control room, mid-test.', caption: 'New episode Friday.' },
    },
    createdAt: NOW,
    updatedAt: NOW,
  }
}

/**
 * Versions filed against the document's first section, one of them named and reasoned —
 * part of "everything a writer can put in a document" since ADR 0194, and what the
 * campaign deck's options file is written from. Without it that file is unwritable by
 * anything, which is exactly what this guard is here to catch.
 */
const FULLY_WRITTEN_TAKES: DocTakes = {
  anchors: [{ id: 'anchor-1', sectionId: 's1', text: 'Hook\n\nIt was not the reactor that failed first.', currentId: null }],
  takes: [
    {
      id: 'take-1',
      anchorId: 'anchor-1',
      text: 'The reactor was the last thing to fail.',
      preview: 'The reactor was the last thing to fail.',
      name: 'The plain one',
      note: 'Says the fact without the reversal.',
      createdAt: NOW,
      state: 'kept',
    },
  ],
}

function contextFor(format: Format, document: StudioDocument): PublishContext {
  return {
    document,
    takes: FULLY_WRITTEN_TAKES,
    labels: LABELS,
    // The studio's own resolver, so the clock is the Format's real one and no number is
    // written here (`clockTempos`, ADR 0042).
    chapterClock: { speakingWpm: clockTempos(format).speakingWpm },
    briefFields: BRIEF_FIELDS,
    // The caller makes the prep sheet's page (VD-20); what is asked here is that it reaches a file.
    prepSheet: '<p>The prep sheet</p>',
    // So do the files a podcast's own parts make (ADR 0238), and a Campaign's month, slides and films (ADR 0258),
    // and the folder's own files of every page (ADR 0259 point 9).
    made: { files: Object.fromEntries(['publish.internal.template', 'publish.internal.guest', 'publish.guests-sheet-html', 'publish.guests-sheet-docx', 'publish.chapters-text', 'publish.chapters-json', 'publish.chapters-podlove', 'publish.campaign.calendar', 'publish.campaign.slides-html', 'publish.campaign.slides-docx', 'publish.campaign.films-html', 'publish.campaign.films-docx', 'publish.campaign.posts-html', 'publish.campaign.replies-html', 'publish.campaign.replies-csv', 'publish.campaign.creator-html', 'publish.campaign.creator-docx', 'publish.pages', 'publish.strings-csv', 'publish.strings-json', 'publish.emails', 'publish.messages', 'publish.ads', 'publish.pictures', 'publish.campaign.options', 'publish.internal.research', 'publish.internal.comments'].map((id) => [id, 'Written.'])) },
    // The project's own rules for its words (VD-17), which are kept on the project.
    jobConstraints: [{ id: 'review-list', rules: [{ avoid: ['reactor'], reason: 'Say which one.' }] }],
    format,
  }
}

function producesContent(format: Format, document: StudioDocument, artifactId: string): boolean {
  return publishFileContent(artifactId, contextFor(format, document)).trim().length > 0
}

/**
 * The same Format with a spoken surface. Reading one document twice — under the Format
 * and under this twin — is what separates "this Format withholds it" from "nobody could
 * write it", and it reuses ADR 0081's own discriminator rather than naming a second one.
 */
function asSpokenSurface(format: Format): Format {
  return { ...format, editorSurface: 'teleprompter' }
}

interface SetFit {
  /** Files this Format writes for the set. */
  produced: string[]
  /** Files it withholds because of its own surface — ADR 0081's stated exception. */
  withheldBySurface: string[]
  /** Files nothing can write for it, however much the writer wrote. The row 5 gap. */
  producibleByNothing: string[]
}

/** THE GUARD. What a Format actually does with every file a declared set names. */
function fitOfSetForFormat(format: Format, definition: DeliverableSetDefinition): SetFit {
  const document = fullyWrittenDocument(format)
  const spoken = asSpokenSurface(format)
  const fit: SetFit = { produced: [], withheldBySurface: [], producibleByNothing: [] }
  for (const artifactId of definition.artifactIds) {
    if (producesContent(format, document, artifactId)) fit.produced.push(artifactId)
    else if (producesContent(spoken, document, artifactId)) fit.withheldBySurface.push(artifactId)
    else fit.producibleByNothing.push(artifactId)
  }
  return fit
}

/**
 * WHAT EACH FORMAT WITHHOLDS from a set it declares, and why — the table a change has
 * to come through. The three text Formats withhold exactly the four files ADR 0081
 * names, for the one reason it names: their writing is never read aloud, so a
 * teleprompter script, a chapter clock counted at a speaking rate and a shot list
 * describe a shoot that is not theirs. The two spoken Formats withhold nothing.
 *
 * A row that lists a file the Format actually writes, or omits one it withholds, fails
 * below — so ADR 0081's gate cannot be removed, and a sixth Format cannot arrive with
 * its own silent exemption.
 */
// `publish.deliverables.captions` joined the three text rows when ADR 0156 made the
// caption draft format-true: a caption file is the script split for words that are
// spoken, so a Format that is never read aloud withholds it like the teleprompter. The
// dubbing script joined them with ADR 0257 VD-14: nobody dubs what is not spoken.
const WITHHELD_BY_SURFACE: Record<string, readonly string[]> = {
  'format.long-video': [],
  'format.short-video': [],
  // An episode is read aloud, so nothing of its folder is withheld (ADR 0238).
  'format.podcast-interview': [],
  'format.podcast-conversation': [],
  'format.podcast-solo': [],
  'format.newsletter': [
    'publish.script.teleprompter',
    'publish.packaging.chapters',
    'publish.deliverables.shot-list-csv',
    'publish.deliverables.shot-list-html',
    'publish.deliverables.captions',
    'publish.deliverables.dubbing-script',
  ],
  'format.thread': [
    'publish.script.teleprompter',
    'publish.packaging.chapters',
    'publish.deliverables.shot-list-csv',
    'publish.deliverables.shot-list-html',
    'publish.deliverables.captions',
    'publish.deliverables.dubbing-script',
  ],
  'format.article': [
    'publish.script.teleprompter',
    'publish.packaging.chapters',
    'publish.deliverables.shot-list-csv',
    'publish.deliverables.shot-list-html',
    'publish.deliverables.captions',
    'publish.deliverables.dubbing-script',
  ],
  // The Message declares the campaign's own set (ADR 0158), which names no file that
  // depends on words being spoken, so its surface withholds nothing.
  'format.message': [],
  // The three ad Formats declare the same campaign set for the same reason (ADR 0206) —
  // an ad is written, never spoken, and the copy deck names nothing that needs a voice.
  'format.google-search-ad': [],
  'format.microsoft-search-ad': [],
  'format.meta-ad': [],
  // Same as the Message, and for the same reason: the campaign's set names no file that
  // depends on words being spoken, so a naming sheet's surface withholds nothing.
  'format.naming': [],
  // The Line sheet declares the same campaign set and is written rather than spoken
  // (ADR 0214), so it withholds nothing for the Message's reason.
  'format.lines': [],
  // And the landing page (ADR 0211), for the same reason: a page is written, never spoken.
  'format.landing-page': [],
  // The web page declares the same campaign set for the same reason (ADR 0210) — a page
  // is written, never spoken, and the copy deck names nothing that needs a voice.
  'format.web-page': [],
  // Same again for the strings sheet (ADR 0212). The developer's keyed-strings files are
  // ADR 0195's, produced for every document in a campaign, so declaring `keyedStrings`
  // changes what the KEYS are and never whether the file exists — nothing is withheld.
  'format.microcopy': [],
  // The long sales page declares the same campaign set (ADR 0216), and for the same
  // reason withholds nothing: nothing in that set depends on words being spoken.
  'format.sales-page': [],
  // The pages beside a Campaign's posts (ADR 0258), written too.
  'format.profile': [],
  'format.replies': [],
  'format.creator': [],
  // A Campaign's posts (ADR 0258) declare the campaign's set, and are written even where the words
  // are said in a film: the page is what the filmer has.
  'format.instagram-post': [],
  'format.instagram-carousel': [],
  'format.instagram-reel': [],
  'format.instagram-stories': [],
  'format.x-post': [],
  'format.x-thread': [],
  'format.tiktok-video': [],
  'format.snapchat-spotlight': [],
  'format.snapchat-stories': [],
  // A phone message is written too (ADR 0259 point 11).
  'format.phone-message': [],
}

/**
 * A show's own pages are never handed off as an episode (ADR 0238): its ideas, its questions, its
 * guests and its template declare no set, and Hand off waits for an episode to be open. A count is
 * handed off with the piece written from it (ADR 0261). A note goes out by itself, and jokes end on a stage (ADR 0262).
 */
const NO_SET = [
  'format.podcast-template',
  'format.podcast-ideas',
  'format.podcast-questions',
  'format.podcast-guest',
  'format.jokes',
  'format.set',
  'format.gig',
  'format.count',
  'format.note',
]
const HANDED_OFF = listFormats().filter((format) => !NO_SET.includes(format.id))

describe('a Format may declare only a Deliverable Set whose deliverables it can produce', () => {
  it.each(NO_SET)('%s declares none', (id) => {
    expect(listFormats().find((format) => format.id === id)?.deliverableSetIds ?? []).toEqual([])
  })

  it.each(HANDED_OFF)('$id writes at least one file of every set it declares', (format) => {
    const { definitions, unknownIds } = deliverableSetsForFormat(format)
    expect(unknownIds).toEqual([])
    expect(definitions.length).toBeGreaterThan(0)
    for (const definition of definitions) {
      const fit = fitOfSetForFormat(format, definition)
      expect(
        fit.produced,
        `Format “${format.id}” declares set “${definition.id}” and can produce none of it.`,
      ).not.toEqual([])
    }
  })

  it.each(HANDED_OFF)('$id leaves no file of a declared set unwritable', (format) => {
    for (const definition of deliverableSetsForFormat(format).definitions) {
      const fit = fitOfSetForFormat(format, definition)
      // Not "every file is written" — a file whose data the writer never entered is
      // correctly left out (ADR 0021). This is the narrower claim: no file of a
      // declared set is beyond writing even for a document carrying everything.
      expect(
        fit.producibleByNothing,
        `Set “${definition.id}” names files no document of Format “${format.id}” could fill.`,
      ).toEqual([])
    }
  })

  it.each(HANDED_OFF)('$id withholds exactly what the table says, and no more', (format) => {
    const declared = WITHHELD_BY_SURFACE[format.id]
    expect(declared, `Format “${format.id}” has no row in WITHHELD_BY_SURFACE.`).toBeDefined()
    const withheld = deliverableSetsForFormat(format).definitions.flatMap(
      (definition) => fitOfSetForFormat(format, definition).withheldBySurface,
    )
    expect(withheld).toEqual(declared)
    // The reason, not only the list: the surface gate is the one thing withholding
    // anything here, so a Format that IS spoken withholds nothing (ADR 0081). The
    // reverse is not asserted — a Format withholding nothing is what a set of its own
    // would look like, and that is rows 0–4's work, not a failure.
    if (isSpokenSurface(format)) expect(withheld).toEqual([])
  })

  it('fails a Format pointed at a set it can produce nothing of — the row’s own example', () => {
    // "Newsletter pointing at a shot list fails the suite" (roadmap row 5). The set is
    // synthetic because no such first-party set exists — which is exactly why the guard
    // has to be able to catch one before it does.
    const shotListOnly: DeliverableSetDefinition = {
      id: 'set.shot-list-only',
      label: 'Shot list',
      revision: '1',
      artifactIds: ['publish.deliverables.shot-list-csv', 'publish.deliverables.shot-list-html'],
    }
    const newsletter = fitOfSetForFormat(NEWSLETTER_FORMAT, shotListOnly)
    expect(newsletter.produced).toEqual([])
    expect(newsletter.withheldBySurface).toEqual(shotListOnly.artifactIds)

    // And the same set is honest for the Format that shoots: the guard refuses the
    // fiction, not the file.
    const script = fitOfSetForFormat(LONG_VIDEO_FORMAT, shotListOnly)
    expect(script.produced).toEqual(shotListOnly.artifactIds)
    expect(script.withheldBySurface).toEqual([])
  })
})

/** Whoever is sent a folder reads these on its first page, so none of them speaks to the writer (ADR 0259 point 9). */
describe('what a folder says of its files', () => {
  it.each([LONG_VIDEO_PUBLISH_RECIPE, CAMPAIGN_PUBLISH_RECIPE, PODCAST_PUBLISH_RECIPE].map((recipe) => [recipe.id, recipe] as const))('speaks to whoever is sent it: %s', (_id, recipe) => {
    for (const language of ['en', 'ar']) {
      const { blurb, folders, items } = withPages(publishRecipeFor(recipe, language), language === 'ar')
      const said = [blurb, ...folders.map(({ label }) => label), ...items.flatMap(({ label, note, files }) => [label, note, ...files.map((file) => file.note ?? '')])]
      expect(said.filter((one) => /\b(?:you|yours?)\b/i.test(one) || /(?:لغات|ملاحظات|مصادر|مواد|قواعد|تعليقات)ك|(?:^|\s)(?:بك|أنت|أردت)(?![\u0600-\u06ff])|(?:كتب|سمّي|ذكر|حدد|دوّن|نحّي)ت/.test(one))).toEqual([])
    }
  })
})
