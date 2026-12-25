import { describe, expect, it } from 'vitest'
import { emptyBrief, zipArchive } from '@katib/core'
import { LONG_VIDEO_BRIEF_PROFILE } from '@katib/packs'
import { CAMPAIGN_BRIEF_PROFILE } from '@katib/packs/campaign'
import { readBriefFile, readMaterialText, UnreadableBriefFileError } from './fileImports'

/**
 * A BRIEF THAT ARRIVED AS A FILE, END TO END (ADR 0182).
 *
 * These go through the real reader — a real `.docx` package unzipped and parsed, or a
 * real text file split — and then through core's matcher against the REAL pack
 * profiles. That pairing is the point: it proves the capability belongs to whichever
 * project types declare a brief, in each one's own words, with nothing about a video or
 * a campaign written anywhere in the code that does the work.
 */

const NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'

function wordBrief(paragraphs: { text: string; heading?: boolean }[]): File {
  const body = paragraphs
    .map(({ text, heading }) =>
      `<w:p>${heading ? '<w:pPr><w:pStyle w:val="Heading1"/></w:pPr>' : ''}<w:r><w:t xml:space="preserve">${text}</w:t></w:r></w:p>`,
    )
    .join('')
  const bytes = zipArchive([
    { path: 'word/document.xml', content: `<?xml version="1.0"?><w:document xmlns:w="${NS}"><w:body>${body}</w:body></w:document>` },
    { path: 'word/styles.xml', content: `<?xml version="1.0"?><w:styles xmlns:w="${NS}"><w:style w:styleId="Heading1"><w:name w:val="heading 1"/></w:style></w:styles>` },
  ], '2026-09-04T00:00:00.000Z')
  return new File([new Uint8Array(bytes)], 'the-brief.docx')
}

async function fill(file: File, profile: typeof LONG_VIDEO_BRIEF_PROFILE) {
  const reading = await readBriefFile(file, profile.fields)
  return { ...reading.fill(emptyBrief()), left: reading.left }
}

