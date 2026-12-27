/** The two files the designer gets, read back as they open (ADR 0258; job 58). */
import { inflateRawSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import { publishLanguageFor } from '@katib/packs'
import { slideSheets } from './slidesFile'

const [HTML, WORD] = ['publish.campaign.slides-html', 'publish.campaign.slides-docx'] as const
const PROJECT = { title: 'روا، افتتاح الرياض', metadata: { projectTypeId: 'project.campaign' } } as unknown as Project
const PRICE = 'نحمّصها بعد ما تطلب.\n89 ريالًا\nفي الشهر.'
const post = (more: object = {}): StudioDocument =>
  ({
    id: 'carousel', projectId: 'cafe', title: 'ليش قهوتك طعمها قديم؟', formatId: 'format.instagram-carousel', status: 'draft', createdAt: '', updatedAt: '', day: '2027-03-17', hour: '20:00',
    sections: [
      { id: 'a', role: 'slide', title: 'الشريحة', body: 'ليش قهوتك طعمها قديم؟ ☕️' },
      { id: 'b', role: 'slide', title: 'الشريحة', body: '3 أيام من المحمصة إلى بابك.' },
      { id: 'c', role: 'slide', title: 'الشريحة', body: PRICE, marks: [{ kind: 'bold', start: PRICE.indexOf('89'), end: PRICE.indexOf('89') + 9 }], meaning: 'We roast it after you order. <89 riyals> a month.', handoffNote: 'The price is the big word.' },
      { id: 'cap', role: 'caption', title: 'الكابشن', body: 'CAPTION-WORDS' },
    ],
    ...more,
  }) as unknown as StudioDocument
const ENGLISH = { translations: [{ id: 't', language: 'English', code: 'en', sections: { a: 'Why does your coffee taste old?', c: 'We roast it after you order.\n89 riyals\na month.', cap: 'CAPTION-WORDS' } }] }

/** As `exportDocx.test.ts` opens the package it reads. */
function unzipEntry(zip: Uint8Array, path: string): Uint8Array {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength)
  // The end-of-central-directory record, found by scanning back for its signature.
  let eocd = zip.length - 22
  while (eocd >= 0 && view.getUint32(eocd, true) !== 0x06054b50) eocd -= 1
  if (eocd < 0) throw new Error('not a zip file')

  const count = view.getUint16(eocd + 10, true)
  let cursor = view.getUint32(eocd + 16, true)
  for (let index = 0; index < count; index += 1) {
    const method = view.getUint16(cursor + 10, true)
    const compressed = view.getUint32(cursor + 20, true)
    const nameLength = view.getUint16(cursor + 28, true)
    const extraLength = view.getUint16(cursor + 30, true)
    const commentLength = view.getUint16(cursor + 32, true)
    const localOffset = view.getUint32(cursor + 42, true)
    const name = new TextDecoder().decode(zip.subarray(cursor + 46, cursor + 46 + nameLength))
    if (name === path) {
      const localName = view.getUint16(localOffset + 26, true)
      const localExtra = view.getUint16(localOffset + 28, true)
      const start = localOffset + 30 + localName + localExtra
      const bytes = zip.subarray(start, start + compressed)
      return method === 0 ? bytes : new Uint8Array(inflateRawSync(bytes))
    }
    cursor += 46 + nameLength + extraLength + commentLength
  }
  throw new Error(`${path} is not in the archive`)
}

async function filesOf(document: StudioDocument, language = 'en', project = PROJECT) {
  const made = (await slideSheets([document], project, publishLanguageFor(language)))[document.id]!
  const page = made.files[HTML] as string | undefined
  const word = made.files[WORD] as Uint8Array | undefined
  return { why: made.why?.[HTML], page: page === undefined ? null : new DOMParser().parseFromString(page, 'text/html'), xml: word ? new DOMParser().parseFromString(new TextDecoder().decode(unzipEntry(word, 'word/document.xml')), 'application/xml') : null }
}
const rowsOf = (page: Document | null) => [...page!.querySelectorAll('tr')].map((row) => [...row.children].map((cell) => cell.innerHTML.replace(/<br>/g, '\n').replace(/<\/p><p[^>]*>/g, '\n\n').replace(/<[^>]+>/g, '')))
/** A Word table's cells, a break and a paragraph as their own lines. */
const wordRows = (xml: Document | null) =>
  [...xml!.getElementsByTagName('w:tr')].map((row) =>
    [...row.getElementsByTagName('w:tc')].map((cell) =>
      [...cell.getElementsByTagName('w:p')].map((line) => [...line.getElementsByTagName('*')].map((one) => (one.tagName === 'w:t' ? one.textContent : one.tagName === 'w:br' ? '\n' : '')).join('')).join('\n\n'),
    ),
  )

