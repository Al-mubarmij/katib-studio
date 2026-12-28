/** The feed beside the open post (ADR 0258), in the pane a material is read in.
 *
 *  Precedent: `reference/patterns/a-post-as-the-feed-draws-it.md`, where
 *  `reference/patterns/the-reading-pane-beside-the-editor.md` puts it. */
import { previewFrameFor } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { BesidePane } from '../typeViews/BesidePane'
import { useType } from '../typeParts'
import { PostFeed } from './PostFeed'

export function FeedPane(pane: ReadBesidePaneProps) {
  const { activeDocument, activeFormat, activeProject, changeDocument } = useStudio()
  const frame = previewFrameFor(activeFormat)
  const acts = useType()?.acts
  if (!activeDocument || !frame?.post) return null
  // A press goes to the slide on the page; a key only shows it, and stays in the strip.
  const pick = (id: string, how: 'press' | 'key') => (how === 'press' ? acts?.goToSection(activeDocument.id, id, { start: 0, end: 0 }) : pane.onPick?.(id))
  return (
    <BesidePane pane={pane} title={frame.label} close="Close preview" resize="Resize preview">
      <PostFeed key={activeDocument.id} document={activeDocument} project={activeProject} frame={{ ...frame, post: frame.post }} section={pane.section} onPick={pick} change={(edit) => void changeDocument(activeDocument.id, edit)} />
    </BesidePane>
  )
}
