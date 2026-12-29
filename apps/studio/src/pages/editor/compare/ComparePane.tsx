/**
 * ANOTHER PAGE OF THE SAME KIND BESIDE THE ONE BEING WRITTEN (ADR 0259 point 11): its parts, one under another,
 * with the words marked that the open page has otherwise. A press goes to the part on its own page.
 *
 * Precedent: `reference/patterns/two-versions-beside-each-other.md` (Google Docs' and Word's Compare
 * documents, Word's View Side by Side).
 */
import { useEffect, useState } from 'react'
import { firstStrongDirection, type StudioDocument } from '@katib/core'
import { autoDir, Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { useType } from '../typeParts'
import { BesidePane } from '../typeViews/BesidePane'
import { useWritten } from '../typeViews/written'
import { comparedParts } from './comparing'
import './compare.css'

export function ComparePane({ of, ...pane }: ReadBesidePaneProps & { of: string }) {
  const { documents, activeDocument, activeFormat, readDocument } = useStudio()
  const [other, setOther] = useState<StudioDocument | null>(null)
  const acts = useType()?.acts
  const row = documents.find(({ id }) => id === of)
  const saved = row?.updatedAt
  const written = useWritten(of)
  useEffect(() => {
    let live = true
    void readDocument(of).then(
      (doc) => live && setOther(doc ?? null),
      () => {},
    )
    return () => {
      live = false
    }
  }, [of, saved, written, readDocument])
  if (!activeDocument || other?.id !== of) return null
  const parts = comparedParts(activeDocument, other, activeFormat)
  const go = (sectionId: string) => acts?.goToSection(other.id, sectionId, { start: 0, end: 0 })
  const title = other.title.trim() || 'Untitled'
  return (
    <BesidePane pane={pane} title={title} close="Close comparison" resize="Resize comparison" onOpen={other.sections[0] && (() => go(other.sections[0]!.id))}>
      {parts.length === 0 ? <p className="w-empty">Nothing written yet</p> : null}
      {parts.map(({ id, title: name, words }) => (
        <section key={id} className="cmp-part" dir={firstStrongDirection(words.map(({ text }) => text).join('')) ?? undefined}>
          <h3 className="w-label cmp-part__name">
            <Bidi>{name}</Bidi>
          </h3>
          <button type="button" className="w-prose cmp-part__words" onClick={() => go(id)} {...autoDir(words.map(({ text }) => text).join(''))}>
            {words.map(({ text, changed }, at) => (changed ? <mark key={at} className="cmp-other">{text}</mark> : text))}
          </button>
        </section>
      ))}
    </BesidePane>
  )
}
