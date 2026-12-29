/** A COMIC'S NIGHTS (ADR 0262 SU-3), as a project from another device would arrive: the act, and its gigs. */
import { expect, type Locator, type Page } from '@playwright/test'
import type { Section, StudioDocument } from '@katib/core'
import { storedDocuments } from './countSeed'
import { nameOf } from './setSeed'
import type { Comic } from './standUpSeed'

const NOW = '2026-12-28T09:00:00.000Z'
export type Mark = 'laugh' | 'no-laugh' | 'not-told'

/** A club, the same club written another way, and another club; and what the mouth found that was not written. */
export const NIGHT: Record<Comic, { club: string; clubToo: string; other: string; found: string; more: string; about: string }> = {
  en: { club: 'The Cellar Door', clubToo: 'Cellar Door', other: 'Bar Nour', found: 'My mother is in the back. She has been in the back since 1994.', more: 'Start at the invoice.', about: 'About forty people, late start.' },
  ar: { club: 'مقهى الركن', clubToo: 'الركن', other: 'بيت الفن', found: 'قالت لي النت زي ولدي، بيجي لما يجوع.', more: 'أبدأ من الفاتورة.', about: 'أربعين نفر، وبدينا متأخرين.' },
  mixed: { club: 'Open mic, Hamra', clubToo: 'أوبن مايك الحمرا', other: 'مقهى الركن', found: 'He said: enjoy the conference يا عريس.', more: 'أبدأ من الختم on the passport.', about: 'نصهم عرب and half tourists.' },
}

export interface TheNight {
  id: string
  place: string
  day?: string
  /** Each joke by its place in the act, with its mark and what came out new. */
  told: readonly (readonly [number, Mark?, string?])[]
  about?: string
  made?: string
}
export function gigDocument(comic: Comic, { id, place, day, told, about = '', made = NOW }: TheNight): StudioDocument {
  const sections: Section[] = [
    { id: `${id}-night`, title: '', body: about },
    ...told.map(([at, mark, body = '']): Section => ({ id: `${id}-${at}`, title: nameOf(comic, at), body, standsFor: `joke-${at}`, ...(mark ? { outcome: mark } : {}) })),
  ]
  return { id, projectId: 'act', title: place, formatId: 'format.gig', status: 'draft', notes: '', materials: [], createdAt: made, updatedAt: made, sections, ...(day ? { day } : {}) } as unknown as StudioDocument
}

/** Every gig on this device, by its place, its day and each row's mark and words. */
export const gigsKept = async (page: Page) =>
  (await storedDocuments(page))
    .filter(({ formatId }) => formatId === 'format.gig')
    .map((doc) => {
      const { title, day, sections } = doc as unknown as StudioDocument
      return { title, day, rows: sections.filter(({ standsFor }) => standsFor).map(({ standsFor, title: name, outcome, body }) => ({ of: standsFor!, name, outcome, body })) }
    })

export const markOf = (page: Page, joke: string, mark: string) => page.getByRole('radiogroup', { name: `How “${joke}” went` }).getByRole('radio', { name: mark, exact: true })
/** Presses a mark as a finger or a mouse does, on its words. */
export async function press(page: Page, joke: string, mark: string): Promise<void> {
  await page.getByRole('radiogroup', { name: `How “${joke}” went` }).getByText(mark, { exact: true }).click()
}
export const told = (page: Page) => page.getByRole('list', { name: 'Jokes told' })
/** Which side of the row a name or a line stands on: where its first letter is, in either language. */
export const sideOf = (locator: Locator) =>
  locator.evaluate((one) => {
    const range = document.createRange()
    range.selectNodeContents(one)
    const words = range.getBoundingClientRect()
    const box = (one.closest('li') ?? one).getBoundingClientRect()
    return words.left - box.left > box.right - words.right ? 'right' : 'left'
  })
export const expectMark = async (page: Page, joke: string, mark: string | null) => {
  for (const label of ['Laugh', 'No laugh', 'Not told']) await expect(markOf(page, joke, label)).toBeChecked({ checked: label === mark })
}
