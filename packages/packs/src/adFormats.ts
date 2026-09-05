/** Multi-platform writing contracts. Primary sources checked 2026-09-05:
 * docs/studio/research/ad-variant-matrix-platforms.md (ADR 0200).
 * Meta seeds are Studio defaults, not platform minimums or placement guarantees. */
import type { AdProfile, Format } from '@katib/core'

export const GOOGLE_AD_PROFILE: AdProfile = {
  platform: 'Google Ads',
  preview: 'search',
  sourceUrl: 'https://support.google.com/google-ads/answer/7684791?hl=en',
  verifiedOn: '2026-09-05',
  countingNote: 'Local characters count graphemes. Google counts some scripts differently. Check final copy and dynamic substitutions in Google Ads.',
  fields: [
    { role: 'ad-url', label: 'Final URL', min: 1, max: 1, kind: 'url', singleLine: true },
    { role: 'ad-path-1', label: 'Display path 1', min: 0, max: 1, kind: 'path', textLimit: 15, singleLine: true },
    { role: 'ad-path-2', label: 'Display path 2', min: 0, max: 1, kind: 'path', textLimit: 15, singleLine: true },
    { role: 'ad-headline', label: 'Headline', min: 3, max: 15, textLimit: 30, singleLine: true, pinPositions: [1, 2, 3] },
    { role: 'ad-description', label: 'Description', min: 2, max: 4, textLimit: 90, singleLine: true, pinPositions: [1, 2] },
  ],
}

export const MICROSOFT_AD_PROFILE: AdProfile = {
  platform: 'Microsoft Advertising',
  preview: 'search',
  sourceUrl: 'https://learn.microsoft.com/en-us/advertising/campaign-management-service/responsivesearchad?view=bingads-13',
  verifiedOn: '2026-09-05',
  countingNote: 'Local characters count graphemes. Microsoft counts double-width characters differently; dynamic input is checked after substitution. Confirm final copy in Microsoft Advertising.',
  uniqueHeadlines: true,
  pathTwoNeedsOne: true,
  fields: [
    { role: 'ad-url', label: 'Final URL', min: 1, max: 1, kind: 'url', textLimit: 2048, singleLine: true },
    { role: 'ad-path-1', label: 'Display path 1', min: 0, max: 1, kind: 'path', textLimit: 15, singleLine: true },
    { role: 'ad-path-2', label: 'Display path 2', min: 0, max: 1, kind: 'path', textLimit: 15, singleLine: true },
    { role: 'ad-headline', label: 'Headline', min: 3, max: 15, textLimit: 30, singleLine: true, pinPositions: [1, 2, 3] },
    { role: 'ad-description', label: 'Description', min: 2, max: 4, textLimit: 90, singleLine: true, pinPositions: [1, 2] },
  ],
}

export const META_AD_PROFILE: AdProfile = {
  platform: 'Meta',
  preview: 'draft',
  sourceUrl: 'https://github.com/facebook/facebook-python-business-sdk/blob/main/facebook_business/adobjects/adassetfeedspec.py',
  verifiedOn: '2026-09-05',
  countingNote: 'Draft copy. Placement limits and CTA eligibility need checking in Ads Manager. No universal text limits are verified here.',
  fields: [
    { role: 'ad-url', label: 'Destination URL', max: 1, kind: 'url', singleLine: true },
    { role: 'ad-primary', label: 'Primary text' },
    { role: 'ad-headline', label: 'Headline' },
    { role: 'ad-description', label: 'Description' },
    { role: 'ad-cta', label: 'Call to action', max: 1, hint: 'For example: Learn more, Shop now or Sign up. Check availability in Ads Manager.' },
    { role: 'ad-visual', label: 'Image description', max: 1, hint: 'Describe the planned image for the designer.' },
  ],
}

export const GOOGLE_AD_FORMAT: Format = {
  id: 'format.google-rsa', family: 'advertising', label: 'Google responsive search ad',
  lengthUnit: 'chars', editorSurface: 'grid', adProfile: GOOGLE_AD_PROFILE,
  structureTemplate: GOOGLE_AD_PROFILE.fields, timelineLanes: ['takes'], previewLenses: [],
  shipPresets: [], deliverableSetIds: ['publish.ad-matrix'], repurposeTargets: [],
  standaloneCreation: true, methodTags: [],
}
export const MICROSOFT_AD_FORMAT: Format = {
  id: 'format.microsoft-rsa', family: 'advertising', label: 'Microsoft responsive search ad',
  lengthUnit: 'chars', editorSurface: 'grid', adProfile: MICROSOFT_AD_PROFILE,
  structureTemplate: MICROSOFT_AD_PROFILE.fields, timelineLanes: ['takes'], previewLenses: [],
  shipPresets: [], deliverableSetIds: ['publish.ad-matrix'], repurposeTargets: [],
  standaloneCreation: true, methodTags: [],
}
export const META_AD_FORMAT: Format = {
  id: 'format.meta-ad', family: 'advertising', label: 'Meta ad copy',
  lengthUnit: 'chars', editorSurface: 'grid', adProfile: META_AD_PROFILE,
  structureTemplate: META_AD_PROFILE.fields, timelineLanes: ['takes'], previewLenses: [],
  shipPresets: [], deliverableSetIds: ['publish.ad-matrix'], repurposeTargets: [],
  standaloneCreation: true, methodTags: [],
}
