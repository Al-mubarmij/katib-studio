/**
 * Drawing 08's episode, nine parts and four minutes and three seconds over, and the same in Arabic,
 * for the run of show's checks (P-3b, ADR 0238). Not a `.spec` file.
 */
import { setTargetMinutes, type StudioDocument } from '@katib/core'
import { showDocuments, type ShowLanguage } from './podcastSeed'

export const RUN = {
  en: {
    episode: 'The bakery that never closed',
    parts: ['Intro', 'The oven her grandfather built', 'What bread costs now', 'Before the break', 'Rihla Olive Oil', 'Teaching the night shift', 'The branch that failed', 'A question from a listener', 'Outro'],
    line: 'She opens the door before the street is awake and lights the oven by hand',
    tease: 'After the break, the branch that nearly ended the bakery and what she told the people who worked there.',
    cues: ['Theme, ten seconds, then under', 'Theme from the top'],
  },
  ar: {
    episode: 'فرن لا ينطفئ',
    parts: ['المقدمة', 'الفرن الذي بناه جدّها', 'ثمن الرغيف اليوم', 'قبل الفاصل', 'زيت رحلة', 'تعليم وردية الليل', 'الفرع الذي أُغلق', 'سؤال من مستمعة', 'الخاتمة'],
    line: 'تفتح الباب قبل أن يصحو الشارع وتوقد الفرن بيدها ثم تنتظر أول من يمر',
    tease: 'بعد الفاصل، الفرع الذي كاد ينهي الفرن وما قالته للذين كانوا يعملون فيه.',
    cues: ['موسيقى البرنامج عشر ثوانٍ ثم تخفت', 'موسيقى البرنامج من أولها'],
  },
} as const

/** Seconds typed for each; the first and the last take what their words take. */
const LENGTHS = [undefined, 540, 660, 90, 60, 600, 540, 360, undefined]
const ROLES = ['intro', 'topic', 'topic', 'break', 'sponsor', 'topic', 'topic', 'topic', 'outro']
/** The branch goes second and the listener's question first. */
const RANKS: Readonly<Record<number, number>> = { 6: 2, 7: 1 }

const said = (line: string, count: number) => `${Array.from({ length: Math.ceil(count / line.split(' ').length) }, () => line).join(' ').split(' ').slice(0, count).join(' ')}.`

export function runEpisode(language: ShowLanguage, more: Partial<StudioDocument> = {}): StudioDocument {
  const w = RUN[language]
  const target = setTargetMinutes(undefined, 45)
  return {
    ...showDocuments(language).find(({ id }) => id === 'interview')!,
    title: w.episode,
    ...(target ? { target } : {}),
    sections: w.parts.map((title, at) => ({
      id: `run-${at}`,
      title,
      role: ROLES[at],
      body: at === 0 ? said(w.line, 112) : at === 8 ? said(w.line, 100) : at === 3 ? w.tease : at === 4 ? said(w.line, 30) : said(w.line, 31),
      ...(LENGTHS[at] === undefined ? {} : { plannedSeconds: LENGTHS[at] }),
      ...(RANKS[at] === undefined ? {} : { cutRank: RANKS[at] }),
      ...(at === 0 ? { soundCue: w.cues[0] } : at === 8 ? { soundCue: w.cues[1] } : {}),
    })),
    promises: [{ id: 'the-branch', setupSectionId: 'run-3', setupText: w.tease.slice(0, 20), payoffSectionId: 'run-6', createdAt: '2026-12-20T09:00:00.000Z' }],
    ...more,
  }
}

export const runDocuments = (language: ShowLanguage, more?: Partial<StudioDocument>): StudioDocument[] =>
  showDocuments(language).map((document) => (document.id === 'interview' ? runEpisode(language, more) : document))

/** Forty parts, one minute each. */
export const forty = (language: ShowLanguage): Partial<StudioDocument> => ({
  promises: [],
  sections: Array.from({ length: 40 }, (_, at) => ({ id: `many-${at}`, title: `${RUN[language].parts[1 + (at % 2)]} ${at + 1}`, body: said(RUN[language].line, 120), role: 'topic', plannedSeconds: 60 })),
})
