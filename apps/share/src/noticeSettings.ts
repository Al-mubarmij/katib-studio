/**
 * Which comment emails a person chose in the studio's Notifications window (S-9; ADR 0236 §1
 * point 10), as Google Docs' "All comments", "Only yours" and "None" (grounding part A §10), and
 * the language they come in. Kept per person in D1 (`migrations/0005_notification_choice.sql`),
 * read by the project's object when it sends a comment's email (`commentNotices.ts`) and by the
 * window's route (`accountRoutes.ts`). A file of its own, with nothing to import, so both can.
 */

import { parseEmailLang, type EmailLang } from './signInCodeEmail'

export type NoticeChoice = 'all' | 'replies' | 'none'
export const NOTICE_CHOICES: readonly NoticeChoice[] = ['all', 'replies', 'none']

/** Docs' "Only yours": replies and mentions, the choice of anyone who has not made one. */
export const DEFAULT_NOTICE_CHOICE: NoticeChoice = 'replies'

export function isNoticeChoice(value: unknown): value is NoticeChoice {
  return typeof value === 'string' && (NOTICE_CHOICES as readonly string[]).includes(value)
}

/** One person's choice and the language their emails come in. */
export interface NoticeSetting {
  choice: NoticeChoice
  lang: EmailLang
}

export const DEFAULT_NOTICE_SETTING: NoticeSetting = { choice: DEFAULT_NOTICE_CHOICE, lang: 'en' }

/** The Notifications window's body, `{ comments, lang }`, checked strictly; `null` for anything else. */
export function readNoticeSetting(value: unknown): NoticeSetting | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const body = value as Record<string, unknown>
  if (!Object.keys(body).every((key) => key === 'comments' || key === 'lang')) return null
  if (!isNoticeChoice(body.comments)) return null
  if (body.lang !== undefined && body.lang !== 'en' && body.lang !== 'ar') return null
  return { choice: body.comments, lang: parseEmailLang(typeof body.lang === 'string' ? body.lang : null) }
}
