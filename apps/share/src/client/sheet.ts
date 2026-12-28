/**
 * The pages a campaign sends, on their own link (ADR 0258 points 3, 14 and 18): what the sheet to post from,
 * the posts to approve and the replies have of the server. What others pressed or answered comes back, and an
 * Update's words are read from the same address, by the browser's own reader, which runs nothing in them.
 * Published goes with nobody's name; an answer goes with the name typed and a key of its own.
 */
import { runApprovalSheet, type ApprovalHost } from '@katib/core/approvalSheetPage'
import type { NewAnswerRequest, ShownAnswer } from '@katib/core/handoffPage'
import { runPostingSheet } from '@katib/core/postingSheetPage'
import { runReplies, searchedOnSheet } from '@katib/core/repliesPage'
import { copyOnSheet, followSheet, momentOnSheet, type SheetServer } from '@katib/core/sheetFollow'
import { picturesOnSheet } from '@katib/core/sheetPictures'

const isOver = ({ status }: Response) => status === 404 || status === 410

const serverOf = (token: string): SheetServer => ({
  read: async () => {
    const response = await fetch(`/p/${token}/answers`, { cache: 'no-store' })
    return isOver(response) ? 'ended' : response.ok ? ((await response.json()) as { answers: ShownAnswer[]; writtenAt: string | null }) : null
  },
  page: async () => {
    const response = await fetch(`/p/${token}?again`, { cache: 'no-store' })
    return response.ok ? new DOMParser().parseFromString(await response.text(), 'text/html') : null
  },
})

const say = (token: string, answer: NewAnswerRequest) =>
  fetch(`/p/${token}/answers`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(answer) })
const shownIn = async (response: Response) => ((await response.json()) as { answer: ShownAnswer }).answer

export const laySheet = (token: string): void =>
  runPostingSheet(momentOnSheet, followSheet, copyOnSheet, picturesOnSheet, {
    ...serverOf(token),
    press: async (on, said) => {
      const response = await say(token, { on, said, body: '', authorName: '', authorDir: document.dir === 'rtl' ? 'rtl' : 'ltr' })
      return isOver(response) ? 'ended' : response.ok ? shownIn(response) : null
    },
  })

/** Only searched and copied from. */
export const layReplies = (token: string): void => runReplies(followSheet, copyOnSheet, searchedOnSheet, serverOf(token))

/** `laid` puts the comments on its words where they belong, at the start and after an Update; `name` is the
 *  one typed for a comment, which is an answer's too. */
export const layApproval = (token: string, page: Pick<ApprovalHost, 'laid' | 'name'>): void =>
  runApprovalSheet(momentOnSheet, followSheet, copyOnSheet, {
    ...serverOf(token),
    pictures: picturesOnSheet(`/p/${token}/pictures/`, document.documentElement.lang),
    answer: async (answer) => {
      const response = await say(token, answer)
      return isOver(response) ? 'ended' : response.ok ? shownIn(response) : response.status < 500 && response.status !== 429 ? 'refused' : null
    },
    ...page,
  })
