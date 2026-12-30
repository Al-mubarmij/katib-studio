/**
 * A GUEST'S PAGE BESIDE THE EPISODE (ADR 0238 P-2b): what the show has on them, in the pane its
 * questions have. Insert puts a line of To talk about in as a topic after the one the caret is in;
 * on the desk a line is also dragged between two parts. The page itself is written by opening it.
 *
 * Precedent: `reference/patterns/a-guests-sheet.md`, in the pane of `BesidePane.tsx`; Insert and the
 * drag are `reference/patterns/a-question-bank.md`'s.
 */
import { bodyParagraphRuns, marksOf, roleWordIn, type Section } from '@katib/core'
import { asTopic, TALK_ABOUT, topicRole } from '@katib/core/guests'
import { formatFor } from '@katib/packs'
import { autoDir, cn, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { CheckIcon } from '@/shared/icons'
import { MarkedRuns } from '@/shared/MarkedText'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { useType } from '../typeParts'
import { BesidePane } from '../typeViews/BesidePane'
import { guestOfPane, putInTopic, showGuests } from './guest'
import { useSaved } from './saved'

export function GuestBeside(props: ReadBesidePaneProps & { shown: string }) {
  const studio = useStudio()
  const id = guestOfPane(props.shown)
  const guest = showGuests(studio).find((one) => one.id === id)
  if (!guest) return null
  return (
    <BesidePane pane={props} title={guest.name} close="Close the guest pane" resize="Resize guest pane" onOpen={() => void studio.openDocument(guest.id)}>
      <GuestPage id={guest.id} phone={props.phone !== undefined} onDragSource={props.onDragSource} />
    </BesidePane>
  )
}

function GuestPage({ id, phone, onDragSource }: { id: string; phone: boolean; onDragSource: ReadBesidePaneProps['onDragSource'] }) {
  const studio = useStudio()
  const { activeDocument: episode, documents, projectLanguage } = studio
  const page = useSaved(documents.find((doc) => doc.id === id))
  if (page === undefined || !episode) return null
  const written = page?.sections.filter(({ body }) => body.trim() !== '') ?? []
  if (!page || written.length === 0) return <p className="w-empty qb-none">Nothing written yet.</p>
  const format = formatFor(page.formatId)
  const titleOf = ({ title, role }: Section) => title.trim() || (role && roleWordIn(format, role, projectLanguage.language)) || ''
  return (
    <div className="qb-themes">
      {written.map((section) => {
        const title = titleOf(section)
        const lines = bodyParagraphRuns(section.body, marksOf(section)).filter(({ text }) => text.trim() !== '')
        return (
          <section key={section.id} className="qb-theme" aria-label={title || undefined}>
            {title ? (
              <Words as="h3" className="w-row-title qb-theme__title">
                {title}
              </Words>
            ) : null}
            {section.role === TALK_ABOUT ? (
              <ul className="qb-list">
                {lines.map(({ text, start }) => (
                  <Line key={start} text={text} phone={phone} onDragSource={onDragSource} />
                ))}
              </ul>
            ) : (
              <div className="qb-page">
                {lines.map(({ text, runs, start }) => (
                  <p key={start} className="qb-question" {...autoDir(text)}>
                    <MarkedRuns runs={runs} />
                  </p>
                ))}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

/** A line to talk about, and whether the episode has it as a topic. */
function Line({ text, phone, onDragSource }: { text: string; phone: boolean; onDragSource: ReadBesidePaneProps['onDragSource'] }) {
  const studio = useStudio()
  const acts = useType()?.acts
  const edits = useWrites()
  const episode = studio.activeDocument
  if (!episode || !acts) return null
  const role = topicRole(formatFor(episode.formatId))
  const here = episode.sections.some((section) => section.role === role && asTopic(section.title) === asTopic(text))
  const why = role === undefined ? 'This episode has no topics.' : null
  const drags = !phone && !here && why === null && edits.limit === null && onDragSource !== undefined
  return (
    <li
      className={cn('qb-row', drags && 'qb-row--drags')}
      draggable={drags || undefined}
      onDragStart={
        drags
          ? (event) => {
              event.dataTransfer.effectAllowed = 'copy'
              event.dataTransfer.setData('text/plain', text)
              onDragSource({ materialId: '', betweenParts: (place) => () => putInTopic(studio, acts, text, place) })
            }
          : undefined
      }
    >
      <div className="qb-words" {...autoDir(text)}>
        <p className="qb-question">{text}</p>
        {here ? (
          <p className="w-meta qb-use">
            <bdi dir="ltr" className="qb-here">
              <CheckIcon size={14} />
              In this episode
            </bdi>
          </p>
        ) : null}
      </div>
      {here ? null : (
        <Tooltip label={(edits.limit === null && why) || undefined}>
          <button type="button" className="ed-control" aria-label={`Insert “${text}”`} {...edits.press(() => putInTopic(studio, acts, text), why !== null)}>
            Insert
          </button>
        </Tooltip>
      )}
    </li>
  )
}
