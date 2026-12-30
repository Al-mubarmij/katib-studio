/**
 * THE WRITER'S OWN SENTENCE (ADR 0261), at the foot of the end, and Copy. The sentence is the document's
 * one section, so it is kept, found and shared as any writing is. Nothing is written in it for them.
 *
 * COPY puts a plain line under it for each pile: what was counted, what it came to and when. It is text
 * like the rest once it is pasted, and theirs to delete.
 *
 * WRITE FROM IT puts the sentence at the head of a piece, with the count written out beside it
 * (`writeFromIt/`). Where there is no sentence yet, it is the plain line that goes.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`.
 */
import { useRef, useState } from 'react'
import { updateSection } from '@katib/core'
import { fieldDir } from '@katib/ui'
import { errorNotice, infoNotice, partNotLoaded } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { useAutoGrow } from '@/shared/autoGrow'
import { toastFoot } from '@/shared/phone/toastFoot'
import { useWrites } from '@/shared/projectLimit'
import { plainLines } from './plainLines'
import type { OpenCount } from './useCount'
import type WriteFromIt from '../writeFromIt/WriteFromIt'
import type { Found } from '../writeFromIt/withProof'

export function SentenceFoot({ count: { doc, words, changeDocument } }: { count: OpenCount }) {
  const { showNotice } = useStudio()
  const edits = useWrites()
  const field = useRef<HTMLTextAreaElement>(null)
  const [writing, setWriting] = useState<{ Window: typeof WriteFromIt; found: Found } | null>(null)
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
  const writeFromIt = async () => {
    try {
      const [{ default: Window }, { proofOf }] = await Promise.all([import('../writeFromIt/WriteFromIt'), import('@katib/core/countProof')])
      const written = proofOf(doc, words)
      if (!written) return
      const { number, ...proof } = written
      setWriting({ Window, found: { sentence: sentence.trim() || plainLines(doc, words).join('\n'), proof, on: number } })
    } catch {
      showNotice(partNotLoaded())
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
        {...(sentence ? fieldDir(sentence) : { dir: words.dir })}
        value={sentence}
        {...edits.type((event) => {
          const body = event.currentTarget.value.replace(/\s*\n\s*/g, ' ')
          if (section) void changeDocument(doc.id, (was) => updateSection(was, section.id, { body }), 'count:sentence')
        })}
      />
      <button type="button" className="ed-control count-button" onClick={() => void copy()}>
        {words.copy}
      </button>
      <button type="button" className="ed-control ed-control--primary count-button" {...edits.press(() => void writeFromIt())}>
        {words.write}
      </button>
      {writing ? (
        // The studio's own window, which reads as the studio does whatever the question's language is.
        <div lang="en" dir="ltr" style={{ display: 'contents' }}>
          <writing.Window doc={doc} found={writing.found} onClose={() => setWriting(null)} />
        </div>
      ) : null}
    </div>
  )
}