describe('a brief that arrived as a file', () => {
  it('fills a VIDEO brief from a Word file headed in the trade’s words', async () => {
    const file = wordBrief([
      { text: 'Client brief', heading: true },
      { text: 'Ignore this preamble.' },
      { text: 'Key message', heading: true },
      { text: 'Bread is worth the trouble.' },
      { text: 'Target audience', heading: true },
      { text: 'People who have never baked.' },
      { text: 'Call to action', heading: true },
      { text: 'Try the overnight loaf.' },
      { text: 'Budget', heading: true },
      { text: 'None of the writer’s business.' },
    ])
    const result = await fill(file, LONG_VIDEO_BRIEF_PROFILE)
    expect(result.brief.fields).toEqual({
      'key-message': 'Bread is worth the trouble.',
      audience: 'People who have never baked.',
      'call-to-action': 'Try the overnight loaf.',
    })
    // A section the video brief has no field for is SHOWN, never pushed into `angle`.
    expect(result.unplaced.map((row) => row.heading)).toEqual(['Client brief', 'Budget'])
  })

  it('fills a CAMPAIGN brief’s own extra fields from the same reader', async () => {
    // The two profiles share three field ids and the campaign declares three more. No
    // code below knows either fact: the fields come from the pack (ADR 0002).
    const file = wordBrief([
      { text: 'Objective', heading: true },
      { text: 'Bookings.' },
      { text: 'Tone of voice', heading: true },
      { text: 'Plain, unhurried.' },
      { text: 'Mandatories', heading: true },
      { text: 'The licence line must run.' },
    ])
    const result = await fill(file, CAMPAIGN_BRIEF_PROFILE)
    expect(result.brief.fields).toEqual({
      'tone-of-voice': 'Plain, unhurried.',
      mandatories: 'The licence line must run.',
    })
    // The Objective heading matches a field and is STILL not placed, because that field
    // is a closed choice since ADR 0226 and a sender's prose is not one of its ids. It
    // comes back named, for the writer to read and pick a row (ADR 0192's rule 3).
    expect(result.unplaced.map((row) => row.heading)).toEqual(['Objective'])
    // The very same passages against the VIDEO profile place none of them, because that
    // profile declares none of those fields — availability is data, not a branch.
    const asVideo = await fill(file, LONG_VIDEO_BRIEF_PROFILE)
    expect(asVideo.brief.fields).toEqual({})
    expect(asVideo.unplaced).toHaveLength(3)
  })

  it('fills from an Arabic brief headed the way Arabic agencies head one', async () => {
    const file = wordBrief([
      { text: 'الهدف', heading: true },
      { text: 'حجوزات.' },
      { text: 'الجمهور المستهدف', heading: true },
      { text: 'من لم يخبز من قبل.' },
      { text: 'نبرة الصوت', heading: true },
      { text: 'بسيطة وهادئة.' },
    ])
    const result = await fill(file, CAMPAIGN_BRIEF_PROFILE)
    expect(result.brief.fields).toEqual({
      audience: 'من لم يخبز من قبل.',
      'tone-of-voice': 'بسيطة وهادئة.',
    })
    // الهدف names the closed-choice objective, so it comes back unplaced in Arabic for
    // exactly the reason it does in English (ADR 0226).
    expect(result.unplaced.map((row) => row.heading)).toEqual(['الهدف'])
  })

  it('fills from a plain text brief written as "Label: value" lines', async () => {
    const file = new File(['Objective: Bookings\nTone of voice: Plain\nStill plain'], 'brief.txt')
    const result = await fill(file, CAMPAIGN_BRIEF_PROFILE)
    expect(result.brief.fields).toEqual({ 'tone-of-voice': 'Plain\nStill plain' })
    // "Objective:" still BREAKS the passage — the label IS recognised — and what follows
    // comes back unplaced, because the field is a closed choice since ADR 0226. In a
    // plain-text brief the leading passage is headed by the file rather than by the
    // label, so the writer reads the label back inside the text, where the sender put it.
    expect(result.unplaced).toEqual([
      { heading: 'brief', text: 'Objective: Bookings', reason: 'no-matching-field' },
    ])
  })

  it('leaves a line it does not recognise as a label where the sender wrote it', async () => {
    // A line only breaks a passage when what stands before the colon is a name a field
    // answers to. The alternative — recognising labels in general — needs a heuristic
    // that reads "The rule is this: say it once" as one, and splitting a writer's prose
    // is worse than carrying one extra line into a field they can see and edit. Pinned
    // as a KNOWN limit rather than left to be discovered (ADR 0182, OPEN-QUESTIONS B10).
    const file = new File(['Tone of voice: Plain\nDeliverables: three films'], 'brief.txt')
    const result = await fill(file, CAMPAIGN_BRIEF_PROFILE)
    expect(result.brief.fields['tone-of-voice']).toBe('Plain\nDeliverables: three films')
  })

  it('fills from a Markdown brief’s own headings', async () => {
    const file = new File(['# Brief\n## Tone of voice\nPlain\n## Audience\nBakers'], 'brief.md')
    const result = await fill(file, CAMPAIGN_BRIEF_PROFILE)
    expect(result.brief.fields).toEqual({ 'tone-of-voice': 'Plain', audience: 'Bakers' })
  })

  it('says what a Word brief carried that has no home here', async () => {
    const bytes = zipArchive([
      { path: 'word/document.xml', content: `<?xml version="1.0"?><w:document xmlns:w="${NS}"><w:body><w:tbl><w:tr><w:tc><w:p><w:r><w:t>In a table</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>` },
    ], '2026-09-04T00:00:00.000Z')
    const reading = await readBriefFile(new File([new Uint8Array(bytes)], 'tabled.docx'), CAMPAIGN_BRIEF_PROFILE.fields)
    expect(reading.left).toContain('table layout (the words in the cells came across)')
  })

  it.each([
    ['a file it does not read', new File(['x'], 'brief.pdf')],
    ['a Word file that is not one', new File([new Uint8Array([1, 2, 3])], 'broken.docx')],
  ])('refuses %s', async (_name, file) => {
    await expect(readBriefFile(file, CAMPAIGN_BRIEF_PROFILE.fields)).rejects.toBeInstanceOf(UnreadableBriefFileError)
  })
})

describe('the text of a file a material keeps (ADR 0244 §1)', () => {
  it("reads a Word file's paragraphs, a blank line between each, headings included", async () => {
    const file = wordBrief([
      { text: 'Findings', heading: true },
      { text: 'The operators disabled the safety systems.' },
      { text: '' },
      { text: 'The design had a positive void coefficient.' },
    ])
    expect(await readMaterialText(file)).toBe(
      'Findings\n\nThe operators disabled the safety systems.\n\nThe design had a positive void coefficient.',
    )
  })

  it('reads a text or Markdown file as it was written, with its line endings made one', async () => {
    expect(await readMaterialText(new File(['one\r\ntwo\rthree'], 'notes.txt'))).toBe('one\ntwo\nthree')
    expect(await readMaterialText(new File(['# Heading\n\nBody'], 'Notes.MD'))).toBe('# Heading\n\nBody')
  })

  it('reads no text from a kind it has no reader for, or from a Word file it cannot open', async () => {
    expect(await readMaterialText(new File([new Uint8Array([37, 80, 68, 70])], 'report.pdf', { type: 'application/pdf' }))).toBeNull()
    expect(await readMaterialText(new File([new Uint8Array([137, 80, 78, 71])], 'map.png', { type: 'image/png' }))).toBeNull()
    expect(await readMaterialText(new File(['not a zip'], 'broken.docx'))).toBeNull()
  })
})
