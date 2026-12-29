/**
 * THE CAMPAIGN'S TUTORIAL: one real job, whole, as words (`shape.ts`). Fetched when somebody asks for it, never at
 * the start (ADR 0129): nothing here is exported from the package's own index.
 */
import { AD_PAGES } from './ads'
import { EARLIER } from './answers'
import { EMAIL_PAGES } from './emails'
import { LANDING_PAGES } from './landing'
import { MESSAGE_PAGES } from './message'
import { PHONE_PAGES } from './phone'
import { POST_PAGES } from './posts'
import type { Moment, TutorialPage } from './shape'
import { SOCIAL_PAGES } from './social'
import { STRING_PAGES } from './strings'

export * from './answers'
export * from './brief'
export * from './calendar'
export { COMMENTS } from './comments'
export * from './days'
export { FACTS } from './facts'
export { LINKS } from './links'
export { MATERIALS } from './materials'
export type * from './shape'
export { TERMS } from './terms'

/** Every page, in the order the list of the project shows them: a folder after a folder (`FOLDERS`). */
export const PAGES: readonly TutorialPage[] = [...MESSAGE_PAGES, ...LANDING_PAGES, ...EMAIL_PAGES, ...PHONE_PAGES, ...AD_PAGES, ...POST_PAGES, ...SOCIAL_PAGES, ...STRING_PAGES]

const isBefore = (one: Moment, other: Moment): boolean => one.day < other.day || (one.day === other.day && (one.hour ?? '00:00') < (other.hour ?? '00:00'))

/** The words of one part as they stood at a moment, its days still markers. */
export function wordsAt(page: TutorialPage, partId: string, when: Moment): string {
  const now = page.parts.find(({ id }) => id === partId)?.words ?? ''
  return EARLIER.filter((one) => one.page === page.id && one.part === partId && isBefore(when, one.until)).reduce((words, one) => words.replace(one.now, () => one.was), now)
}
