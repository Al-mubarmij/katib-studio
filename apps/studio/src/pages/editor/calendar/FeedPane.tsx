/** The feed beside the open post (ADR 0258), in the pane a material is read in.
 *
 *  Precedent: `reference/patterns/a-post-as-the-feed-draws-it.md`, where
 *  `reference/patterns/the-reading-pane-beside-the-editor.md` puts it. */
import { previewFrameFor } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { BesidePane } from '../typeViews/BesidePane'
import { PostFeed } from './PostFeed'

export function FeedPane(pane: ReadBesidePaneProps) {
  const { activeDocument, activeFormat, activeProject } = useStudio()
  const frame = previewFrameFor(activeFormat)
  if (!activeDocument || !frame?.post) return null
  return (
    <BesidePane pane={pane} title={frame.label} close="Close preview" resize="Resize preview">
      <PostFeed key={activeDocument.id} document={activeDocument} project={activeProject} frame={{ ...frame, post: frame.post }} />
    </BesidePane>
  )
}
