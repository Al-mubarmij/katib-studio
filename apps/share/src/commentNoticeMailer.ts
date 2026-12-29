/**
 * Sending comment emails (S-9, S-15; ADR 0236 §1 point 10): the notices the project's object kept
 * (`commentNotices.ts`), turned into emails and sent. It reads the project, its people and each
 * one's choice from D1 through `NoticeDirectory` (`projectsStore.ts`'s `D1NoticeStore`), works out
 * who gets what and puts each reader's in one email (`recipientsOf`, `emailsFor`), writes each in
 * its reader's language (`sharingEmails.ts`'s `buildCommentEmail`) with Reply and Open to the link
 * naming the comment, and sends each through S-2's `EmailSender`, one failing never stopping the
 * others, as sharing's are sent (`sharingRoutes.ts`, `sendAll`).
 */

import type { GeneralAccess, ProjectRole } from '@katib/core/sharedProject'
import { emailsFor, type CommentNotice, type CommentNoticeSender, type NoticeAudience, type SeesNotice } from './commentNotices'
import type { Access } from '@katib/core/sharedProject/reach'
import type { EmailSender, OutgoingEmail } from './email'
import { logRejections } from './failureLog'
import { DEFAULT_NOTICE_SETTING, type NoticeSetting } from './noticeSettings'
import { buildCommentEmail, type CommentEmailItem } from './sharingEmails'
import { projectLink } from './sharingRoutes'

/** The project's link naming one comment (`&comment=`), and with its Reply field open (`&reply=1`). */
export function commentLink(studioUrl: string, projectId: string, commentId: string, reply = false): string {
  return `${projectLink(studioUrl, projectId)}&comment=${encodeURIComponent(commentId)}${reply ? '&reply=1' : ''}`
}

/** The studio's choice of comment emails (`?notifications`): the Account window's Notifications section since ADR 0237 C-2. */
export function notificationsLink(studioUrl: string): string {
  return `${studioUrl.replace(/\/+$/, '')}/?notifications`
}

// ---------------------------------------------------------------------------
// Sending
// ---------------------------------------------------------------------------

/** What the mailer reads from D1: the project, its members, a person, and each one's choice. */
export interface NoticeDirectory {
  project(projectId: string): Promise<{ name: string; generalAccess: GeneralAccess } | null>
  people(projectId: string): Promise<{ userId: string; name: string; email: string; role: ProjectRole; limits: Pick<Access, 'only' | 'until'> }[]>
  person(userId: string): Promise<{ id: string; name: string; email: string } | null>
  noticeSetting(userId: string): Promise<NoticeSetting>
}

export interface CommentNoticeMailerDeps {
  directory: NoticeDirectory
  emailSender: EmailSender
  emailFrom: string
  studioUrl: string
  nowMs?: () => number
}

export class CommentNoticeMailer implements CommentNoticeSender {
  constructor(private readonly deps: CommentNoticeMailerDeps) {}

  async send(projectId: string, notices: readonly CommentNotice[], sees: SeesNotice): Promise<void> {
    if (notices.length === 0) return
    const { directory } = this.deps
    const project = await directory.project(projectId)
    if (!project) return // the project has left the server: there is no one to tell
    const people = await directory.people(projectId)
    const members = new Map(people.map(({ userId, role, limits: { only, until } }) => [userId, { role, only, until }]))
    // Everyone who could be told: the members, and anyone a notice names who is in by the link.
    const named = new Set<string>(people.map((person) => person.userId))
    for (const notice of notices) for (const userId of [...notice.mentions, ...notice.participants, ...(notice.asked === null ? [] : [notice.asked])]) named.add(userId)
    const settings = new Map<string, NoticeSetting>()
    await Promise.all([...named].map(async (userId) => settings.set(userId, await directory.noticeSetting(userId))))
    const audience: NoticeAudience = {
      members,
      generalAccess: project.generalAccess,
      now: (this.deps.nowMs ?? Date.now)(),
      sees,
      settingOf: (userId) => settings.get(userId) ?? DEFAULT_NOTICE_SETTING,
    }
    const planned = emailsFor(notices, audience)
    const addresses = new Map(people.map((person) => [person.userId, person.email]))
    const emails: OutgoingEmail[] = []
    for (const email of planned) {
      const address = addresses.get(email.to) ?? (await directory.person(email.to))?.email
      if (!address) continue
      emails.push(
        buildCommentEmail({
          to: address,
          lang: audience.settingOf(email.to).lang,
          projectName: project.name,
          projectLink: projectLink(this.deps.studioUrl, projectId),
          items: email.items.map(({ reason, notice }): CommentEmailItem => ({
            reason,
            authorName: notice.authorName,
            quote: notice.quote,
            text: notice.text,
            by: notice.by,
            thread: notice.thread,
            openLink: commentLink(this.deps.studioUrl, projectId, notice.commentId),
            replyLink: commentLink(this.deps.studioUrl, projectId, notice.commentId, true),
          })),
          notificationsLink: notificationsLink(this.deps.studioUrl),
          fromAddress: this.deps.emailFrom,
        }),
      )
    }
    logRejections('comment-email', await Promise.allSettled(emails.map((email) => this.deps.emailSender.send(email))), projectId)
  }
}
