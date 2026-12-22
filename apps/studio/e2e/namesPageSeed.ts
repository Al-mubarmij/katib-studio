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
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'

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

/** Write the project, its list already holding `word` and `absent`, and read the library again. */
export async function writeNamesProject(page: Page, language: NamesLanguage): Promise<void> {
  const words = NAMES[language]
  await page.goto('/')
  await expect(page.locator('body')).not.toBeEmpty()
  const now = new Date().toISOString()
  const document = (id: string, title: string, sections: { title: string; body: string }[], deliverables?: object) => ({
    id,
    projectId: 'names-project',
    title,
    formatId: 'format.long-video',
    status: 'draft',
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
      lexicon: [
        { id: 'the-word', word: words.word },
        { id: 'the-absent', word: words.absent },
      ],
    },
  })
  await page.reload()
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
