/**
 * The project the checks of one name in two forms read (VD-4, ADR 0257): two documents and a list
 * of names, in English and in Arabic. Not a `.spec` file. The records' ids are
 * `namesPageSeed.ts`'s, so its `storedJob` reads these too.
 *
 * In the first document `word` stands `kept` times in the list's own form and `others` times in
 * `other`: in a title, in bold, and (in Arabic) with و and ل attached. It also holds what is no
 * second form: a word that only contains a listed name, a listed name beside a different word
 * (ى and ي, in Arabic), and in Arabic the name once with a diacritic. `phrase` is on no list and
 * stands in two forms. The second document has the name once in each form.
 */
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import type { StoredName } from './namesPageSeed'
import { openLibrary, reloadInLibrary } from './library'

export const FORMS = {
  en: {
    project: 'Two spellings',
    word: 'Nimbus',
    other: 'nimbus',
    kept: 2,
    others: 3,
    /** How many of `kept` change to `other`: the first opens a sentence, and has its capital either way. */
    keptLines: 1,
    beside: 'Ali',
    title: 'What nimbus is',
    body: 'Nimbus opened in May. The team behind nimbus met the Prime Minister twice.\n\nWe like Nimbus, and nimbus likes us. Ali checked the Alignment with every prime minister.',
    /** The words in bold, the name among them. */
    bold: 'nimbus met',
    boldAfter: 'Nimbus met',
    /** The two titles and bodies once every place is `word`. */
    after:
      'What Nimbus is\nNimbus opened in May. The team behind Nimbus met the Prime Minister twice.\n\nWe like Nimbus, and Nimbus likes us. Ali checked the Alignment with every prime minister.',
    /** The same once every place is `other`; a sentence's first letter keeps its capital. */
    afterOther:
      'What nimbus is\nNimbus opened in May. The team behind nimbus met the Prime Minister twice.\n\nWe like nimbus, and nimbus likes us. Ali checked the Alignment with every prime minister.',
    phrase: ['Prime Minister', 'prime minister'],
    second: { title: 'Later', body: 'They kept nimbus running, and Nimbus is old now.' },
    secondAfter: 'Later\nThey kept Nimbus running, and Nimbus is old now.',
    third: 'NiMbus',
  },
  ar: {
    project: 'رسمان لاسم واحد',
    word: 'أحمد',
    other: 'احمد',
    kept: 2,
    others: 3,
    keptLines: 2,
    beside: 'هدى',
    title: 'رحلة احمد',
    body: 'وصل أحمد إلى البيت مبكرًا، ثم خرج واحمد الصغير نائم، فلم يره أحد من أهل إفريقيا.\n\nقال لاحمد صديقه إن أَحمد غيره، وإن هدي البيت كثير، وإن الأحمدي من افريقيا.',
    bold: 'واحمد الصغير',
    boldAfter: 'وأحمد الصغير',
    after:
      'رحلة أحمد\nوصل أحمد إلى البيت مبكرًا، ثم خرج وأحمد الصغير نائم، فلم يره أحد من أهل إفريقيا.\n\nقال لأحمد صديقه إن أَحمد غيره، وإن هدي البيت كثير، وإن الأحمدي من افريقيا.',
    afterOther:
      'رحلة احمد\nوصل احمد إلى البيت مبكرًا، ثم خرج واحمد الصغير نائم، فلم يره أحد من أهل إفريقيا.\n\nقال لاحمد صديقه إن احمد غيره، وإن هدي البيت كثير، وإن الأحمدي من افريقيا.',
    phrase: ['إفريقيا', 'افريقيا'],
    second: { title: 'بعد ذلك', body: 'عاد احمد وحده، واستقبله أحمد الصغير.' },
    secondAfter: 'بعد ذلك\nعاد أحمد وحده، واستقبله أحمد الصغير.',
    third: 'آحمد',
  },
} as const

export type FormsLanguage = keyof typeof FORMS

export const formsNames = (language: FormsLanguage): StoredName[] => [
  { id: 'the-beside', word: FORMS[language].beside },
  { id: 'the-word', word: FORMS[language].word },
]

export async function writeFormsProject(page: Page, language: FormsLanguage): Promise<void> {
  const words = FORMS[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const now = new Date().toISOString()
  const start = words.body.indexOf(words.bold)
  const document = (id: string, title: string, section: object) => ({
    id,
    projectId: 'names-project',
    title,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: `${id}-s1`, ...section }],
    notes: '',
    materials: [],
    createdAt: now,
    updatedAt: now,
  })
  await putRecord(
    page,
    'documents',
    document('names-one', words.project, {
      title: words.title,
      body: words.body,
      marks: [{ kind: 'bold', start, end: start + words.bold.length }],
    }),
  )
  await putRecord(page, 'documents', document('names-two', words.second.title, words.second))
  await putRecord(page, 'projects', {
    id: 'names-project',
    title: words.project,
    createdAt: now,
    updatedAt: now,
    documentIds: ['names-one', 'names-two'],
    sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', ...(language === 'ar' ? { language: 'ar' } : {}), lexicon: formsNames(language) },
  })
  await reloadInLibrary(page)
}

/** The page's words, its title and its paragraphs, as the writer reads them. */
export const pageText = (page: Page): Promise<string> =>
  page.locator('.ProseMirror').first().evaluate((root) => {
    const heading = root.querySelector('.pc-heading-text')?.textContent ?? ''
    return `${heading}\n${[...root.querySelectorAll('.pc-para')].map((paragraph) => paragraph.textContent ?? '').join('\n\n')}`
  })

/** The words on the page in bold. */
export const boldText = (page: Page): Promise<string> =>
  page
    .locator('.ProseMirror .pc-para')
    .first()
    .evaluate((root) => [...root.querySelectorAll('*')].filter((element) => element.children.length === 0 && Number(getComputedStyle(element).fontWeight) >= 600).map((element) => element.textContent).join(''))

/** "Nimbus" is said to be in two forms. An Arabic name has the marks of its own language, set apart. */
export const inTwoForms = (name: string, count = 'two') =>
  `${/\p{Script=Arabic}/u.test(name) ? `«\u2068${name}\u2069»` : `“${name}”`} appears in ${count} different forms.`
