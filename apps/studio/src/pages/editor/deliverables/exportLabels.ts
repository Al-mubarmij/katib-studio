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
  profile: DeliverablesProfile | null,
  language?: PublishLanguage,
): DeliverableExportLabels {
  if (profile === null) return NO_DELIVERABLE_VOCABULARY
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

/**
 * WHAT A PRODUCTION THAT DECLARES NO DELIVERABLES CALLS THINGS: nothing (ADR 0158).
 *
 * A project type may name no deliverables profile at all — the field's own note in
 * `projectTypes.ts` says so, and the Campaign is the first type to take it up. Its hand
 * off is the deck; there is no shot list, no on-screen text, no caption draft and no
 * shorts list, because none of those is a thing a campaign HAS.
 *
 * So the null case returns the ABSENCE rather than borrowed video words. Every heading is
 * empty and every id resolves to itself, which is honest: a recipe that names no
 * deliverable artifact never reads a single field of this object, and one that named one
 * while declaring no vocabulary would produce a visibly blank heading rather than a table
 * quietly labelled with another production kind's words. Making that unreachable is
 * roadmap row 5's guard (a Format may declare only a set whose deliverables it can
 * produce), not a default hidden here.
 *
 * The caption rules are zero for the same reason and with the same limit stated: a
 * production with no caption deliverable has no caption geometry, and nothing that runs
 * for such a recipe asks for one.
 */
const NO_DELIVERABLE_VOCABULARY: DeliverableExportLabels = {
  shotColumns: {
    ordinal: '', section: '', passage: '', start: '', end: '',
    visual: '', footageType: '', source: '', notes: '', delivery: '',
  },
  footageTypeLabel: (id) => id,
  deliveryMarkLabel: (id) => id,
  hasDeliveryMarks: false,
  screenNoteLabels: (kind) => ({ label: kind, primaryLabel: '', secondaryLabel: '', scriptCue: '' }),
  captions: { charactersPerLine: 0, linesPerCaption: 0, untimedNote: '', handoffNote: '' },
  shortColumns: {
    ordinal: '', section: '', title: '', hook: '', coverLine: '',
    caption: '', duration: '', position: '', end: '', script: '',
  },
}
