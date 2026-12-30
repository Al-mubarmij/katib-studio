/**
 * WHAT IS TYPED IN THE WALK OF A PODCAST'S JOURNEY (P-3c, ADR 0238;
 * `reference/patterns/journeys/a-podcast-episode.md`), the journey's rows, and what its folder must
 * have in it and must not. Not a `.spec` file.
 */
import { test } from '@playwright/test'
import type { ShowLanguage } from './podcastSeed'
import type { Folder } from './podcastFolder'

export const WALK = {
  en: {
    about: 'People who cook for a living, on the work nobody at the table sees.',
    intro: 'You are listening to Bread and Salt.',
    outro: 'Bread and Salt is made in Amman.',
    told: 'We record for an hour, from your place.',
    idea: ['The bakery that never closed', 'Ask who lights the oven at three.'],
    guest: 'Salma Osman',
    who: 'Runs a bakery in Amman.',
    line: 'The night the oven went out',
    leaveOut: 'Her brother.',
    theme: ['How they started', 'Who taught you to bake?'],
    topics: ['The oven', 'What bread costs'],
    question: 'Who lights it now?',
    tease: 'After the break, the night the oven went cold.',
    sponsor: ['Rihla Olive Oil', 'This episode is sponsored by Rihla Olive Oil.', 'sponsored by Rihla Olive Oil'],
    cue: 'Theme, ten seconds, then under',
    break: 'Break',
  },
  ar: {
    about: 'طباخون يحكون عن العمل الذي لا يراه من يجلس إلى المائدة.',
    intro: 'تستمعون إلى خبز وملح.',
    outro: 'يُنتج خبز وملح في عمّان.',
    told: 'نسجل ساعة كاملة من مكانك.',
    idea: ['فرن لا ينطفئ', 'اسأل من يوقد الفرن عند الثالثة.'],
    guest: 'سلمى عثمان',
    who: 'تدير مخبزًا في عمّان.',
    line: 'ليلة انطفأ الفرن',
    leaveOut: 'أخوها.',
    theme: ['البدايات', 'من علّمك الخبز؟'],
    topics: ['الفرن', 'ثمن الرغيف'],
    question: 'من يوقده اليوم؟',
    tease: 'بعد الفاصل، حكاية تلك الليلة.',
    sponsor: ['زيت رحلة', 'هذه الحلقة برعاية زيت رحلة.', 'برعاية زيت رحلة'],
    cue: 'موسيقى البرنامج عشر ثوانٍ ثم تخفت',
    break: 'فاصل',
  },
} as const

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

/** Everything typed that belongs in the folder is there, in the file it belongs in; what is the
 *  writer's is in none, and the guest gets the topics and what every guest is told. What was cut
 *  went with the questions in it. The names of the files where something is wrong. */
export function wrongIn({ file, files }: Folder, language: ShowLanguage, show: string): string[] {
  const w = WALK[language]
  const cut = w.topics[1]
  const wrong: string[] = []
  const inIt = (path: RegExp, words: readonly string[]) => wrong.push(...words.filter((each) => !file(path).includes(each)).map((each) => `${path.source} has no “${each}”`))
  inIt(/teleprompter\.txt$/, [w.intro, w.outro, w.idea[1], w.line, w.tease, w.sponsor[1], `[${w.cue}]`, `[${w.break}]`])
  inIt(/script\.md$/, [w.intro, w.outro, w.idea[1], w.line, w.tease, w.sponsor[1], `[${w.cue}]`, `## ${w.break}`])
  for (const table of [/run-of-show\.csv$/, /run-of-show\.html$/]) {
    inIt(table, [w.break, w.sponsor[0], w.cue, w.line])
    // The break's ads, and the words before them, in the figures of the folder's language.
    if (!/\b1:3\d\b|١:٣[٠-٩]/.test(file(table))) wrong.push(`${table.source} has no length for the break`)
  }
  for (const sheet of [/guests-sheet\.html$/, /guests-sheet\.docx$/]) {
    inIt(sheet, [show, w.idea[0], w.topics[0], w.line, w.told])
    const theirs = [w.about, w.intro, w.outro, w.idea[1], w.who, w.leaveOut, w.theme[1], w.question, w.tease, ...w.sponsor, w.cue]
    wrong.push(...theirs.filter((each) => file(sheet).includes(each)).map((each) => `${sheet.source} tells the guest “${each}”`))
  }
  for (const [path, content] of files) {
    if (!path.endsWith('start.html') && content.includes(cut)) wrong.push(`${path} still has the part that was cut`)
    for (const kept of [w.who, w.leaveOut, w.about]) if (content.includes(kept)) wrong.push(`${path} has “${kept}”, which was not ticked`)
  }
  return wrong
}
