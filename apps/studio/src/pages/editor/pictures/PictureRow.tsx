/**
 * THE PICTURE, AMONG THE FACTS of what it is of (ADR 0258 point 4): it small, its name and the way to another
 * or to none; with none, the way to one. A file dropped on it goes in. On a phone it is a row that opens the
 * choices.
 *
 * Precedent: `reference/patterns/the-picture-in-a-post.md`.
 */
import { Suspense, lazy, useState } from 'react'
import type { StudioDocument } from '@katib/core'
import { pictureIn, setPicture } from '@katib/core/pictures'
import { autoDir } from '@katib/ui'
import { ChoiceRow } from '@/shared/phone/controls'
import { ListRow } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import type { TypePage } from '../typeParts'
import { Row } from '../typeViews/facts'
import { PictureOn } from './PictureOn'
import type { Change } from './putPicture'
import { usePictureDrop } from './drop'
import './pictures.css'

const PictureWindow = lazy(() => import('./PictureChoices').then((m) => ({ default: m.PictureWindow })))
const Choices = lazy(() => import('./PictureChoices').then((m) => ({ default: m.PictureChoices })))

const ANY = [0, Infinity] as const

interface PictureRowProps {
  document: StudioDocument
  on: string
  /** Picture, Cover. */
  name: string
  change: Change
  push?: (page: TypePage) => void
  /** The page as it is when the pushed page draws. */
  usePage: () => StudioDocument | undefined
}

export function PictureRow({ document, on, name, change, push, usePage }: PictureRowProps) {
  const edits = useWrites()
  const [choosing, setChoosing] = useState(false)
  const drop = usePictureDrop(document, on, change)
  const picture = pictureIn(document, on)
  const remove = () => change((doc) => setPicture(doc, on, null))
  if (push) {
    const Page: TypePage['Page'] = ({ pop }) => {
      const page = usePage()
      return page ? (
        <Suspense fallback={null}>
          <Choices document={page} on={on} change={change} name={name} onDone={pop} phone />
        </Suspense>
      ) : null
    }
    return (
      <>
        <ChoiceRow label={name} answer={picture?.title ?? 'None'} onPress={() => push({ title: name, Page })} />
        {picture ? <ListRow title={`Remove ${name.toLowerCase()}`} tone="destructive" writes onPress={remove} /> : null}
      </>
    )
  }
  return (
    <div className="picture-drop" {...drop}>
      <Row label={name}>
        {picture ? (
          <span className="picture-held">
            <span className="picture-row">
              <span className="picture-thumb">
                <PictureOn document={document} picture={picture} shape={ANY} alt="" />
              </span>
              <span className="w-value picture-name" {...autoDir(picture.title)}>
                {picture.title}
              </span>
            </span>
            <span className="picture-row">
              <button type="button" className="ed-control" aria-haspopup="dialog" aria-label={`Change ${name.toLowerCase()}…`} {...edits.press(() => setChoosing(true))}>
                Change…
              </button>
              <button type="button" className="ed-control" aria-label={`Remove ${name.toLowerCase()}`} {...edits.press(remove)}>
                Remove
              </button>
            </span>
          </span>
        ) : (
          <button type="button" className="ed-control" aria-haspopup="dialog" {...edits.press(() => setChoosing(true))}>
            Choose…
          </button>
        )}
      </Row>
      {choosing ? (
        <Suspense fallback={null}>
          <PictureWindow document={document} on={on} change={change} name={name} onDone={() => setChoosing(false)} />
        </Suspense>
      ) : null}
    </div>
  )
}
