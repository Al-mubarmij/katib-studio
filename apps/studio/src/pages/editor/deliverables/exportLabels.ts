import { type DeliverableExportLabels, type PublishLanguage } from '@katib/core'
import {
  deliverablesVocabOverlayFor,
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
 *
 * `language` (ADR 0101 §1a follow-up) is OPTIONAL and defaults to the profile's own
 * English fields, exactly as before — a caller that never mentions a language (every
 * caller before this parameter existed, and the Deliverables node's own download
 * buttons today) gets byte-identical labels. When a catalogued language IS given (only
 * `'ar'` today, `deliverablesVocab.ts`), each field is overlaid from that catalog with
 * the profile's own English value as the per-field fallback, so an id the overlay does
 * not name (should the catalog ever fall behind the profile) still resolves rather than
 * silently disappearing.
 */
export function exportLabelsFor(
  profile: DeliverablesProfile,
  language?: PublishLanguage,
): DeliverableExportLabels {
  const overlay = deliverablesVocabOverlayFor(profile.id, language?.code)
  return {
    shotColumns: overlay?.shotColumns ?? profile.shotColumns,
    footageTypeLabel: (id) => overlay?.footageTypes[id] ?? footageTypeLabel(profile, id),
    deliveryMarkLabel: (id) => overlay?.deliveryMarks[id] ?? deliveryMarkLabel(profile, id),
    hasDeliveryMarks: profile.deliveryMarks.length > 0,
    // The pack's own graphic hold (ADR 0078) — what makes a lower third's and a quote
    // card's END an authored out in a handed-off file rather than a guess (ADR 0172). Not
    // a word, like `hasDeliveryMarks` above: this bridge carries every pack fact the core
    // serializers need, not only the vocabulary.
    defaultGraphicHoldSeconds: profile.defaultGraphicHoldSeconds,
    screenNoteLabels: (kind) => {
      const spec = screenNoteSpecFor(profile, kind)
      const translated = overlay?.screenNotes[kind]
      return {
        label: translated?.label ?? spec?.label ?? kind,
        primaryLabel: translated?.primaryLabel ?? spec?.primaryLabel ?? '',
        secondaryLabel: translated?.secondaryLabel ?? spec?.secondaryLabel ?? '',
        scriptCue: translated?.scriptCue ?? spec?.scriptCue ?? '',
      }
    },
    captions: {
      charactersPerLine: profile.captions.charactersPerLine.value,
      linesPerCaption: profile.captions.linesPerCaption.value,
      untimedNote: overlay?.captions.untimedNote ?? profile.captions.untimedNote,
      handoffNote: overlay?.captions.handoffNote ?? profile.captions.handoffNote,
    },
    shortColumns: overlay?.shortColumns ?? profile.shortColumns,
  }
}
