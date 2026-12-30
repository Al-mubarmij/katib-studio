/**
 * The project the checks of a name's own page read (VD-2, ADR 0257): two documents written into
 * this browser's library as the studio keeps them (`libraryLoadHelpers.ts`'s `putRecord`), in
 * English and in Arabic. Not a `.spec` file: no assertions here beyond the steps' own.
 *
 * `word` stands in the first document's first title once and its body twice, the second time far
 * from the start of a long paragraph, and once in the second document: four places in two
 * documents. `alias`, another spelling of the same name, stands once in each. In the Arabic text
 * the word's second place in the body carries an attached و and the second document's an attached
 * ب, which are part of the same written word and not of the name. `absent` is in neither.
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export const NAMES = {
  en: {
    project: 'Two episodes',
    titles: ['Episode one', 'Episode two'],
    word: 'Khartoum',
    alias: 'Al-Khurtum',
    absent: 'Port Sudan',
    renamed: 'Omdurman',
    first: {
      title: 'Khartoum at dawn',
      paragraph:
        'The road to Khartoum runs north along the river for two days, past the last petrol station and the railway yard, before the first lights of Khartoum show over the water and the driver slows down at last.',
      other: 'Some still write it Al-Khurtum on the signs.',
    },
    /** What stands right before the word's second place in the long paragraph. */
    beforeSecond: 'the first lights of ',
    /** The end of the long paragraph, which one line round its first place leaves out. */
    tail: 'the driver slows down at last.',
    quiet: { title: 'The market', body: 'A quiet street, and nobody in it.' },
    second: { title: 'The bridge', body: 'They left Khartoum behind them.', other: 'Al-Khurtum, the old men said.' },
    beforeInSecond: 'They left ',
  },
  ar: {
    project: 'حلقتان',
    titles: ['الحلقة الأولى', 'الحلقة الثانية'],
    word: 'الخرطوم',
    alias: 'كرتوم',
    absent: 'بورتسودان',
    renamed: 'أم درمان',
    first: {
      title: 'الخرطوم عند الفجر',
      paragraph:
        'يمتد الطريق إلى الخرطوم شمالًا بمحاذاة النهر يومين كاملين، بعد آخر محطة وقود وساحة القطارات القديمة، وتظهر أولى الأضواء فوق الماء والخرطوم نائمة بعد، ثم يبطئ السائق أخيرًا.',
      other: 'ما زال بعضهم يكتبها كرتوم على اللافتات.',
    },
    beforeSecond: 'فوق الماء و',
    tail: 'ثم يبطئ السائق أخيرًا.',
    quiet: { title: 'السوق', body: 'شارع هادئ لا أحد فيه.' },
    second: { title: 'الجسر', body: 'تركوا أهلهم بالخرطوم وراءهم.', other: 'كرتوم، هكذا قال الشيوخ.' },
    beforeInSecond: 'تركوا أهلهم ب',
  },
} as const

export type NamesLanguage = keyof typeof NAMES

/** One entry of the list, as the project keeps it. */
export interface StoredName {
  id: string
  word: string
  note?: string
  aliases?: string[]
}

/** What the merge's checks say of the two entries that are one place (VD-3). */
export const NOTES = {
  en: { word: 'The capital.', alias: 'As the old signs have it.' },
  ar: { word: 'العاصمة.', alias: 'كما على اللافتات القديمة.' },
} as const

/** The list of the merge's checks: `alias` and `word`, one place under two entries, each with a
 *  note, and the absent name after them. */
export const twoEntries = (language: NamesLanguage): StoredName[] => [
  { id: 'the-alias', word: NAMES[language].alias, note: NOTES[language].alias },
  { id: 'the-word', word: NAMES[language].word, note: NOTES[language].word },
  { id: 'the-absent', word: NAMES[language].absent },
]

/** Write the project, its list holding `word` and `absent` or the list given, and the second
 *  document at `secondIs`, and read the library again. */
