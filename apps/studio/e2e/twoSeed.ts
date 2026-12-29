/** The same joke for the other room (ADR 0262 SU-4): what each comic writes beside the one there is. */
import type { Page } from '@playwright/test'
import { storedDocuments } from './countSeed'
import { pageOf } from './notebookSeed'
import type { Comic } from './standUpSeed'

export const OTHER: Record<Comic, { name: string; lines: readonly string[]; ending: string }> = {
  en: { name: 'الموظف سألني جاي ليه', lines: ['الموظف سألني جاي ليه', 'قلت ليه عرس ود خالتي.', 'قال لي: كم يوم؟'], ending: 'قال لي: وأنا معزوم؟' },
  ar: { name: 'The officer asks why I came', lines: ['The officer asks why I came', 'I say, a wedding. He says, whose?', 'I say, how long have you got?'], ending: 'I say, sit down, I will draw you the family.' },
  mixed: { name: 'He asks me about the wedding', lines: ['He asks me about the wedding', 'I say it is four days, he writes four hours.'], ending: 'I say four days. He says, that is a conference.' },
}

/** On the page, what opens the other one. */
export const otherOf = (page: Page, name: string) => pageOf(page).getByRole('button', { name: `Other language: ${name}`, exact: true })

/** Of every page of jokes, the two of each tie by their place on it. */
export const tiesKept = async (page: Page): Promise<number[][]> =>
  (await storedDocuments(page))
    .filter(({ formatId }) => formatId === 'format.jokes')
    .flatMap(({ sections = [] }) => {
      const parts = sections as unknown as ({ id: string } & Record<string, unknown>)[]
      return parts.flatMap((part, at) => Object.keys(part).filter((key) => key.startsWith('also:')).map((key) => [at, parts.findIndex(({ id }) => id === key.slice(5))].sort((a, b) => a - b)))
    })
