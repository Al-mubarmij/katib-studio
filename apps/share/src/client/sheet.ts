/**
 * A sheet to post from, on its own link (ADR 0258 point 14): what `runPostingSheet` has here that the file
 * has not. Published goes to the server with nobody's name, what others pressed comes back, and an
 * Update's words are read from the same address, by the browser's own reader, which runs nothing in them.
 */
import type { ShownAnswer } from '@katib/core/handoffPage'
import { momentOnSheet, runPostingSheet } from '@katib/core/postingSheetPage'

const isOver = ({ status }: Response) => status === 404 || status === 410

export function laySheet(token: string): void {
  const [page, answers] = [`/p/${token}`, `/p/${token}/answers`]
  runPostingSheet(momentOnSheet, {
    read: async () => {
      const response = await fetch(answers, { cache: 'no-store' })
      return isOver(response) ? 'ended' : response.ok ? ((await response.json()) as { answers: ShownAnswer[]; writtenAt: string | null }) : null
    },
    press: async (on, said) => {
      const response = await fetch(answers, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ on, said, body: '', authorName: '', authorDir: document.dir === 'rtl' ? 'rtl' : 'ltr' }),
      })
      return isOver(response) ? 'ended' : response.ok ? ((await response.json()) as { answer: ShownAnswer }).answer : null
    },
    page: async () => {
      const response = await fetch(`${page}?again`, { cache: 'no-store' })
      return response.ok ? new DOMParser().parseFromString(await response.text(), 'text/html') : null
    },
  })
}
