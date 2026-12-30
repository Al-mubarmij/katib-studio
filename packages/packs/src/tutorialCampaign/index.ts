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
import type { IdeaId, Moment, TutorialPage } from './shape'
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
  return EARLIER.filter((one) => one.page === page.id && one.part === partId && !one.english && isBefore(when, one.until)).reduce((words, one) => words.replace(one.now, () => one.was), now)
}

/** The titles of the Message's three ideas, in each language: what a page under one is filed by. */
const ideaIn = (message: TutorialPage, idea: IdeaId): string => message.parts.find(({ id }) => id === `idea-${idea}`)!.title
const MESSAGES = MESSAGE_PAGES.filter(({ parts }) => parts.some(({ id }) => id === 'idea-a'))
export const IDEA_TITLES: readonly string[] = MESSAGES.flatMap((message) => (['a', 'b', 'c'] as const).map((idea) => ideaIn(message, idea)))
/** The title of a page's idea, in the page's language; a page in both goes by the script of its title. */
export function ideaTitle({ title, language, idea }: TutorialPage): string {
  const said = language !== 'both' ? language : /\p{Script=Arabic}/u.test(title) ? 'ar' : 'en'
  return ideaIn(MESSAGES.find((message) => message.language === said)!, idea!)
}
