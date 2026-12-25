import { documentIsPredominantlyArabic, type StudioDocument } from '@katib/core'

/** The side an episode's writing starts from, as its page has it (`canvas/ProseCanvas.tsx`). */
export const sideOf = (episode: StudioDocument, language: string | null | undefined): 'ltr' | 'rtl' =>
  (language ? language === 'ar' : documentIsPredominantlyArabic(episode)) ? 'rtl' : 'ltr'
