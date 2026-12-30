/**
 * What the desk's list and a phone's screen both hold of Find in project: each way a number is written,
 * and the list to send of what is made again.
 *
 * Precedent: `reference/patterns/words-found-across-the-project.md`.
 */
import { fieldDir, Words } from '@katib/ui'
import { errorNotice, infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { useWrites } from '@/shared/projectLimit'
import type { Find } from './useFind'

/** Each way the number is written, and what it becomes. */
export function Writings({ find }: { find: Find }) {
  const edits = useWrites()
  if (find.writings.length === 0) return null
  return (
    <ul className="fp-writings">
      {find.writings.map(({ key, text, places, becomes }) => {
        const value = find.said[key] ?? becomes
        return (
          <li key={key}>
            <Words className="fp-writing__was">{text}</Words>
            <span className="w-meta">{places}</span>
            <input type="text" className="ed-input ed-input--well fp-field" aria-label={`“${text}” becomes`} autoComplete="off" {...fieldDir(value || text)} value={value} {...edits.type((event) => find.see({ said: { ...find.said, [key]: event.target.value } }))} />
          </li>
        )
      })}
    </ul>
  )
}

/** What somebody makes again, after a replacing: their words as they are now, to send. */
export function useCopyAgain(find: Find) {
  const { showNotice } = useStudio()
  return async () => {
    const text = find.again.map(({ name, facts, where, row, by, place }) => [[name, ...facts.slice(0, 2)].join(' · '), [where, row, by].filter(Boolean).join(', '), place.line].join('\n')).join('\n\n')
    try {
      await navigator.clipboard.writeText(text)
      showNotice(infoNotice('List copied.'))
    } catch {
      showNotice(errorNotice('The list could not be copied.'))
    }
  }
}
