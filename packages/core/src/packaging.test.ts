import { describe, expect, it } from 'vitest'
import {
  addPackagingOption,
  appendToDescription,
  blankPackagingOption,
  chapterFindings,
  chapterLines,
  chaptersTotalSeconds,
  derivedChapters,
  descriptionFoldIndex,
  emptyPackaging,
  formatChapterStamp,
  formatFrontTime,
  isPackagingEmpty,
  packagingCount,
  packagingOf,
  premiereTimeText,
  primaryOptionText,
  remapPackaging,
  setChapterLabel,
  setPackagingText,
  setPremiereAt,
  setPrimaryPackagingOption,
  setSponsorField,
  sourceLines,
  sponsorField,
  sponsorshipLine,
  storySpineTrace,
  thumbnailWordCount,
  sectionAtFrontTime,
  updatePackagingOption,
  videoPromise,
  type DerivedChapter,
  type Packaging,
} from './packaging'
import { duplicateDocument, sectionFrontTimeSeconds, type StudioDocument } from './document'
import { type Deliverables } from './documentDeliverables'

const NOW = '2026-08-16T00:00:00.000Z'

/** Deterministic ids, so every expectation below names the option it means. */
function ids(prefix: string): () => string {
  let n = 0
  return () => `${prefix}${(n += 1)}`
}

function doc(partial: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-1',
    title: 'Script',
    formatId: 'format.long-video',
    status: 'draft',
    sections: [],
    createdAt: NOW,
    updatedAt: NOW,
    ...partial,
  }
}

/** ~150 words a minute, so 150 words is one minute of speaking. */
const CLOCK = { speakingWpm: 150 }

/** N words of prose, long enough per paragraph that the kind factor stays predictable. */
function words(count: number): string {
  return Array.from({ length: count }, (_, i) => `word${i}`).join(' ')
}

describe('emptyPackaging', () => {
  it('starts with three blank candidates in each list', () => {
    const packaging = emptyPackaging(ids('o'))
    expect(packaging.titles).toHaveLength(3)
    expect(packaging.thumbnailTexts).toHaveLength(3)
    expect(packaging.titles.every((option) => option.text === '')).toBe(true)
  })

  it('marks the first of each list primary, so the choice is never empty', () => {
    const packaging = emptyPackaging(ids('o'))
    expect(packaging.primaryTitleId).toBe(packaging.titles[0]?.id)
    expect(packaging.primaryThumbnailTextId).toBe(packaging.thumbnailTexts[0]?.id)
  })

  it('reads as empty until something is written', () => {
    const packaging = emptyPackaging(ids('o'))
    expect(isPackagingEmpty(packaging)).toBe(true)
    expect(isPackagingEmpty(setPackagingText(packaging, 'tags', 'one, two'))).toBe(false)
  })
})

describe('packagingOf', () => {
  it('reads a document with no packaging as an empty record', () => {
    expect(isPackagingEmpty(packagingOf(doc()))).toBe(true)
  })

  it('never throws on a damaged record — packaging cannot stop a document opening', () => {
    const packaging = packagingOf({ packaging: { titles: 'not a list', description: 42 } })
    expect(packaging.titles).toEqual([])
    expect(packaging.description).toBe('')
  })

  it('drops a duplicate option id rather than keeping two rows with one identity', () => {
    const packaging = packagingOf({
      packaging: { titles: [{ id: 'a', text: 'one' }, { id: 'a', text: 'two' }] },
    })
    expect(packaging.titles).toEqual([{ id: 'a', text: 'one' }])
  })

  it('repairs a primary that points at nothing, so no caller sees a dangling mark', () => {
    const packaging = packagingOf({
      packaging: { titles: [{ id: 'a', text: 'one' }], primaryTitleId: 'gone' },
    })
    expect(packaging.primaryTitleId).toBe('a')
  })
})

