/**
 * CHOOSING A PICTURE (ADR 0258 point 4): the ones the project's materials have, each to press, and one from the
 * computer or the phone. On the desk it is a window, and on a phone a page of Properties.
 *
 * Precedent: `reference/patterns/the-picture-in-a-post.md`: WordPress's Featured image and its library.
 */
import { useEffect, useState } from 'react'
import type { MaterialItem, StudioDocument } from '@katib/core'
import { pictureIn, picturesAmong } from '@katib/core/pictures'
import { autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ListRow, PlainList } from '@/shared/phone/rows'
import { StudioWindow } from '@/shared/StudioWindow'
import { PictureOn } from './PictureOn'
import { chooseAndPut, putMaterial, type Change } from './putPicture'
import './pictures.css'

interface Choosing {
  document: StudioDocument
  on: string
  change: Change
  /** What it is called there: Picture, Cover. */
  name: string
  onDone: () => void
}

export const CHOOSE_FILE = 'Choose a file…'
/** Any shape, as the picture is. */
const WHOLE = [0, Infinity] as const

/** The page's own first, then the others' in the project's order, each file once. */
function useProjectPictures(page: StudioDocument): { document: StudioDocument; material: MaterialItem }[] {
  const { activeProject, documents, loadTheJob } = useStudio()
  const [job, setJob] = useState<readonly StudioDocument[]>([])
  useEffect(() => {
    let live = true
    void loadTheJob().then((all) => live && setJob(all.map(({ document }) => document)))
    return () => {
      live = false
    }
  }, [loadTheJob, documents])
  const seen = new Set<string>()
  return [page, ...job.filter(({ id }) => id !== page.id), { ...page, materials: activeProject?.sharedMaterials ?? [] }].flatMap((document) =>
    picturesAmong(document).flatMap((material) => {
      if (seen.has(material.file!.key)) return []
      seen.add(material.file!.key)
      return [{ document, material }]
    }),
  )
}

export function PictureChoices({ document: page, on, change, name, onDone, phone = false }: Choosing & { phone?: boolean }) {
  const studio = useStudio()
  const now = pictureIn(page, on)
  const pictures = useProjectPictures(page)
  const [busy, setBusy] = useState(false)
  const fromFile = () => {
    if (busy) return
    setBusy(true)
    void chooseAndPut(studio, page, change, on).then((put) => {
      setBusy(false)
      if (put) onDone()
    })
  }
  return (
    <div className="picture-choices">
      {phone ? (
        <PlainList label={name}>
          <ListRow title={CHOOSE_FILE} tone="act" writes onPress={fromFile} />
        </PlainList>
      ) : (
        <div>
          <button type="button" className="ed-control ed-control--primary" aria-disabled={busy || undefined} onClick={fromFile}>
            {CHOOSE_FILE}
          </button>
        </div>
      )}
      {pictures.length > 0 ? (
        <ul className={phone ? 'picture-list picture-list--phone' : 'picture-list'} aria-label="Materials">
          {pictures.map(({ document, material }) => (
            <li key={material.file!.key}>
              <button
                type="button"
                className="picture-choice"
                aria-pressed={now?.file?.key === material.file!.key}
                onClick={() => {
                  putMaterial(change, on, material)
                  onDone()
                }}
              >
                <span className="picture-thumb">
                  <PictureOn document={document} picture={material} shape={WHOLE} alt="" />
                </span>
                <span className="w-value picture-name" {...autoDir(material.title)}>
                  {material.title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export function PictureWindow(props: Choosing) {
  return (
    <StudioWindow open title={props.name} onClose={props.onDone} variant="picture">
      <div className="picture-window">
        <PictureChoices {...props} />
      </div>
    </StudioWindow>
  )
}
