/**
 * First-party Format records (DATA, ADR 0002). Ported from the `tableread`
 * prototype's cluster. Three peers to start (ADR 0007 — every format is a
 * first-class starting point, none is THE source you must go through):
 * Long video, Short, Newsletter.
 *
 * Leaf-pack ids referenced here (previewLenses / shipPresets / repurposeTargets)
 * are seeded now and wired as those surfaces land; dangling ids stay inert.
 */
import { type Format } from '@katib/core'

export const LONG_VIDEO_FORMAT: Format = {
  id: 'format.long-video',
  family: 'long-video',
  label: 'Long video',
  lengthUnit: 'run-min',
  tempoWpm: 150, // spoken tempo, slower than the 240-wpm reading default
  editorSurface: 'teleprompter',
  structureTemplate: [
    { role: 'hook', label: 'Hook', max: 1, hint: 'Earn the next 30 seconds.' },
    { role: 'context', label: 'Context' },
    { role: 'payoff', label: 'Payoff beat' },
    { role: 'cta', label: 'CTA', max: 1 },
  ],
  timelineLanes: ['sections', 'threads', 'promises', 'held-beats', 'curves', 'reels'],
  previewLenses: ['preview.teleprompter', 'preview.skim'],
  shipPresets: ['export.autocue', 'export.captions-srt', 'export.plaintext'],
  repurposeTargets: ['format.short-video', 'format.newsletter'],
  methodTags: ['long-video'],
}

export const SHORT_VIDEO_FORMAT: Format = {
  id: 'format.short-video',
  family: 'short-video',
  label: 'Short',
  lengthUnit: 'sec',
  tempoWpm: 150, // same spoken tempo as long-video — a Short is a cut, not a re-read
  hardCap: { unit: 'sec', value: 45 },
  editorSurface: 'teleprompter',
  structureTemplate: [
    { role: 'cold-open', label: 'Cold open', max: 1, hint: 'Earn the scroll in the first second.' },
    { role: 'turn', label: 'Turn' },
    { role: 'cta', label: 'CTA', max: 1 },
  ],
  timelineLanes: ['sections', 'promises', 'held-beats', 'reels'],
  previewLenses: ['preview.teleprompter', 'preview.skim'],
  shipPresets: ['export.autocue', 'export.captions-srt', 'export.plaintext'],
  repurposeTargets: [],
  methodTags: ['short-video'],
}

export const NEWSLETTER_FORMAT: Format = {
  id: 'format.newsletter',
  family: 'newsletter',
  label: 'Newsletter',
  lengthUnit: 'read-min',
  tempoWpm: 240,
  editorSurface: 'prose',
  structureTemplate: [
    { role: 'subject', label: 'Subject', max: 1 },
    { role: 'dek', label: 'Dek', max: 1 },
    { role: 'section', label: 'Section' },
    { role: 'ps', label: 'P.S.', max: 1 },
  ],
  timelineLanes: ['sections', 'threads', 'promises', 'reels'],
  previewLenses: ['preview.paginated', 'preview.skim'],
  shipPresets: ['export.email-html', 'export.plaintext'],
  repurposeTargets: [],
  methodTags: ['newsletter'],
}
