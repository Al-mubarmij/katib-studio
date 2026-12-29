/** A page of the site in a search and as a link somebody shared, beside the page as it is written (ADR 0259 point
 *  9), in the pane a material is read in. Precedent: `reference/patterns/a-page-in-a-search-and-as-a-link.md`,
 *  where `reference/patterns/the-reading-pane-beside-the-editor.md` puts it. */
import { previewFrameFor } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { useType } from '../typeParts'
import { BesidePane } from '../typeViews/BesidePane'
import { LinkPreview } from './LinkPreview'

export function LinkPane(pane: ReadBesidePaneProps) {
  const { activeDocument, activeFormat, activeProject } = useStudio()
  const acts = useType()?.acts
  const frame = previewFrameFor(activeFormat)
  if (!activeDocument || !frame?.link) return null
  return (
    <BesidePane pane={pane} title={frame.label} close="Close preview" resize="Resize preview">
      <LinkPreview document={activeDocument} project={activeProject} frame={{ ...frame, link: frame.link }} onPick={(id) => acts?.goToSection(activeDocument.id, id, { start: 0, end: 0 })} />
    </BesidePane>
  )
}
