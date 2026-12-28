/** The same thing for another platform, beside the one being written (ADR 0262, Also for): its feed, and
 *  from it to its page. */
import { useEffect, useState } from 'react'
import type { StudioDocument } from '@katib/core'
import { fetchTypeData, findFormat, previewFrameFor } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { PostFeed } from '../calendar/PostFeed'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { BesidePane } from '../typeViews/BesidePane'
import { useType } from '../typeParts'

export function OtherPane({ of, ...pane }: ReadBesidePaneProps & { of: string }) {
  const { documents, activeProject, readDocument } = useStudio()
  const [other, setOther] = useState<StudioDocument | null>(null)
  const acts = useType()?.acts
  const written = documents.find(({ id }) => id === of)?.updatedAt
  useEffect(() => {
    let live = true
    void readDocument(of).then(async (doc) => {
      await fetchTypeData([doc?.formatId])
      if (live) setOther(doc ?? null)
    }, () => {})
    return () => {
      live = false
    }
  }, [of, written, readDocument])
  const frame = other && previewFrameFor(findFormat(other.formatId) ?? null)
  if (!other || !frame?.post) return null
  const go = (sectionId: string) => acts?.goToSection(other.id, sectionId, { start: 0, end: 0 })
  return (
    <BesidePane pane={pane} title={frame.label} close="Close preview" resize="Resize preview" onOpen={() => go(other.sections[0]!.id)}>
      <PostFeed key={other.id} document={other} project={activeProject} frame={{ ...frame, post: frame.post }} section={null} onPick={(id, how) => how === 'press' && go(id)} />
    </BesidePane>
  )
}
