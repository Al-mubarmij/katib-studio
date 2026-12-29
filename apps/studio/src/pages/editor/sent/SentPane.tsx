/** The email in its inbox, or the message on its phone, beside the page as it is typed (ADR 0259 point 11), in
 *  the pane a material is read in. Precedent: `reference/patterns/an-email-in-the-inbox.md` and
 *  `reference/patterns/a-phone-message-and-its-count.md`, where
 *  `reference/patterns/the-reading-pane-beside-the-editor.md` puts them. */
import { previewFrameFor } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { useType } from '../typeParts'
import { BesidePane } from '../typeViews/BesidePane'
import { SentPreview } from './SentPreview'

export function SentPane(pane: ReadBesidePaneProps) {
  const { activeDocument, activeFormat, activeProject } = useStudio()
  const acts = useType()?.acts
  const frame = previewFrameFor(activeFormat)
  if (!activeDocument || !frame) return null
  return (
    <BesidePane pane={pane} title={frame.label} close="Close preview" resize="Resize preview">
      <SentPreview document={activeDocument} project={activeProject} frame={frame} onPick={(id) => acts?.goToSection(activeDocument.id, id, { start: 0, end: 0 })} />
    </BesidePane>
  )
}
