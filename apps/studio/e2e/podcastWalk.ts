/**
 * WHAT IS TYPED IN THE WALK OF A PODCAST'S JOURNEY (P-3c, ADR 0238;
 * `reference/patterns/journeys/a-podcast-episode.md`), and the show it starts from. Not a `.spec`
 * file.
 *
 * The type is not offered yet, so step 1 writes the show as New project makes it: its three pages
 * with nothing in them, and no episode. Steps 5 and 10 are the guest's, and wait for the guest's
 * sheet (P-2b).
 */
import { test, type Page } from '@playwright/test'
import { showDocuments, writeShow, type ShowLanguage } from './podcastSeed'
import type { Folder } from './podcastFolder'

export const WALK = {
  en: {
    intro: 'You are listening to Bread and Salt.',
    outro: 'Bread and Salt is made in Amman.',
    idea: ['The bakery that never closed', 'Ask who lights the oven at three.'],
    theme: ['How they started', 'Who taught you to bake?'],
    topics: ['The oven', 'What bread costs'],
    question: 'Who lights it now?',
    tease: 'After the break, the night the oven went out.',
    sponsor: ['Rihla Olive Oil', 'This episode is sponsored by Rihla Olive Oil.', 'sponsored by Rihla Olive Oil'],
    cue: 'Theme, ten seconds, then under',
    break: 'Break',
  },
  ar: {
    intro: 'تستمعون إلى خبز وملح.',
    outro: 'يُنتج خبز وملح في عمّان.',
    idea: ['فرن لا ينطفئ', 'اسأل من يوقد الفرن عند الثالثة.'],
    theme: ['البدايات', 'من علّمك الخبز؟'],
    topics: ['الفرن', 'ثمن الرغيف'],
    question: 'من يوقده اليوم؟',
    tease: 'بعد الفاصل، ليلة انطفأ الفرن.',
    sponsor: ['زيت رحلة', 'هذه الحلقة برعاية زيت رحلة.', 'برعاية زيت رحلة'],
    cue: 'موسيقى البرنامج عشر ثوانٍ ثم تخفت',
    break: 'فاصل',
  },
} as const

/** The show as New project makes it: Episode template, Ideas and Questions, with no word in them. */
export const newShow = (page: Page, language: ShowLanguage): Promise<void> =>
  writeShow(page, language, () =>
    showDocuments(language)
      .filter(({ id }) => ['ideas', 'questions', 'template'].includes(id))
      .map((document) => (document.id === 'template' ? document : { ...document, sections: [{ id: `${document.id}-1`, title: '', body: '' }] })),
  )

/** The journey's rows, in its own words. */
export const STEPS = [
  '1. makes the show',
  '2. writes what every episode has',
  '3. adds an idea with its notes',
  '4. makes it an episode',
  '5. chooses the guest, reads what is known of them',
  '6. plans the questions, some from the show’s own',
  '7. gives each part its length',
  '8. places the breaks, writes the reads',
  '9. times it and cuts it to length',
  '10. sends the guest the topics',
  '11. hands the episode over',
  '12. marks it recorded, later published',
] as const

export const step = <T,>(row: number, does: () => Promise<T>): Promise<T> => test.step(STEPS[row - 1]!, does)
/** A row of the journey nothing can be done in yet. */
export const waits = (row: number, on: string) =>
  test.step(`${STEPS[row - 1]} (waits: ${on})`, () => {
    test.info().annotations.push({ type: 'waits', description: `${STEPS[row - 1]}: ${on}` })
  })

/** Everything typed that belongs in the folder is there, in the file it belongs in; what is the
 *  writer's is in none. The names of the files where something is wrong. */
export function wrongIn({ file, files }: Folder, language: ShowLanguage, cut: string): string[] {
  const w = WALK[language]
  const [prompter, script, table, page] = [file(/teleprompter\.txt$/), file(/script\.md$/), file(/run-of-show\.csv$/), file(/run-of-show\.html$/)]
  const wrong: string[] = []
  const inIt = (name: string, content: string, words: readonly string[]) => wrong.push(...words.filter((each) => !content.includes(each)).map((each) => `${name} has no “${each}”`))
  inIt('teleprompter', prompter, [w.intro, w.outro, w.question, w.tease, w.sponsor[1], `[${w.cue}]`, `[${w.break}]`])
  inIt('script', script, [w.intro, w.outro, w.idea[1], w.theme[1], w.tease, w.sponsor[1], `[${w.cue}]`, `## ${w.break}`])
  for (const [name, content] of [['csv', table], ['page', page]] as const) {
    inIt(name, content, [w.break, w.sponsor[0], w.cue])
    // The break's ads, and the words before them.
    if (!/\b1:3\d\b/.test(content)) wrong.push(`${name} has no length for the break`)
  }
  for (const [path, content] of files) if (!path.endsWith('START-HERE.html') && content.includes(cut)) wrong.push(`${path} still has the part that was cut`)
  return wrong
}