describe('the candidate lists', () => {
  it('adds at the end and never removes — a rejected line is still there tomorrow', () => {
    let packaging = emptyPackaging(ids('o'))
    packaging = updatePackagingOption(packaging, 'title', 'o1', 'the first idea')
    packaging = addPackagingOption(packaging, 'title', 'o7')
    expect(packaging.titles.map((option) => option.id)).toEqual(['o1', 'o2', 'o3', 'o7'])
    expect(packaging.titles[0]?.text).toBe('the first idea')
  })

  it('moves the primary mark like a radio group, and refuses an id not in the list', () => {
    let packaging = emptyPackaging(ids('o'))
    packaging = setPrimaryPackagingOption(packaging, 'title', 'o3')
    expect(packaging.primaryTitleId).toBe('o3')
    expect(setPrimaryPackagingOption(packaging, 'title', 'nope')).toBe(packaging)
  })

  it('returns the SAME reference on a no-op edit, so a caller can skip a write', () => {
    const packaging = emptyPackaging(ids('o'))
    expect(updatePackagingOption(packaging, 'title', 'o1', '')).toBe(packaging)
    expect(setPackagingText(packaging, 'description', '')).toBe(packaging)
  })

  it('keeps the primary mark through an edit to that option’s own text', () => {
    let packaging = emptyPackaging(ids('o'))
    packaging = updatePackagingOption(packaging, 'title', 'o1', 'rewritten')
    expect(packaging.primaryTitleId).toBe('o1')
    expect(primaryOptionText(packaging, 'title')).toBe('rewritten')
  })
})

describe('counting', () => {
  it('counts what a reader counts, not UTF-16 units', () => {
    // One flag emoji: four UTF-16 units, one character to a reader.
    expect(packagingCount('🇪🇬', 100).used).toBe(1)
    // An Arabic letter plus its diacritic is one character to a reader.
    expect(packagingCount('بَ', 100).used).toBe(1)
  })

  it('reports what is left, and says plainly when it is over', () => {
    const count = packagingCount('a'.repeat(105), 100)
    expect(count.remaining).toBe(-5)
    expect(count.over).toBe(true)
  })

  it('carries the UTF-8 byte count too, because Arabic hits a byte limit sooner', () => {
    const count = packagingCount('مرحبا', 5000)
    expect(count.used).toBe(5)
    expect(count.bytes).toBe(10)
  })

  it('counts thumbnail words, the only count that is a convention not a limit', () => {
    expect(thumbnailWordCount('  I built   this  ')).toBe(3)
    expect(thumbnailWordCount('   ')).toBe(0)
  })
})

