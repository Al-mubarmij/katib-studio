/**
 * THE WRITER'S OWN SENTENCE (ADR 0261), at the foot of the end, and Copy. The sentence is the document's
 * one section, so it is kept, found and shared as any writing is. Nothing is written in it for them.
 *
 * COPY puts a plain line under it for each pile: what was counted, what it came to and when. It is text
 * like the rest once it is pasted, and theirs to delete.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`.
 */
import { useRef } from 'react'
import { updateSection } from '@katib/core'
import { autoDir } from '@katib/ui'
import { errorNotice, infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { useAutoGrow } from '@/shared/autoGrow'
import { toastFoot } from '@/shared/phone/toastFoot'
import { useWrites } from '@/shared/projectLimit'
import { plainLines } from './plainLines'
import type { OpenCount } from './useCount'

export function SentenceFoot({ count: { doc, words, changeDocument } }: { count: OpenCount }) {
  const { showNotice } = useStudio()
  const edits = useWrites()
  const field = useRef<HTMLTextAreaElement>(null)
  const section = doc.sections[0]
  const sentence = section?.body ?? ''
  useAutoGrow(field, [sentence])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText([sentence.trim(), ...plainLines(doc, words)].filter(Boolean).join('\n'))
      showNotice(infoNotice('Sentence copied.'))
    } catch {
      // Refused, or absent on a page with no secure address.
      showNotice(errorNotice('The sentence could not be copied.'))
    }
  }
  return (
    <div ref={toastFoot} className="count-foot count-foot--sentence">
      <textarea
        ref={field}
        className="count-field count-sentence"
        rows={1}
        aria-label={words.sentence}
        placeholder={words.sentence}
        {...(sentence ? autoDir(sentence) : { dir: words.dir })}
        value={sentence}
        {...edits.type((event) => {
          const body = event.currentTarget.value.replace(/\s*\n\s*/g, ' ')
          if (section) void changeDocument(doc.id, (was) => updateSection(was, section.id, { body }), 'count:sentence')
        })}
      />
      <button type="button" className="ed-control count-button" onClick={() => void copy()}>
        {words.copy}
      </button>
    </div>
  )
}
