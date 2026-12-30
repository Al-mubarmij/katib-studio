/** Remind and Compare (ADR 0259 point 7), each a call to the server: fetched when one of them is pressed. */
import type { PageChanged } from '@katib/core/catchUp'
import type { HistoryPerson, HistoryVersion } from '@katib/core/sharedProject'
import { errorNotice, infoNotice } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'
import { fetchVersions, remind } from '@/features/sharing/sharingClient'
import type { StudioStorage } from '@/shared/persistence/studioStorage'
import type { VersionView } from '../VersionLens'
import { serverEntry } from '../versionHistoryModel'
import { heldOf, tell } from './catchUpServer'

type Studio = ReturnType<typeof useStudio>

/** Questions whose person was reminded a moment ago. */
export function wasReminded(sharedId: string, commentIds: readonly string[], personId: string, at: number): void {
  const reminded = heldOf(sharedId).answer?.reminded ?? {}
  for (const id of commentIds) reminded[`${id} ${personId}`] = at
  tell()
}

/** One email to somebody: about the one question in `ids`, or with everything they still owe. */
export async function sendReminder(studio: Studio, sharedId: string, { id, name }: { id: string; name: string }, ids: readonly string[]): Promise<void> {
  const one = ids.length === 1
  const sent = await remind(sharedId, one ? { commentId: ids[0]! } : { personId: id })
  if ('at' in sent) {
    wasReminded(sharedId, one ? ids : sent.questions, id, sent.at)
    return studio.showNotice(infoNotice(`“${name}” was sent an email.`))
  }
  if (sent.error === 'reminded') return wasReminded(sharedId, ids, id, Date.now())
  const why =
    sent.error === 'no-emails'
      ? `“${name}” gets no emails about comments.`
      : sent.error === 'answered' || sent.error === 'gone'
        ? one
          ? 'This question has been answered.'
          : 'These questions have been answered.'
        : (sent.message ?? 'The email could not be sent. Try again.')
  studio.showNotice(errorNotice(why))
}

/** The page as it stands, against the version somebody had at `since`. */
export async function showSince(studio: Studio, live: StudioStorage['live'], sharedId: string, { pageId, at }: PageChanged, since: number): Promise<void> {
  const now = live.manuscript(pageId)?.now().doc
  if (!now) return
  let before: number | null = null
  const versions: HistoryVersion[] = []
  const people = new Map<string, HistoryPerson>()
  // Back to the version they had, a page of the history at a time.
  do {
    const answer: Awaited<ReturnType<typeof fetchVersions>> = await fetchVersions(sharedId, pageId, before)
    if (!answer) return studio.showNotice(errorNotice('The version history could not be loaded. Try again.'))
    for (const person of answer.people) people.set(person.userId, person)
    versions.push(...answer.versions)
    before = answer.next
  } while (before !== null && !versions.some((one) => one.at <= since))
  const newest = versions[0]
  // The page they had, or the oldest kept: a version nobody named goes after 30 days.
  const had = versions.find((one) => one.at <= since) ?? versions.at(-1)
  if (!newest || !had) return studio.showNotice(infoNotice('This page has no earlier version.'))
  // A version is kept once a page has been still for a while, so the last words may be in none yet.
  const view: VersionView =
    newest.at >= at
      ? { entry: serverEntry(newest, people), base: had === newest ? null : serverEntry(had, people) }
      : { entry: serverEntry({ id: 0, at, name: null, editors: [] }, people), base: serverEntry(had, people), now }
  await studio.showComparison({ documentId: pageId, beforeVersionId: null, afterVersionId: null, view })
}