describe('derived chapters', () => {
  it('is one chapter per section, timed by the speaking clock, starting at 00:00', () => {
    const chapters = derivedChapters(
      doc({
        sections: [
          { id: 's1', title: 'Hook', body: words(150) },
          { id: 's2', title: 'Context', body: words(300) },
          { id: 's3', title: 'Payoff', body: words(150) },
        ],
      }),
      CLOCK,
    )
    expect(chapters.map((chapter) => chapter.label)).toEqual(['Hook', 'Context', 'Payoff'])
    expect(chapters[0]?.stamp).toBe('00:00')
    expect(chapters[0]?.startSeconds).toBe(0)
    // Each later chapter starts after the ones before it, in ascending order.
    expect(chapters[1]!.startSeconds).toBeGreaterThan(0)
    expect(chapters[2]!.startSeconds).toBeGreaterThan(chapters[1]!.startSeconds)
  })

  it('adds the writer’s exact held silence to the section that holds it', () => {
    const sections = [
      { id: 's1', title: 'Hook', body: words(150) },
      { id: 's2', title: 'Context', body: words(150) },
    ]
    const plain = derivedChapters(doc({ sections }), CLOCK)
    const held = derivedChapters(doc({ sections }), {
      ...CLOCK,
      heldSecondsForSection: (id) => (id === 's1' ? 30 : 0),
    })
    expect(held[1]!.startSeconds).toBe(plain[1]!.startSeconds + 30)
  })

  it('uses the writer’s label when they set one, and follows the section title when they do not', () => {
    const sections = [{ id: 's1', title: 'Hook', body: words(150) }]
    const chapters = derivedChapters(doc({ sections }), CLOCK, { s1: 'Why I quit' })
    expect(chapters[0]?.label).toBe('Why I quit')
    expect(chapters[0]?.edited).toBe(true)
    expect(derivedChapters(doc({ sections }), CLOCK)[0]?.edited).toBe(false)
  })

  it('keeps an empty section as a chapter rather than quietly hiding it', () => {
    const chapters = derivedChapters(
      doc({ sections: [{ id: 's1', title: 'Hook', body: '' }] }),
      CLOCK,
    )
    expect(chapters).toHaveLength(1)
    expect(chapters[0]?.durationSeconds).toBe(0)
  })

  it('a section’s chapter start equals its own front time — the same arithmetic (ADR 0051)', () => {
    // The lift in ADR 0051: `derivedChapters` and `sectionFrontTimeSeconds` now share one
    // cumulative primitive, so a Short's position can never disagree with the YouTube
    // chapter at the same section. With no held silence, both compute held = 0.
    const d = doc({
      sections: [
        { id: 's1', title: 'Hook', body: words(150) },
        { id: 's2', title: 'Context', body: words(300) },
        { id: 's3', title: 'Payoff', body: words(150) },
      ],
    })
    const chapters = derivedChapters(d, CLOCK)
    d.sections.forEach((section, index) => {
      expect(sectionFrontTimeSeconds(d, section, CLOCK.speakingWpm)).toBe(
        chapters[index]!.startSeconds,
      )
    })
  })
})

describe('formatChapterStamp', () => {
  it('pads minutes so the first line reads exactly 00:00, and grows an hour when needed', () => {
    expect(formatChapterStamp(0)).toBe('00:00')
    expect(formatChapterStamp(9)).toBe('00:09')
    expect(formatChapterStamp(271)).toBe('04:31')
    expect(formatChapterStamp(3723)).toBe('1:02:03')
  })
})

describe('formatFrontTime — an honest position label (ADR 0051)', () => {
  it('writes the estimate with a leading ~, in the chapter-stamp clock format', () => {
    // Same clock as a chapter, so a Short's position reads like the chapter it equals;
    // the `~` is the honest label a proxy stacked on estimates must carry (ADR 0004).
    expect(formatFrontTime(0)).toBe('~00:00')
    expect(formatFrontTime(250)).toBe('~04:10')
    expect(formatFrontTime(3723)).toBe('~1:02:03')
  })
})

describe('chapterFindings', () => {
  const rules = { firstStamp: '00:00', minCount: 3, minSeconds: 10 }

  it('states each of the destination’s three rules against this list', () => {
    const chapters = derivedChapters(
      doc({
        sections: [
          { id: 's1', title: 'Hook', body: words(150) },
          { id: 's2', title: 'Context', body: words(150) },
          { id: 's3', title: 'Payoff', body: words(150) },
        ],
      }),
      CLOCK,
    )
    const findings = chapterFindings(chapters, rules)
    expect(findings.map((finding) => finding.id)).toEqual(['first-stamp', 'count', 'length'])
    expect(findings.every((finding) => finding.met)).toBe(true)
  })

  it('names the chapters that run short, so the writer can act on it', () => {
    const chapters = derivedChapters(
      doc({
        sections: [
          { id: 's1', title: 'Hook', body: words(150) },
          { id: 's2', title: 'Aside', body: 'two words' },
          { id: 's3', title: 'Payoff', body: words(150) },
        ],
      }),
      CLOCK,
    )
    const length = chapterFindings(chapters, rules).find((f) => f.id === 'length')
    expect(length?.met).toBe(false)
    expect(length?.sectionIds).toContain('s2')
    expect(length?.text).toContain('Aside')
  })

  it('says plainly when there are too few, without calling the writing bad', () => {
    const chapters = derivedChapters(
      doc({ sections: [{ id: 's1', title: 'Hook', body: words(150) }] }),
      CLOCK,
    )
    const count = chapterFindings(chapters, rules).find((f) => f.id === 'count')
    expect(count?.met).toBe(false)
    expect(count?.text).toContain('at least 3')
  })
})

