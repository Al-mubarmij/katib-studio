import { describe, expect, it } from 'vitest'
import {
  clockTempos,
  isSpokenSurface,
  publishFileContent,
  type DeliverableSetDefinition,
  type Format,
  type PublishContext,
  type StudioDocument,
} from '@katib/core'
import {
  LONG_VIDEO_BRIEF_PROFILE,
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
 *   exception — allowed, and listed in `WITHHELD_BY_FORMAT` below so it cannot change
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
 * terms, a marked short and a teaser. It is deliberately maximal: this guard is about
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
      { id: 's2', title: 'Context', body: 'The test began at midnight.' },
    ],
    materials: [
      { id: 'm1', title: 'INSAG-7', sources: [{ id: 's1', text: 'IAEA' }], body: 'Working notes about the report.' },
    ],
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

function contextFor(format: Format, document: StudioDocument): PublishContext {
  return {
    document,
    labels: LABELS,
    // The studio's own resolver, so the clock is the Format's real one and no number is
    // written here (`clockTempos`, ADR 0042).
    chapterClock: { speakingWpm: clockTempos(format).speakingWpm },
    briefFields: BRIEF_FIELDS,
    format,
  }
}

function producesContent(format: Format, document: StudioDocument, artifactId: string): boolean {
  return publishFileContent(artifactId, contextFor(format, document)).trim().length > 0
}

/**
 * The same Format with every Format-level capability turned on. Reading one document
 * twice — under the Format and under this twin — is what separates "this Format
 * withholds it" from "nobody could write it".
 *
 * There are TWO such capabilities today and the twin flips both. `editorSurface` is
 * ADR 0081's own discriminator: a teleprompter surface is what makes a teleprompter
 * script, a spoken chapter clock, a shot list and a caption draft writable.
 * `keyedStrings` is ADR 0212's: it is what makes the developer's strings files writable,
 * and it is a fact about the Format in exactly the same sense — a Newsletter withholds
 * `strings.csv` because a newsletter is not a set of product strings, not because its
 * writer left a box empty.
 *
 * A THIRD Format-level gate must be added here on the day it is written, or the file it
 * gates will read as "producible by nothing" and fail the middle test below rather than
 * being recorded in the table.
 */
function asDeclaringEveryCapability(format: Format): Format {
  return { ...format, editorSurface: 'teleprompter', keyedStrings: true }
}

interface SetFit {
  /** Files this Format writes for the set. */
  produced: string[]
  /** Files it withholds because of its own declaration — ADR 0081/ADR 0212's exception. */
  withheldByFormat: string[]
  /** Files nothing can write for it, however much the writer wrote. The row 5 gap. */
  producibleByNothing: string[]
}

/** THE GUARD. What a Format actually does with every file a declared set names. */
function fitOfSetForFormat(format: Format, definition: DeliverableSetDefinition): SetFit {
  const document = fullyWrittenDocument(format)
  const capable = asDeclaringEveryCapability(format)
  const fit: SetFit = { produced: [], withheldByFormat: [], producibleByNothing: [] }
  for (const artifactId of definition.artifactIds) {
    if (producesContent(format, document, artifactId)) fit.produced.push(artifactId)
    else if (producesContent(capable, document, artifactId)) fit.withheldByFormat.push(artifactId)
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
 * below — so ADR 0081's gate cannot be removed, and a further Format cannot arrive with
 * its own silent exemption.
 */
// `publish.deliverables.captions` joined the three text rows when ADR 0156 made the
// caption draft format-true: a caption file is the script split for words that are
// spoken, so a Format that is never read aloud withholds it like the teleprompter.
//
// The two `strings` files joined every campaign row but one when ADR 0212 added the
// developer's keyed strings to the copy deck. They are the first files withheld by
// something other than the surface: only a Format that declares `keyedStrings` has
// section titles that are keys, so every other document in a campaign withholds them —
// a Message and a naming sheet included — and the strings sheet itself is the one row
// here that writes them.
const WITHHELD_BY_FORMAT: Record<string, readonly string[]> = {
  'format.long-video': [],
  'format.short-video': [],
  // The three text Formats declare BOTH sets (ADR 0169), so each row is the video set's
  // four spoken files followed by the campaign set's two strings files.
  'format.newsletter': [
    'publish.script.teleprompter',
    'publish.packaging.chapters',
    'publish.deliverables.shot-list-csv',
    'publish.deliverables.shot-list-html',
    'publish.deliverables.captions',
    'publish.deliverables.strings-csv',
    'publish.deliverables.strings-json',
  ],
  'format.thread': [
    'publish.script.teleprompter',
    'publish.packaging.chapters',
    'publish.deliverables.shot-list-csv',
    'publish.deliverables.shot-list-html',
    'publish.deliverables.captions',
    'publish.deliverables.strings-csv',
    'publish.deliverables.strings-json',
  ],
  'format.article': [
    'publish.script.teleprompter',
    'publish.packaging.chapters',
    'publish.deliverables.shot-list-csv',
    'publish.deliverables.shot-list-html',
    'publish.deliverables.captions',
    'publish.deliverables.strings-csv',
    'publish.deliverables.strings-json',
  ],
  // The Message declares the campaign's own set (ADR 0158), which names no file that
  // depends on words being spoken — so it withholds nothing for ADR 0081's reason, and
  // the developer's strings for ADR 0212's: a campaign's proposition is prose with
  // headings, not a product's keyed strings.
  'format.message': [
    'publish.deliverables.strings-csv',
    'publish.deliverables.strings-json',
  ],
  // Same as the Message, and for the same reason. A candidate name is not a product
  // string: it has no key, and it is chosen from rather than shipped.
  'format.naming': [
    'publish.deliverables.strings-csv',
    'publish.deliverables.strings-json',
  ],
  // The one Format the strings files are FOR (ADR 0212), so it withholds nothing: the
  // campaign's set names no spoken file, and this is the Format that declares
  // `keyedStrings`.
  'format.microcopy': [],
}

describe('a Format may declare only a Deliverable Set whose deliverables it can produce', () => {
  it.each(listFormats())('$id writes at least one file of every set it declares', (format) => {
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

  it.each(listFormats())('$id leaves no file of a declared set unwritable', (format) => {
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

  it.each(listFormats())('$id withholds exactly what the table says, and no more', (format) => {
    const declared = WITHHELD_BY_FORMAT[format.id]
    expect(declared, `Format “${format.id}” has no row in WITHHELD_BY_FORMAT.`).toBeDefined()
    const withheld = deliverableSetsForFormat(format).definitions.flatMap(
      (definition) => fitOfSetForFormat(format, definition).withheldByFormat,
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
    expect(newsletter.withheldByFormat).toEqual(shotListOnly.artifactIds)

    // And the same set is honest for the Format that shoots: the guard refuses the
    // fiction, not the file.
    const script = fitOfSetForFormat(LONG_VIDEO_FORMAT, shotListOnly)
    expect(script.produced).toEqual(shotListOnly.artifactIds)
    expect(script.withheldByFormat).toEqual([])
  })
})
