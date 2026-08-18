import { type DeliverableExportLabels } from '@katib/core'
import {
  deliveryMarkLabel,
  footageTypeLabel,
  screenNoteSpecFor,
  type DeliverablesProfile,
} from '@katib/packs'

/**
 * The one bridge from the deliverables PROFILE (pack data) to the words the core
 * serializers need (ADR 0025).
 *
 * It exists so that core imports no pack and the packs import no core: core states
 * what words a file needs, the pack owns what those words are, and this thin function
 * — in the app, where both are already in scope — hands one to the other. The same
 * seam `ChapterClock` and `ChapterRules` use for packaging.
 */
export function exportLabelsFor(profile: DeliverablesProfile): DeliverableExportLabels {
  return {
    shotColumns: profile.shotColumns,
    footageTypeLabel: (id) => footageTypeLabel(profile, id),
    deliveryMarkLabel: (id) => deliveryMarkLabel(profile, id),
    hasDeliveryMarks: profile.deliveryMarks.length > 0,
    screenNoteLabels: (kind) => {
      const spec = screenNoteSpecFor(profile, kind)
      return {
        label: spec?.label ?? kind,
        primaryLabel: spec?.primaryLabel ?? '',
        secondaryLabel: spec?.secondaryLabel ?? '',
        scriptCue: spec?.scriptCue ?? '',
      }
    },
    captions: {
      charactersPerLine: profile.captions.charactersPerLine.value,
      linesPerCaption: profile.captions.linesPerCaption.value,
      untimedNote: profile.captions.untimedNote,
      handoffNote: profile.captions.handoffNote,
    },
    shortColumns: profile.shortColumns,
  }
}