describe('the description blocks', () => {
  it('writes one timestamped line per chapter', () => {
    const chapters = derivedChapters(
      doc({
        sections: [
          { id: 's1', title: 'Hook', body: words(150) },
          { id: 's2', title: 'Context', body: words(150) },
        ],
      }),
      CLOCK,
    )
    const lines = chapterLines(chapters).split('\n')
    expect(lines[0]).toBe('00:00 Hook')
    expect(lines[1]).toMatch(/^\d{2}:\d{2} Context$/)
  })

  it('lists sources as plain text, not Markdown a description would publish literally', () => {
    const lines = sourceLines([
      { id: 'm1', title: 'The report', sources: [{ id: 's1', text: 'https://example.org/report' }], body: 'a quote' },
      { id: 'm2', title: '', sources: [{ id: 's1', text: 'https://example.org/two' }], body: '' },
      { id: 'm3', title: '', sources: [], body: 'just a note to myself' },
    ])
    expect(lines).toBe('The report — https://example.org/report\nhttps://example.org/two')
  })

  it('appends a block once, and does nothing the second time', () => {
    const first = appendToDescription('Watch this.', '00:00 Hook')
    expect(first).toBe('Watch this.\n\n00:00 Hook')
    expect(appendToDescription(first, '00:00 Hook')).toBe(first)
    expect(appendToDescription(first, '   ')).toBe(first)
  })

  it('puts the fold marker on a grapheme boundary, never inside a character', () => {
    const description = `${'ب'.repeat(5)}🇪🇬 rest`
    // Five Arabic letters then a flag: the fold after six characters must land AFTER
    // the whole flag, not between its two halves.
    expect(descriptionFoldIndex(description, 6)).toBe(9)
    expect(descriptionFoldIndex('short', 500)).toBe(5)
  })
})

describe('the promise', () => {
  it('pins the chosen title and the script’s own opening line', () => {
    const document = doc({
      sections: [
        { id: 's1', role: 'hook', title: 'Hook', body: '  \nI quit my job on a Tuesday.\nThen this.' },
      ],
    })
    let packaging = emptyPackaging(ids('o'))
    packaging = updatePackagingOption(packaging, 'title', 'o2', 'The Tuesday I quit')
    packaging = setPrimaryPackagingOption(packaging, 'title', 'o2')
    expect(videoPromise(document, packaging)).toEqual({
      idea: '',
      title: 'The Tuesday I quit',
      hook: 'I quit my job on a Tuesday.',
    })
  })

  it('leads with the brief’s one idea when the writer has written one', () => {
    const document = doc({ sections: [{ id: 's1', role: 'hook', title: 'Hook', body: 'Words.' }] })
    expect(videoPromise(document, emptyPackaging(ids('o')), '  Nuclear power is boring.  ')).toEqual({
      idea: 'Nuclear power is boring.',
      title: '',
      hook: 'Words.',
    })
  })

  it('falls back to the first section when the Format names no hook role', () => {
    const document = doc({ sections: [{ id: 's1', title: 'Opening', body: 'First words.' }] })
    expect(videoPromise(document, emptyPackaging(ids('o'))).hook).toBe('First words.')
  })

  it('is empty, not invented, while nothing is written', () => {
    expect(videoPromise(doc(), emptyPackaging(ids('o')))).toEqual({ idea: '', title: '', hook: '' })
  })
})

