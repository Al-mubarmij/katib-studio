/**
 * THE QUESTION (ADR 0261), written large at the head of the page. It is the document's title, so the
 * Library, the sidebar and search know the count by what it asks.
 *
 * Precedent: `reference/patterns/a-list-brought-in.md` (element 3, Your question).
 */
import { useRef } from 'react'
import { useAutoGrow } from '@/shared/autoGrow'
import { useWrites } from '@/shared/projectLimit'
import type { OpenCount } from './useCount'

export function QuestionField({ count: { doc, words, changeDocument } }: { count: OpenCount }) {
  const edits = useWrites()
  const field = useRef<HTMLTextAreaElement>(null)
  useAutoGrow(field, [doc.title])
  return (
    <textarea
      ref={field}
      className="count-question"
      rows={1}
      aria-label={words.question}
      placeholder={words.question}
      dir={words.dir}
      lang={words.lang}
      value={doc.title}
      enterKeyHint="done"
      {...edits.type((event) => {
        // A question is one line, however long: a pasted one loses its line ends.
        const title = event.currentTarget.value.replace(/\s*\n\s*/g, ' ')
        void changeDocument(doc.id, (was) => ({ ...was, title }), 'count:question')
      })}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
        event.preventDefault()
        event.currentTarget.blur()
      }}
    />
  )
}
