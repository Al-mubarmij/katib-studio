/**
 * The show's interview with a break, a sponsor's read and two sound cues in it (P-3a, ADR 0238),
 * in English and in Arabic, for `podcastBreak.spec.ts` and `phone-podcast-break.spec.ts`. Not a
 * `.spec` file.
 */
import type { StudioDocument } from '@katib/core'
import type { ShowLanguage } from './podcastSeed'

export const READ = {
  en: {
    title: 'Rihla Olive Oil',
    // Every line but the last is in the read.
    body: 'This episode is sponsored by Rihla Olive Oil.\n\nGo to rihla.example and use the code BREAD.',
    must: ['sponsored by Rihla Olive Oil', 'rihla.example', 'the code bread', 'ships across Jordan'],
    missing: 'It ships across Jordan.',
    cue: 'Theme, ten seconds, then under',
    tease: 'After this, the letter she never sent.',
  },
  ar: {
    title: 'زيت رحلة',
    body: 'هذه الحلقة برعاية زيت رحلة.\n\nزوروا rihla.example واستخدموا الرمز خبز.',
    // The first with its marks, as the sponsor sent it; the read has none.
    must: ['بِرِعَايَةِ زَيْتِ رِحْلَةَ', 'rihla.example', 'الرمز خبز', 'توصيل مجاني داخل الأردن'],
    missing: 'ولكم توصيلٌ مجّانيٌّ داخلَ الأردن.',
    cue: 'موسيقى البرنامج عشر ثوانٍ ثم تخفت',
    tease: 'بعد الفاصل، الرسالة التي لم ترسلها.',
  },
} as const

export const withARead = (language: ShowLanguage) => (documents: StudioDocument[]): StudioDocument[] =>
  documents.map((document) => {
    if (document.id !== 'interview') return document
    const [intro, first, night, rest, outro] = document.sections as [Section, Section, Section, Section, Section]
    const w = READ[language]
    return {
      ...document,
      sections: [
        { ...intro, soundCue: w.cue },
        first,
        { ...rest, body: w.tease, plannedSeconds: 90 },
        { id: 'the-read', title: w.title, body: w.body, role: 'sponsor', plannedSeconds: 60, mustSay: w.must.join('\n') },
        night,
        outro,
      ],
    }
  })

type Section = StudioDocument['sections'][number]