describe('chapter labels', () => {
  it('blanking an override deletes the key rather than storing an empty string', () => {
    let packaging: Packaging = setChapterLabel(emptyPackaging(ids('o')), 's1', 'Why I quit')
    expect(packaging.chapterLabels).toEqual({ s1: 'Why I quit' })
    packaging = setChapterLabel(packaging, 's1', '   ')
    expect(packaging.chapterLabels).toBeUndefined()
  })
})

describe('sponsor-disclosure fields (P5, ADR 0080)', () => {
  it('reads an unset field as empty, and writes/reads it back by id', () => {
    const packaging = setSponsorField(emptyPackaging(ids('o')), 'funder', 'Acme Co.')
    expect(sponsorField(packaging, 'funder')).toBe('Acme Co.')
    expect(sponsorField(packaging, 'restriction')).toBe('')
  })

  it('blanking a field deletes its key rather than storing an empty string', () => {
    let packaging = setSponsorField(emptyPackaging(ids('o')), 'funder', 'Acme Co.')
    expect(packaging.sponsor).toEqual({ funder: 'Acme Co.' })
    packaging = setSponsorField(packaging, 'funder', '   ')
    expect(packaging.sponsor).toBeUndefined()
  })

  it('is a no-op (same reference) when the text has not moved', () => {
    const packaging = setSponsorField(emptyPackaging(ids('o')), 'funder', 'Acme Co.')
    expect(setSponsorField(packaging, 'funder', 'Acme Co.')).toBe(packaging)
  })

  it('counts as non-empty packaging once a sponsor field is set', () => {
    const packaging = setSponsorField(emptyPackaging(ids('o')), 'funder', 'Acme Co.')
    expect(isPackagingEmpty(packaging)).toBe(false)
  })
})

describe('sponsorshipLine (P5, ADR 0080)', () => {
  const FALLBACK = 'This video is sponsored. Thank you to [sponsor] for supporting the channel.'

  it('returns the fixed fallback line when neither field is filled', () => {
    expect(sponsorshipLine(FALLBACK, undefined)).toBe(FALLBACK)
    expect(sponsorshipLine(FALLBACK, {})).toBe(FALLBACK)
  })

  it('composes the funder into its own sentence, in place of the fallback', () => {
    expect(sponsorshipLine(FALLBACK, { funder: 'Acme Co.' })).toBe(
      'This video is sponsored by Acme Co.',
    )
  })

  it('appends the restriction as the writer’s own sentence, unchanged', () => {
    expect(
      sponsorshipLine(FALLBACK, { funder: 'Acme Co.', restriction: 'No editorial control.' }),
    ).toBe('This video is sponsored by Acme Co. No editorial control.')
  })

  it('states a restriction even with no named funder', () => {
    expect(sponsorshipLine(FALLBACK, { restriction: 'No editorial control.' })).toBe(
      'This video is sponsored. No editorial control.',
    )
  })
})

