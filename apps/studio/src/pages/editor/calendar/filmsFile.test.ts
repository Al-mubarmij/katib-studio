/** The two files the person who films gets, read back as they open (ADR 0258; job 22). */
import { describe, expect, it } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import { publishLanguageFor } from '@katib/packs'
import { unzipEntry, wordRows } from '@/testWord'
import { filmsToShoot } from './filmsFile'

const [HTML, WORD] = ['publish.campaign.films-html', 'publish.campaign.films-docx'] as const
const PROJECT = { title: 'روا، افتتاح الرياض', metadata: { projectTypeId: 'project.campaign' } } as unknown as Project
const part = (id: string, role: string, body: string, more: object = {}) => ({ id, role, title: '', body, ...more })
const film = (id: string, more: object = {}): StudioDocument =>
  ({
    id, projectId: 'cafe', title: 'من المحمصة إلى الفنجان', formatId: 'format.instagram-reel', status: 'draft', createdAt: '', updatedAt: '', day: '2027-03-20', hour: '21:00', makes: 'Reem',
    sections: [
      part('a1', 'seen', 'يد تفتح كيس القهوة'),
      part('b1', 'on-screen', 'محمّصة أمس'),
      part('c1', 'said', 'هذي القهوة تحمّصت أمس.\n\nأمس، مو الشهر الماضي.', { plannedSeconds: 3, speaker: 'مها', marks: [{ kind: 'bold', start: 0, end: 3 }] }),
      part('a2', 'seen', 'باب المحمصة', { handoffNote: 'Film at <noon>' }),
      part('b2', 'on-screen', ''),
      part('c2', 'said', '', { plannedSeconds: 5 }),
      part('a3', 'seen', 'الفنجان'),
      part('cap', 'caption', 'CAPTION-WORDS'),
    ],
    ...more,
  }) as unknown as StudioDocument
const stories = (more: object = {}) =>
  film('stories', {
    title: 'Opening day', formatId: 'format.instagram-stories', day: '2027-03-10', hour: undefined, makes: undefined,
    sections: [part('s1', 'seen', 'The door'), part('t1', 'on-screen', 'We open at 7'), part('u1', 'said', ''), part('v1', 'to-tap', 'rawa.sa'), part('s2', 'seen', 'The queue'), part('v2', 'to-tap', 'Poll: hot or iced?')],
    ...more,
  })

async function filesOf(posts: StudioDocument[], language = 'en', project = PROJECT) {
  const made = await filmsToShoot(posts, project, publishLanguageFor(language), { speakingWpm: 150 })
  const page = made.files[HTML] as string | undefined
  const word = made.files[WORD] as Uint8Array | undefined
  return { why: made.why?.[HTML], page: page === undefined ? null : new DOMParser().parseFromString(page, 'text/html'), xml: word ? new DOMParser().parseFromString(new TextDecoder().decode(unzipEntry(word, 'word/document.xml')), 'application/xml') : null }
}
const tablesOf = (page: Document | null) => [...page!.querySelectorAll('.film')].map((one) => [...one.querySelectorAll('tr')].map((row) => [...row.children].map((cell) => [...cell.children].map((line) => line.textContent).join('|') || cell.textContent)))

describe('the page a film is shot from', () => {
  it('has every film and day of stories in the order they go out, one to a page, and no caption', async () => {
    const { page, xml } = await filesOf([film('reel'), stories(), film('later', { title: 'No day', day: undefined, hour: undefined })])
    expect([...page!.querySelectorAll('h2')].map((name) => name.textContent)).toEqual(['Opening day', 'من المحمصة إلى الفنجان', 'No day'])
    const [day, reel] = tablesOf(page)
    expect(day).toEqual([
      ['Story', 'Seen', 'On screen', 'To tap'],
      ['1', 'The door', 'We open at 7', 'rawa.sa'],
      ['2', 'The queue', '', 'Poll: hot or iced?'],
    ])
    expect(reel).toEqual([
      ['Time', 'Seen', 'On screen', 'Said', 'Notes'],
      ['0:00|3 s', 'يد تفتح كيس القهوة', 'محمّصة أمس', 'مها:|هذي القهوة تحمّصت أمس.|أمس، مو الشهر الماضي.', ''],
      ['0:03|5 s', 'باب المحمصة', '', '', 'Film at <noon>'],
      ['0:08', 'الفنجان', '', '', ''],
    ])
    for (const file of [page!, xml!]) expect(file.documentElement.textContent).not.toContain('CAPTION-WORDS')
    expect(page!.body.textContent).toContain('Instagram reel · 3 shots, 0:08 · goes out Saturday, March 20, 21:00 · filmed by Reem')
    // The Word file has the same rows, a page to each film.
    const words = wordRows(xml)
    expect(words.slice(0, 3)).toEqual(day)
    expect(words[4]).toEqual(['0:00\n\n3 s', 'يد تفتح كيس القهوة', 'محمّصة أمس', 'مها:\n\nهذي القهوة تحمّصت أمس.\n\nأمس، مو الشهر الماضي.', ''])
    expect(xml!.getElementsByTagName('w:sectPr')).toHaveLength(3)
  })

  it('sets the words to say largest, with their marks, each line the way it runs', async () => {
    const { page, xml } = await filesOf([film('reel')])
    const said = page!.querySelectorAll('tbody tr')[0]!.children[3]!
    expect(said.className).toBe('largest')
    expect(said.querySelector('strong')?.textContent).toBe('هذي')
    expect([...said.querySelectorAll('p')].map((line) => line.dir)).toEqual(['rtl', 'rtl', 'rtl'])
    const cells = [...xml!.getElementsByTagName('w:tr')[1]!.getElementsByTagName('w:tc')]
    expect(cells.map((cell) => cell.getElementsByTagName('w:sz')[0]?.getAttribute('w:val') ?? null)).toEqual([null, null, '28', '40', null])
  })

  it('speaks the folder’s language, with Arabic counts and the project’s digits', async () => {
    const digits = { ...PROJECT, metadata: { ...PROJECT.metadata, numerals: 'arab' } } as Project
    const { page, xml } = await filesOf([film('reel')], 'ar', digits)
    expect(page!.documentElement.dir).toBe('rtl')
    expect(tablesOf(page)[0]!.slice(0, 2).map((row) => row[0])).toEqual(['الوقت', '٠:٠٠|٣ ث'])
    expect(page!.body.textContent).toContain('٣ لقطات، ٠:٠٨')
    expect(page!.body.textContent).toContain('تصوير: \u2068Reem\u2069')
    expect(xml!.getElementsByTagName('w:bidiVisual')).toHaveLength(1)
  })

  it('leaves out one with nothing written, and says why where there is none', async () => {
    const empty = film('empty', { title: 'Empty', sections: film('x').sections.map((section) => ({ ...section, body: '', handoffNote: undefined })) })
    const { page } = await filesOf([film('reel'), empty])
    expect(page!.querySelectorAll('.film')).toHaveLength(1)
    expect((await filesOf([empty])).why).toBe('No film or story is written yet.')
    expect((await filesOf([])).why).toBe('No films or stories yet.')
  })
})
