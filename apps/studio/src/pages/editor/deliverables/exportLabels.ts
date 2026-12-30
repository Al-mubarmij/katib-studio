import { documentIsPredominantlyArabic, outgoingOf, withDeliveryTitles, type DeliverableExportLabels, type DubbingWords, type Project, type PublishChrome, type PublishLanguage, type StudioDocument, type Translation } from '@katib/core'
import {
  captionRulesOf,
  deliverablesVocabOverlayFor,
  deliveryMarkLabel,
  dubbingWordsFor,
  footageTypeLabel,
  formatFor,
  projectLanguageChoiceById,
  publishChromeFor,
  publishLanguageFor,
  screenNoteSpecFor,
  NO_CAPTION_NORMS,
  NO_SHORT_COLUMNS,
  NO_SHOT_COLUMNS,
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
 * English fields: the words of the screen. A file's are `deliveredIn`'s, below. When a catalogued language IS given (only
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
  // A profile declares the caption norms only if it hands captions over (ADR 0213); a
  // recipe that names no caption artifact never reads one of these fields.
  const captions = profile.captions ?? NO_CAPTION_NORMS
  return {
    shotColumns: overlay?.shotColumns ?? profile.shotColumns ?? NO_SHOT_COLUMNS,
    variety: (tag) => projectLanguageChoiceById(tag)?.label,
    footageTypeLabel: (id) => overlay?.footageTypes[id] ?? footageTypeLabel(profile, id),
    deliveryMarkLabel: (id) => overlay?.deliveryMarks[id] ?? deliveryMarkLabel(profile, id),
    hasDeliveryMarks: (profile.deliveryMarks ?? []).length > 0,
    // The pack's own graphic hold (ADR 0078) — what makes a lower third's and a quote
    // card's END an authored out in a handed-off file rather than a guess (ADR 0172). Not
    // a word, like `hasDeliveryMarks` above: this bridge carries every pack fact the core
    // serializers need, not only the vocabulary.
    defaultGraphicHoldSeconds: profile.defaultGraphicHoldSeconds,
    languageDir: (code) => profile.languages.find((language) => language.code === code)?.dir,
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
      ...captionRulesOf(captions),
      untimedNote: overlay?.captions.untimedNote ?? captions.untimedNote,
      handoffNote: overlay?.captions.handoffNote ?? captions.handoffNote,
    },
    shortColumns: overlay?.shortColumns ?? profile.shortColumns ?? NO_SHORT_COLUMNS,
    dubbing: dubbingLabelsFor(profile, language?.code),
    translationCode: (translation) => translationCodeIn(profile, translation),
  }
}

/** Everything a deliverable's own download is written in. */
export interface DeliveredIn {
  labels: DeliverableExportLabels
  language: PublishLanguage
  chrome: PublishChrome
}

/**
 * What a deliverable's own download is written in (ADR 0243 §2): the project's language, or else the
 * writing's, with the project's dates, which is what Hand off starts in. The one home of it, so that
 * a list taken on its own and the same list in the folder read the same.
 */
export function deliveredIn(
  profile: DeliverablesProfile | null,
  { document, language, project }: { document: StudioDocument; language?: string | null; project?: Pick<Project, 'metadata'> | null },
): DeliveredIn {
  const code = language ?? (documentIsPredominantlyArabic(document) ? 'ar' : 'en')
  const { calendar } = outgoingOf(project)
  const own: PublishLanguage = { ...publishLanguageFor(code), ...(calendar && { calendar }) }
  const named = (page: StudioDocument) => withDeliveryTitles(page, formatFor(page.formatId), own)
  return { labels: { ...exportLabelsFor(profile, own), named }, language: own, chrome: publishChromeFor(code) }
}

/** The dubbing script's words (ADR 0257 VD-14): its own, and the shot list's for the columns both have. */
function dubbingLabelsFor(profile: DeliverablesProfile, language?: string): DubbingWords | undefined {
  const own = dubbingWordsFor(profile.id, language)
  const { ordinal, section, speaker = '', notes } = deliverablesVocabOverlayFor(profile.id, language)?.shotColumns ?? profile.shotColumns ?? NO_SHOT_COLUMNS
  return own ? { ...own, ordinal, section, speaker, notes } : undefined
}

const languageName = (name: string): string => name.trim().replace(/\s+/g, ' ').toLowerCase()

/** A translation's BCP 47 code. One from before the picker has a name alone, matched to the pack's
 *  list however it was spaced or cased; nothing on disk is rewritten (ADR 0008, ADR 0067). */
export function translationCodeIn(profile: DeliverablesProfile, { code, language }: Translation): string | undefined {
  const name = languageName(language)
  return code ?? (name ? profile.languages.find((option) => languageName(option.label) === name)?.code : undefined)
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
  shotColumns: NO_SHOT_COLUMNS,
  footageTypeLabel: (id) => id,
  deliveryMarkLabel: (id) => id,
  hasDeliveryMarks: false,
  screenNoteLabels: (kind) => ({ label: kind, primaryLabel: '', secondaryLabel: '', scriptCue: '' }),
  captions: {
    charactersPerLine: NO_CAPTION_NORMS.charactersPerLine.value,
    linesPerCaption: NO_CAPTION_NORMS.linesPerCaption.value,
    untimedNote: NO_CAPTION_NORMS.untimedNote,
    handoffNote: NO_CAPTION_NORMS.handoffNote,
  },
  shortColumns: NO_SHORT_COLUMNS,
}