export async function writeNamesProject(page: Page, language: NamesLanguage, lexicon?: StoredName[], secondIs = 'draft'): Promise<void> {
  const words = NAMES[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const now = new Date().toISOString()
  const document = (id: string, title: string, sections: { title: string; body: string }[], deliverables?: object, status = 'draft') => ({
    id,
    projectId: 'names-project',
    title,
    formatId: 'format.long-video',
    status,
    sections: sections.map((section, index) => ({ id: `${id}-s${index + 1}`, ...section })),
    notes: '',
    materials: [],
    ...(deliverables ? { deliverables } : {}),
    createdAt: now,
    updatedAt: now,
  })
  await putRecord(
    page,
    'documents',
    document('names-one', words.titles[0], [
      { title: words.first.title, body: `${words.first.paragraph}\n\n${words.first.other}` },
      { title: words.quiet.title, body: words.quiet.body },
    ]),
  )
  await putRecord(
    page,
    'documents',
    // How the word is said is on the second document's own list; the absent name is on no list.
    document(
      'names-two',
      words.titles[1],
      [{ title: words.second.title, body: `${words.second.body}\n\n${words.second.other}` }],
      { terms: [{ id: 'said', term: words.word, respelling: 'khar-TOOM' }] },
      secondIs,
    ),
  )
  await putRecord(page, 'projects', {
    id: 'names-project',
    title: words.project,
    createdAt: now,
    updatedAt: now,
    documentIds: ['names-one', 'names-two'],
    sharedMaterials: [],
    metadata: {
      projectTypeId: 'project.long-video',
      ...(language === 'ar' ? { language: 'ar' } : {}),
      lexicon: lexicon ?? [
        { id: 'the-word', word: words.word },
        { id: 'the-absent', word: words.absent },
      ],
    },
  })
  await reloadInLibrary(page)
}

/** What the browser has selected, and the text of its paragraph before it. */
export function selectedWords(page: Page): Promise<{ words: string; before: string; heading: boolean }> {
  return page.evaluate(() => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return { words: '', before: '', heading: false }
    const range = selection.getRangeAt(0)
    const element = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement
    const block = element?.closest('.pc-heading-text, .pc-para')
    const before = document.createRange()
    if (block) {
      before.selectNodeContents(block)
      before.setEnd(range.startContainer, range.startOffset)
    }
    return {
      words: selection.toString(),
      before: block ? before.toString() : '',
      heading: block?.matches('.pc-heading-text') === true,
    }
  })
}

/** An English sentence that opens with a name, Arabic or not, reads from the left: its full stop
 *  stands after every other letter of its last line, and it starts at its own start edge. */
export async function expectReadsFromTheLeft(sentence: Locator): Promise<void> {
  const edges = await sentence.evaluate((line) => {
    const walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT)
    const texts: Text[] = []
    while (walk.nextNode()) if (walk.currentNode.textContent!.length > 0) texts.push(walk.currentNode as Text)
    const box = (text: Text, at: number) => {
      const range = document.createRange()
      range.setStart(text, at)
      range.setEnd(text, at + 1)
      return range.getBoundingClientRect()
    }
    const last = texts.at(-1)!
    return { start: line.getBoundingClientRect().left, first: box(texts[0]!, 0).left, before: box(last, last.length - 2).left, stop: box(last, last.length - 1).left }
  })
  expect(Math.abs(edges.first - edges.start)).toBeLessThan(2)
  expect(edges.stop).toBeGreaterThan(edges.before)
}

/** The project's list and its two documents' text, as this browser's library holds them now. */
export function storedJob(page: Page): Promise<{ names: StoredName[]; text: string[] }> {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
    })
    const read = <T>(store: string, id: string) =>
      new Promise<T>((resolve, reject) => {
        const reading = db.transaction(store).objectStore(store).get(id)
        reading.onsuccess = () => resolve(reading.result as T)
        reading.onerror = () => reject(reading.error ?? new Error(`${id} was not read`))
      })
    const project = await read<{ metadata: { lexicon: StoredName[] } }>('projects', 'names-project')
    const text: string[] = []
    for (const id of ['names-one', 'names-two']) {
      const document = await read<{ sections: { title: string; body: string }[] }>('documents', id)
      text.push(document.sections.map((section) => `${section.title}\n${section.body}`).join('\n'))
    }
    db.close()
    return { names: project.metadata.lexicon, text }
  })
}
