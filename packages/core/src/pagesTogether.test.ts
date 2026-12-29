import { describe, expect, it } from 'vitest'
import type { StudioDocument } from './document'
import { withAnswer } from './answers'
import { asksOf, pagesTogetherHtml, type PagesTogether } from './pagesTogether'

const DAY = '2026-02-08T10:00:00.000Z'
const LANGUAGE = { code: 'ar', dir: 'rtl' } as const

/** A page with a word of its own in what is sent and a `SECRET-` in everything else. */
const idea = (id: string, title: string, body: string): StudioDocument =>
  withAnswer(
    {
      id,
      formatId: 'landing',
      status: 'final',
      title,
      notes: 'SECRET-notes',
      createdAt: DAY,
      updatedAt: DAY,
      sections: [
        {
          id: `${id}-s`, title: 'Headline', body, role: 'SECRET-role', threads: ['SECRET-thread'], handoffNote: 'SECRET-handoff', notes: 'SECRET-part-notes',
          links: [{ id: 'SECRET-link', materialId: 'm' }],
        },
        { id: `${id}-empty`, title: 'SECRET-empty', body: ' ' },
      ],
      materials: [{ id: 'm', title: 'SECRET-material', body: 'SECRET-source' }],
      deliverables: { screenNotes: [{ id: 'n', text: 'SECRET-screen' }] },
      brief: { promise: 'SECRET-brief' },
    } as unknown as StudioDocument,
    { said: 'change', on: { page: true }, note: 'SECRET-request' },
    { commentId: `${id}-c`, anchorId: 'a', now: DAY, author: { id: 'SECRET-person', name: 'SECRET-name' } },
  )

const input: PagesTogether = {
  project: 'روا في الرياض',
  from: 'نورة',
  language: LANGUAGE,
  pages: [
    { document: idea('a', 'هالة تشرح', 'ما نحمّصها إلا إذا طلبتها'), format: null },
    { document: idea('b', 'رنا، عمّان', 'خلصت قهوتك؟'), format: null },
  ],
  pictures: [],
}

describe('pages sent together', () => {
  it('holds the chosen words, a mark for each page, and nothing else', () => {
    const html = pagesTogetherHtml(input)
    for (const words of ['روا في الرياض', 'من <bdi dir="rtl">نورة</bdi>', 'هالة تشرح', 'ما نحمّصها إلا إذا طلبتها', 'رنا، عمّان', 'خلصت قهوتك؟', 'data-answer="1"', 'data-answer="2"', 'data-section-id="a-s"']) expect(html).toContain(words)
    expect(html).not.toContain('SECRET')
    expect(html).not.toContain('data-answer="3"')
    expect(html).toContain('<html lang="ar" dir="rtl">')
  })

  it('says what each mark stands for, with its words as they were sent', () => {
    expect(asksOf(input).map(({ on, documentId, covers }) => [on, documentId, covers.map(({ body }) => body)])).toEqual([
      ['1', 'a', ['ما نحمّصها إلا إذا طلبتها']],
      ['2', 'b', ['خلصت قهوتك؟']],
    ])
  })

  it('one page has its own name on top, once', () => {
    const html = pagesTogetherHtml({ ...input, pages: input.pages.slice(0, 1) })
    expect(html).toMatch(/<h1[^>]*>هالة تشرح<\/h1>/)
    expect(html.match(/>هالة تشرح</g)).toHaveLength(2) // the tab's title and the heading
  })

  it('a part named as its page is says the name once', () => {
    const { document } = input.pages[0]!
    const named = { ...document, title: 'The empty bag', sections: [{ ...document.sections[0]!, title: 'The empty bag' }] } as StudioDocument
    const html = pagesTogetherHtml({ ...input, pages: [{ document: named, format: null }, input.pages[0]!] })
    expect(html.split('>The empty bag<')).toHaveLength(2)
  })

  it('a slide is headed by its number, and what was asked about is still the slide as it is kept', () => {
    const format = { structureTemplate: [{ role: 'slide', label: 'Slide', labels: { ar: 'الشريحة' }, rows: { many: 'Slides', count: ['slide', 'slides'] } }] } as never
    const slides = { ...input.pages[0]!.document, sections: ['واحد', 'اثنان'].map((body, at) => ({ id: `s${at}`, role: 'slide', title: 'الشريحة', body })) } as unknown as StudioDocument
    const sent = { ...input, pages: [{ document: slides, format }] }
    for (const name of ['>الشريحة 1<', '>الشريحة 2<']) expect(pagesTogetherHtml(sent)).toContain(name)
    expect(asksOf(sent)[0]!.covers.map(({ title }) => title)).toEqual(['الشريحة', 'الشريحة'])
  })

  it('a picture goes as itself, by its name', () => {
    const box = { id: 'm', title: 'box-proof-3.png', body: 'SECRET-read', file: { key: 'SECRET-key', name: 'x', type: 'image/png', size: 1 } }
    const document = { ...input.pages[0]!.document, materials: [box] } as unknown as StudioDocument
    const sent = { ...input, language: { code: 'en', dir: 'ltr' as const }, pages: [], pictures: [{ document, material: box as never, src: 'data:image/jpeg;base64,AAAA' }] }
    const html = pagesTogetherHtml(sent)
    expect(html).toContain('<img src="data:image/jpeg;base64,AAAA" alt="box-proof-3.png">')
    expect(html).not.toContain('SECRET')
    expect(asksOf(sent)[0]).toMatchObject({ materialId: 'm', covers: [{ body: 'SECRET-key' }] })
  })

  it('words that look like markup are words', () => {
    const html = pagesTogetherHtml({ ...input, project: '<img src=x>', pages: [{ document: idea('a', '<script>1</script>', '<b>x</b>'), format: null }] })
    expect(html).not.toMatch(/<script>|<b>x|<img src=x>/)
  })
})
