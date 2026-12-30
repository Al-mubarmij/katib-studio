/**
 * THE QUESTION (ADR 0261), written large at the head of the page. It is the document's title, so the
 * Library, the sidebar and search know the count by what it asks.
 *
 * Precedent: `reference/patterns/a-list-brought-in.md` (element 3, Your question).
 */
import { useWrites } from '@/shared/projectLimit'
import { SentenceField } from '@/shared/SentenceField'
import type { OpenCount } from './useCount'

export function QuestionField({ count: { doc, words, changeDocument } }: { count: OpenCount }) {
  const edits = useWrites()
  return (
    <SentenceField
      className="count-question"
      aria-label={words.question}
      placeholder={words.question}
      dir={words.dir}
      lang={words.lang}
      value={doc.title}
      {...edits.type((event) => {
        const title = event.target.value
        void changeDocument(doc.id, (was) => ({ ...was, title }), 'count:question')
      })}
    />
  )
}