describe('the sheet a designer lays the slides out from', () => {
  it('has the slides in order, their words, what they mean, the English and the notes, and no caption', async () => {
    const { page, xml } = await filesOf(post(ENGLISH))
    const rows = [
      ['', 'Arabic slide', 'Meaning', 'English slide', 'Notes'],
      ['1', 'ليش قهوتك طعمها قديم؟ ☕️', '', 'Why does your coffee taste old?', ''],
      ['2', '3 أيام من المحمصة إلى بابك.', '', '', ''],
      ['3', PRICE, 'We roast it after you order. &lt;89 riyals&gt; a month.', 'We roast it after you order.\n89 riyals\na month.', 'The price is the big word.'],
    ]
    expect(rowsOf(page)).toEqual(rows)
    expect(wordRows(xml)).toEqual(rows.map((row) => row.map((cell) => cell.replace('&lt;', '<').replace('&gt;', '>'))))
    expect(page!.documentElement.textContent).not.toContain('CAPTION-WORDS')
    expect(xml!.documentElement.textContent).not.toContain('CAPTION-WORDS')
    const about = 'Instagram carousel · 3 slides in Arabic, 2 in English · goes out Wednesday, March 17, 20:00 · In Arabic slide 1 is on the right'
    expect(page!.body.textContent).toContain(about)
    expect(xml!.documentElement.textContent).toContain(about)
  })

  it('keeps the big word bold and each line the way its words run, in both', async () => {
    const { page, xml } = await filesOf(post(ENGLISH))
    const cell = page!.querySelectorAll('tbody tr')[2]!
    expect(cell.querySelector('strong')?.textContent).toBe('89 ريالًا')
    expect([...cell.querySelectorAll('p')].map((line) => line.dir)).toEqual(['rtl', 'ltr', 'ltr', 'ltr'])
    const cells = [...xml!.getElementsByTagName('w:tr')[3]!.getElementsByTagName('w:tc')]
    const bold = [...cells[1]!.getElementsByTagName('w:r')].filter((run) => run.getElementsByTagName('w:b').length > 0 || run.getElementsByTagName('w:bCs').length > 0)
    expect(bold.map((run) => run.textContent)).toEqual(['89 ريالًا'])
    expect(cells.map((one) => [...one.getElementsByTagName('w:bidi')].some((bidi) => bidi.getAttribute('w:val') !== 'false'))).toEqual([false, true, false, false, false])
  })

  it('has no column for a translation that says nothing of the slides, or for notes nobody wrote', async () => {
    const plain = post({ sections: post().sections.map(({ meaning: _m, handoffNote: _n, ...section }) => section), translations: [{ id: 't', language: 'English', code: 'en', sections: { cap: 'x' } }] })
    const { page, xml } = await filesOf(plain)
    expect(rowsOf(page)[0]).toEqual(['', 'Arabic slide'])
    expect(wordRows(xml)[0]).toEqual(['', 'Arabic slide'])
  })

  it('speaks the folder’s language, with Arabic counts and the project’s digits', async () => {
    const digits = { ...PROJECT, metadata: { ...PROJECT.metadata, numerals: 'arab' } } as Project
    const { page, xml } = await filesOf(post(ENGLISH), 'ar', digits)
    expect(page!.documentElement.dir).toBe('rtl')
    expect(rowsOf(page)[0]).toEqual(['', 'الشريحة بالعربية', 'المعنى', 'الشريحة بالإنجليزية', 'ملاحظات'])
    expect(rowsOf(page).slice(1).map(([number]) => number)).toEqual(['١', '٢', '٣'])
    expect(rowsOf(page)[2]![1]).toBe('٣ أيام من المحمصة إلى بابك.')
    expect(page!.body.textContent).toContain('٣ شرائح بالعربية و٢ بالإنجليزية')
    // The number after a Latin name is not read as the name's.
    expect(page!.body.textContent).toContain('Instagram carousel \u200F·\u200F ٣')
    expect(page!.body.textContent).toContain('الشريحة الأولى بالعربية على اليمين')
    expect(xml!.getElementsByTagName('w:bidiVisual').length).toBe(1)
  })

  it('says why where nothing is there to lay out', async () => {
    const empty = post({ sections: post().sections.map((section) => ({ ...section, body: '' })) })
    expect((await filesOf(empty)).why).toBe('No slide is written yet.')
    expect((await filesOf(post({ sections: [post().sections[3]] }))).why).toBe('This page has no slides.')
  })

  it('has the words of one picture too, with no count of slides', async () => {
    const { page } = await filesOf(post({ formatId: 'format.instagram-post', sections: [{ id: 'p', role: 'on-picture', title: 'On the picture', body: 'Nine riyals' }, post().sections[3]] }))
    expect(rowsOf(page)).toEqual([['', 'English'], ['', 'Nine riyals']])
    expect(page!.body.textContent).toContain('Instagram post · goes out Wednesday, March 17, 20:00')
  })
})
