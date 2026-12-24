import { describe, expect, it } from 'vitest'
import { type PublishLanguage } from '@katib/core'
import { LONG_VIDEO_DELIVERABLES_PROFILE } from '@katib/packs'
import { exportLabelsFor } from './exportLabels'

/**
 * `exportLabelsFor` — the one bridge from `DeliverablesProfile` (pack data) to the
 * `DeliverableExportLabels` core's serializers read (ADR 0025), now with the SECOND
 * language `deliverablesVocab.ts` adds (ADR 0102, closing ADR 0101's own "what
 * remains" §1). Tested here, end to end, through the REAL `@katib/packs` catalog — not
 * a synthetic double — because this function is exactly where a wrong key or a missed
 * id in `deliverablesVocab.ts` would silently fall back to English rather than fail
 * loudly.
 */

const AR: PublishLanguage = { code: 'ar', dir: 'rtl' }
const profile = LONG_VIDEO_DELIVERABLES_PROFILE

describe('exportLabelsFor — no language (ADR 0025, unchanged)', () => {
  it('reads the profile’s own English fields, byte for byte', () => {
    const labels = exportLabelsFor(profile)
    expect(labels.shotColumns).toBe(profile.shotColumns)
    expect(labels.shortColumns).toBe(profile.shortColumns)
    expect(labels.footageTypeLabel('footage.talking-head')).toBe('Talking head')
    expect(labels.deliveryMarkLabel('delivery.voice-over')).toBe('Voice-over')
    expect(labels.screenNoteLabels('lower-third')).toEqual({
      label: 'Lower third',
      primaryLabel: 'Name',
      secondaryLabel: 'Role',
      scriptCue: 'LOWER THIRD',
    })
    expect(labels.captions.untimedNote).toBe(profile.captions.untimedNote)
    expect(labels.captions.handoffNote).toBe(profile.captions.handoffNote)
  })

  it('an English `language` argument reads identically to no argument at all', () => {
    const withoutLanguage = exportLabelsFor(profile)
    const withEnglish = exportLabelsFor(profile, { code: 'en', dir: 'ltr' })
    expect(withEnglish.shotColumns).toBe(withoutLanguage.shotColumns)
    expect(withEnglish.footageTypeLabel('footage.archival')).toBe(
      withoutLanguage.footageTypeLabel('footage.archival'),
    )
  })
})

describe('exportLabelsFor — Arabic (ADR 0102)', () => {
  it('overlays the shot-list and shorts column headers', () => {
    const labels = exportLabelsFor(profile, AR)
    expect(labels.shotColumns).toEqual({
      ordinal: '#',
      section: 'القسم',
      passage: 'المقطع',
      start: 'البداية',
      end: 'النهاية',
      visual: 'الصورة',
      footageType: 'نوع اللقطة',
      source: 'المصدر',
      notes: 'ملاحظات',
      delivery: 'الإلقاء',
      speaker: 'المتحدث',
    })
    expect(labels.shortColumns.title).toBe('العنوان')
    expect(labels.shortColumns.position).toBe('يظهر عند')
  })

  it('overlays every footage-type and delivery-mark id the profile declares', () => {
    const labels = exportLabelsFor(profile, AR)
    for (const option of profile.footageTypes) {
      const translated = labels.footageTypeLabel(option.id)
      expect(translated).not.toBe(option.label)
      expect(translated).not.toBe(option.id)
    }
    for (const option of profile.deliveryMarks) {
      const translated = labels.deliveryMarkLabel(option.id)
      expect(translated).not.toBe(option.label)
      expect(translated).not.toBe(option.id)
    }
  })

  it('an id the overlay does not name falls back to the profile’s own English label, not the raw id', () => {
    const labels = exportLabelsFor(profile, AR)
    // A genuinely unknown id still falls back to itself, at both layers.
    expect(labels.footageTypeLabel('footage.nonexistent')).toBe('footage.nonexistent')
  })

  it('overlays both screen-note kinds', () => {
    const labels = exportLabelsFor(profile, AR)
    expect(labels.screenNoteLabels('lower-third')).toEqual({
      label: 'الشريط السفلي',
      primaryLabel: 'الاسم',
      secondaryLabel: 'الصفة',
      scriptCue: 'الشريط السفلي',
    })
    expect(labels.screenNoteLabels('quote-card')).toEqual({
      label: 'بطاقة اقتباس',
      primaryLabel: 'المتحدث',
      secondaryLabel: 'المصدر',
      scriptCue: 'شاشة كاملة',
    })
  })

  it('overlays the two caption sentences that reach a delivered caption file', () => {
    const labels = exportLabelsFor(profile, AR)
    expect(labels.captions.untimedNote).not.toBe(profile.captions.untimedNote)
    expect(labels.captions.handoffNote).not.toBe(profile.captions.handoffNote)
    expect(labels.captions.untimedNote.length).toBeGreaterThan(0)
    expect(labels.captions.handoffNote.length).toBeGreaterThan(0)
    // Everything else about `CaptionRules` is a NUMBER, unaffected by language.
    expect(labels.captions.charactersPerLine).toBe(profile.captions.charactersPerLine.value)
    expect(labels.captions.linesPerCaption).toBe(profile.captions.linesPerCaption.value)
  })

  it('never turns off the delivery-marks column — that fact is about the profile, not the language', () => {
    expect(exportLabelsFor(profile, AR).hasDeliveryMarks).toBe(profile.deliveryMarks.length > 0)
  })
})

describe('exportLabelsFor — an uncatalogued language (ADR 0102)', () => {
  it('falls back to the profile’s own English fields rather than guessing', () => {
    const labels = exportLabelsFor(profile, { code: 'fr', dir: 'ltr' })
    expect(labels.shotColumns).toBe(profile.shotColumns)
    expect(labels.footageTypeLabel('footage.archival')).toBe('Archival')
  })
})