describe('remapPackaging (Duplicate and .ktb import)', () => {
  it('remints option ids, re-points the primary marks, and re-keys the chapter labels', () => {
    let packaging = emptyPackaging(ids('o'))
    packaging = updatePackagingOption(packaging, 'title', 'o2', 'chosen')
    packaging = setPrimaryPackagingOption(packaging, 'title', 'o2')
    packaging = setChapterLabel(packaging, 'old-section', 'Why I quit')

    const mint = ids('n')
    const copy = remapPackaging(packaging, () => mint(), (id) => `new-${id}`)

    expect(copy.titles.map((option) => option.id)).not.toContain('o2')
    expect(copy.titles.find((option) => option.id === copy.primaryTitleId)?.text).toBe('chosen')
    expect(copy.chapterLabels).toEqual({ 'new-old-section': 'Why I quit' })
  })

  it('travels through Duplicate with its labels pointing at the copy’s own sections', () => {
    let packaging = emptyPackaging(ids('o'))
    packaging = updatePackagingOption(packaging, 'title', 'o1', 'the title')
    const source = doc({ sections: [{ id: 's1', title: 'Hook', body: 'x' }], packaging })
    packaging = setChapterLabel(packaging, 's1', 'Why I quit')
    source.packaging = packaging

    const sectionIds = ids('copy-s')
    const copy = duplicateDocument(source, { id: 'doc-2', now: NOW, sectionId: sectionIds })
    const copied = packagingOf(copy)
    expect(primaryOptionText(copied, 'title')).toBe('the title')
    expect(Object.keys(copied.chapterLabels ?? {})).toEqual([copy.sections[0]!.id])
    // A copy shares no owned id with its source.
    expect(copied.titles.map((option) => option.id)).not.toContain('o1')
  })

  it('carries sponsor fields through unchanged — they key by field id, not by a minted id', () => {
    let packaging = setSponsorField(emptyPackaging(ids('o')), 'funder', 'Acme Co.')
    const copy = remapPackaging(packaging, () => ids('n')(), (id) => `new-${id}`)
    expect(copy.sponsor).toEqual({ funder: 'Acme Co.' })
  })

  it('leaves a document with no packaging without one', () => {
    const copy = duplicateDocument(doc({ sections: [] }), {
      id: 'doc-2',
      now: NOW,
      sectionId: ids('copy-s'),
    })
    expect(copy.packaging).toBeUndefined()
  })
})

describe('blankPackagingOption', () => {
  it('mints an id when none is given, so two blanks are never the same row', () => {
    expect(blankPackagingOption().id).not.toBe(blankPackagingOption().id)
  })
})

describe('sectionAtFrontTime — derivedChapters read backwards (ADR 0074)', () => {
  // Three chapters on the running clock: [0,10) [10,25) [25,40). The last chapter ends
  // at 40, which is chaptersTotalSeconds.
  const chapters: DerivedChapter[] = [
    { sectionId: 'a', label: 'A', edited: false, startSeconds: 0, durationSeconds: 10, stamp: '00:00' },
    { sectionId: 'b', label: 'B', edited: false, startSeconds: 10, durationSeconds: 15, stamp: '00:10' },
    { sectionId: 'c', label: 'C', edited: false, startSeconds: 25, durationSeconds: 15, stamp: '00:25' },
  ]

  it('resolves both directions: a section maps to its start, and each start maps back', () => {
    // derivedChapters gives "section → start"; sectionAtFrontTime is its inverse. Each
    // start lands inside its own half-open interval, never the previous one.
    for (const chapter of chapters) {
      expect(sectionAtFrontTime(chapters, chapter.startSeconds)?.sectionId).toBe(chapter.sectionId)
    }
  })

  it('contains T on the half-open interval [start, start+duration)', () => {
    expect(sectionAtFrontTime(chapters, 0)?.sectionId).toBe('a')
    expect(sectionAtFrontTime(chapters, 9.99)?.sectionId).toBe('a')
    // The boundary belongs to the NEXT chapter — [start, end) is half-open, matching
    // TextTrack.activeCues and derivedChapters' own cumulative starts.
    expect(sectionAtFrontTime(chapters, 10)?.sectionId).toBe('b')
    expect(sectionAtFrontTime(chapters, 24.9)?.sectionId).toBe('b')
    expect(sectionAtFrontTime(chapters, 25)?.sectionId).toBe('c')
    expect(sectionAtFrontTime(chapters, 39.9)?.sectionId).toBe('c')
  })

  it('a playhead at or past the end resolves to the last chapter, not to nothing', () => {
    expect(sectionAtFrontTime(chapters, 40)?.sectionId).toBe('c')
    expect(sectionAtFrontTime(chapters, 999)?.sectionId).toBe('c')
    expect(chaptersTotalSeconds(chapters)).toBe(40)
  })

  it('a negative T clamps to the first chapter, and an empty list is null', () => {
    expect(sectionAtFrontTime(chapters, -5)?.sectionId).toBe('a')
    expect(sectionAtFrontTime([], 3)).toBeNull()
    expect(chaptersTotalSeconds([])).toBe(0)
  })

  it('skips a zero-duration (empty) section, since it takes no time on the clock', () => {
    // b is an empty section: [10,10). No T can be inside it, so scrubbing never lands
    // there — the section after it owns the same instant.
    const withEmpty: DerivedChapter[] = [
      { sectionId: 'a', label: 'A', edited: false, startSeconds: 0, durationSeconds: 10, stamp: '00:00' },
      { sectionId: 'b', label: 'B', edited: false, startSeconds: 10, durationSeconds: 0, stamp: '00:10' },
      { sectionId: 'c', label: 'C', edited: false, startSeconds: 10, durationSeconds: 20, stamp: '00:10' },
    ]
    expect(sectionAtFrontTime(withEmpty, 10)?.sectionId).toBe('c')
    expect(sectionAtFrontTime(withEmpty, 9.5)?.sectionId).toBe('a')
  })
})

