/** A PICTURE WHERE ITS MATERIAL IS READ, and what was said of it: shown, so that somebody asked about
 *  it sees it, with the acts under it. A file put in its place is another picture, so a yes to the one
 *  before reads as changed (`answersTo`).
 *
 *  Precedent: `reference/patterns/an-approval.md`, Frame.io's status on each asset. */
import { useEffect, useState } from 'react'
import type { MaterialItem } from '@katib/core'
import { alreadyApproved, answersToPicture } from '@katib/core/answers'
import { isPicture } from '@katib/core/pictures'
import { Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { useType } from '../typeParts'
import { AnswerActs } from './AnswerActs'
import { useNamedElsewhere } from '../materials/everywhere'
import { answeredWhen, giveAnswer } from './answering'
import { STANDS } from './SectionAnswers'
import './answers.css'

export function PictureAnswers({ material }: { material: MaterialItem }) {
  const studio = useStudio()
  const { activeDocument: open, liveRole, liveMe } = studio
  const acts = useType()?.acts
  const picture = isPicture(material) ? material : null
  const src = usePicture(picture)
  const elsewhere = useNamedElsewhere(picture !== null, studio)
  if (!open || !picture || !acts) return null
  // What was said of it on any page: a page sent to approve keeps the answer on the page it went with.
  const said = [open, ...(elsewhere ?? [])].flatMap(({ comments = [] }) => comments.filter((one) => one.material?.materialId === picture.id))
  const page = { ...open, materials: [picture], comments: said }
  const answers = answersToPicture(page, picture)
  const on = { materialId: picture.id }
  return (
    <div>
      {src ? <img className="an-picture" src={src} alt={picture.title} /> : null}
      {answers.map(({ comment, is }) => {
        const name = comment.author?.name ?? ''
        const at = answeredWhen(comment)
        return (
          <p key={comment.id} className="w-meta">
            <span>{is === 'approved' ? 'Approved by' : STANDS[is]}</span>{' '}
            <span>
              <Bidi>{name}</Bidi>, {at}
            </span>
          </p>
        )
      })}
      {liveRole === null ? null : (
        <div className="an-acts">
          <AnswerActs
            acts={[
              { label: 'Approve', run: () => giveAnswer(studio, { said: 'approved', on }), off: liveMe !== null && alreadyApproved(page, on, liveMe.id) },
              { label: 'Request a change…', run: () => acts.showOver(`change:@${picture.id}`) },
            ]}
          />
        </div>
      )}
    </div>
  )
}

/** The picture's address while it is on the screen, read from this device or the project's server. */
function usePicture(material: MaterialItem | null): string | null {
  const { materialSeam } = useStudio()
  const [src, setSrc] = useState<string | null>(null)
  const key = material?.file?.key
  useEffect(() => {
    if (!material || key === undefined) return
    let live = true
    let made: string | null = null
    void import('@/features/session/materialFileActs')
      .then(({ fileBytes }) => fileBytes(materialSeam, materialSeam.current()!, material.file!))
      .then((kept) => {
        if (!kept || !live) return
        made = URL.createObjectURL(new Blob([kept.bytes], { type: kept.type }))
        setSrc(made)
      })
      .catch(() => {})
    return () => {
      live = false
      setSrc(null)
      if (made) URL.revokeObjectURL(made)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the picture is its file's key
  }, [key, materialSeam])
  return src
}
