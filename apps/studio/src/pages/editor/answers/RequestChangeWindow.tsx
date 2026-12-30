/**
 * REQUEST A CHANGE: what it is about, and the words. It is a comment on the page, the section, the
 * words selected or the picture, so everything a comment does is there for it.
 *
 * Precedent: GitHub's "Request changes" and Docs' Reject, each a box for the note and one act
 * (`reference/patterns/an-approval.md`).
 */
import { useId, useRef, useState, type FormEvent } from 'react'
import { partTitle, unitAt, unitTitle } from '@katib/core'
import type { AnswerOn } from '@katib/core/answers'
import { isPicture } from '@katib/core/pictures'
import { formatFor } from '@katib/packs'
import { Bidi, fieldDir } from '@katib/ui'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { StudioWindow } from '@/shared/StudioWindow'
import { useType } from '../typeParts'
import { giveAnswer } from './answering'
import { movedSaid } from './stageOfAnswer'

/** `on` is a section's id, a picture's after `@`, or nothing for the page. The first part of a table's row
 *  stands for the row, as in every list of them. */
export function RequestChangeWindow({ on, onClose }: { on?: string; onClose: () => void }) {
  const studio = useStudio()
  const acts = useType()?.acts
  const { activeDocument: page } = studio
  const [words] = useState(() => {
    const chosen = on?.startsWith('@') ? null : acts?.selection()
    return chosen && chosen.end > chosen.start && (!on || chosen.sectionId === on) ? chosen : null
  })
  const [note, setNote] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const about = useId()
  if (!page) return null
  const sectionId = words?.sectionId ?? (on?.startsWith('@') ? undefined : on)
  const section = page.sections.find(({ id }) => id === sectionId)
  const format = formatFor(page.formatId)
  const unit = (!words && section && unitAt(page.sections, format, section.id)?.unit) || []
  const row = unit.length > 1 && unit[0] === section ? unit : null
  const picture = on?.startsWith('@') ? studio.projectMaterials.find((one) => one.id === on.slice(1) && isPicture(one)) : undefined
  const said = section && words ? section.body.slice(words.start, words.end) : (picture?.title ?? (section && (row ? unitTitle : partTitle)(section, page.sections, format)) ?? page.title)
  const send = (event: FormEvent) => {
    event.preventDefault()
    if (note.trim() === '') return
    const where: AnswerOn = picture ? { materialId: picture.id } : section ? { sectionIds: (row ?? [section]).map(({ id }) => id) } : { page: true }
    const moved = giveAnswer(studio, { said: 'change', on: where, note, words })
    onClose()
    studio.showNotice(infoNotice(moved ? movedSaid([moved]).join(' ') : 'Change requested.'))
  }
  return (
    <StudioWindow
      open
      title="Request a change"
      onClose={onClose}
      variant="share"
      headerEnd={null}
      phone={{ cancel: onClose, act: { label: 'Send', onAct: () => form.current?.requestSubmit(), disabled: note.trim() === '' }, close: null, holdOnSwipe: note.trim() !== '' }}
    >
      <div className="share-form">
        <form ref={form} className="share-add" onSubmit={send}>
          <p id={about} className="w-value an-about">
            <Bidi>{said.trim() || (section ? 'Untitled section' : 'Untitled')}</Bidi>
          </p>
          <textarea
            className="ed-input ed-input--well share-note"
            aria-label="Change"
            aria-describedby={about}
            rows={4}
            value={note}
            {...fieldDir(note)}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="share-footer share-footer--end">
            <button type="button" className="ed-control" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ed-control ed-control--primary" disabled={note.trim() === ''}>
              Send
            </button>
          </div>
        </form>
      </div>
    </StudioWindow>
  )
}