describe('storySpineTrace (PUB-017, P6) — a plain list, no comparison logic', () => {
  const EMPTY_DELIVERABLES: Deliverables = {}

  it('always carries the angle, title and description rows, empty state included', () => {
    const rows = storySpineTrace(doc(), emptyPackaging(ids('o')), EMPTY_DELIVERABLES)
    expect(rows).toEqual([
      { id: 'angle', label: 'The angle (Brief)', text: '' },
      { id: 'title', label: 'Packaging title', text: '' },
      { id: 'description', label: 'Description opens with', text: '' },
    ])
  })

  it('reads the angle passed in, the chosen title, and the description’s first line', () => {
    let packaging = emptyPackaging(ids('o'))
    packaging = updatePackagingOption(packaging, 'title', 'o2', 'The Tuesday I quit')
    packaging = setPrimaryPackagingOption(packaging, 'title', 'o2')
    packaging = setPackagingText(packaging, 'description', 'Opening line.\n\nMore below.')
    const rows = storySpineTrace(doc(), packaging, EMPTY_DELIVERABLES, '  The way in  ')
    expect(rows[0]).toEqual({ id: 'angle', label: 'The angle (Brief)', text: 'The way in' })
    expect(rows[1]).toEqual({ id: 'title', label: 'Packaging title', text: 'The Tuesday I quit' })
    expect(rows[2]).toEqual({ id: 'description', label: 'Description opens with', text: 'Opening line.' })
  })

  it('adds a row per marked Short field, only for sections the writer actually marked', () => {
    const document = doc({
      sections: [
        { id: 's1', title: 'Cold open', body: 'Words.', reel: true },
        { id: 's2', title: 'Middle', body: 'More words.' },
      ],
    })
    const deliverables: Deliverables = {
      shorts: { s1: { title: 'Short title', hook: 'Short hook', coverLine: 'Cover', caption: 'Caption' } },
    }
    const rows = storySpineTrace(document, emptyPackaging(ids('o')), deliverables)
    const shortRows = rows.filter((row) => row.id.startsWith('short:'))
    expect(shortRows).toEqual([
      { id: 'short:s1:title', label: 'Cold open — Short title', text: 'Short title' },
      { id: 'short:s1:hook', label: 'Cold open — Short hook', text: 'Short hook' },
      { id: 'short:s1:cover', label: 'Cold open — Cover line', text: 'Cover' },
      { id: 'short:s1:caption', label: 'Cold open — Short caption', text: 'Caption' },
    ])
    // s2 is not marked as a Short, so it contributes no rows at all — not even empty ones.
    expect(rows.some((row) => row.id.includes('s2'))).toBe(false)
  })

  it('shows a Short’s own fields empty rather than hidden when the writer marked it but wrote nothing', () => {
    const document = doc({ sections: [{ id: 's1', title: 'Cold open', body: 'Words.', reel: true }] })
    const rows = storySpineTrace(document, emptyPackaging(ids('o')), EMPTY_DELIVERABLES)
    expect(rows.find((row) => row.id === 'short:s1:title')).toEqual({
      id: 'short:s1:title',
      label: 'Cold open — Short title',
      text: '',
    })
  })

  it('adds one row per quote card, and none when there are none', () => {
    const deliverables: Deliverables = {
      screenNotes: [
        {
          id: 'qc1',
          kind: 'quote-card',
          anchor: { id: 'a1', sectionId: 's1', start: 0, end: 4, quote: 'text', prefix: '', suffix: '', state: 'attached' },
          primary: 'Speaker',
          secondary: '',
          quoteText: 'It was cheaper, they said.',
          createdAt: '2026-08-22T00:00:00.000Z',
        },
      ],
    }
    const rows = storySpineTrace(doc(), emptyPackaging(ids('o')), deliverables)
    expect(rows.filter((row) => row.id.startsWith('quote:'))).toEqual([
      { id: 'quote:qc1', label: 'Quote card', text: 'It was cheaper, they said.' },
    ])
    expect(storySpineTrace(doc(), emptyPackaging(ids('o')), EMPTY_DELIVERABLES).some((r) => r.id.startsWith('quote:'))).toBe(
      false,
    )
  })
})

/* ---- the premiere moment (ADR 0144) ----------------------------------------- */

describe('the premiere moment is a plain fact Packaging holds', () => {
  it('is absent on a fresh record, and absence keeps the record empty', () => {
    const fresh = emptyPackaging()
    expect(fresh.premiereAt).toBeUndefined()
    expect(isPackagingEmpty(fresh)).toBe(true)
  })

  it('stores exactly what the date-time control produced — local wall clock, no zone', () => {
    const set = setPremiereAt(emptyPackaging(), '2026-09-04T19:00')
    expect(set.premiereAt).toBe('2026-09-04T19:00')
    // A record with a premiere in it is no longer empty: it is a real decision.
    expect(isPackagingEmpty(set)).toBe(false)
  })

  it('is residue-free, and returns the SAME record on a no-op', () => {
    const set = setPremiereAt(emptyPackaging(), '2026-09-04T19:00')
    expect(setPremiereAt(set, '2026-09-04T19:00')).toBe(set)
    const cleared = setPremiereAt(set, '')
    expect('premiereAt' in cleared).toBe(false)
    expect(setPremiereAt(cleared, '')).toBe(cleared)
  })

  it('reads back through packagingOf, and a damaged value simply does not arrive', () => {
    expect(packagingOf({ packaging: { premiereAt: '2026-09-04T19:00' } }).premiereAt).toBe(
      '2026-09-04T19:00',
    )
    expect(packagingOf({ packaging: { premiereAt: 7 } }).premiereAt).toBeUndefined()
    expect(packagingOf({ packaging: { premiereAt: '   ' } }).premiereAt).toBeUndefined()
  })

  it('travels with a Duplicate — no id behind it, so the copy premieres at the same moment', () => {
    const set = setPremiereAt(emptyPackaging(ids('o')), '2026-09-04T19:00')
    expect(remapPackaging(set, (id) => `${id}-copy`, (id) => id).premiereAt).toBe(
      '2026-09-04T19:00',
    )
  })

  it('writes the moment out at the hour it was written, and never invents one', () => {
    // The hour that goes in is the hour that comes out — no zone conversion anywhere.
    const written = premiereTimeText('2026-09-04T19:00')
    expect(written).toContain('2026')
    expect(written).not.toContain('Invalid')
    expect(new Date(2026, 8, 4, 19, 0).toLocaleString([], {
      dateStyle: 'long',
      timeStyle: 'short',
    })).toBe(written)
    // Nothing to say is said as nothing.
    expect(premiereTimeText(undefined)).toBe('')
    expect(premiereTimeText('')).toBe('')
    // And a value that is not a moment prints ITSELF rather than "Invalid Date".
    expect(premiereTimeText('sometime Friday')).toBe('sometime Friday')
  })
})
