import { documentIsPredominantlyArabic, type StudioDocument } from '@katib/core'

/** What a page that becomes another kind is made with: ids of its own, and the language its parts are named in. */
export const stampFor = (doc: StudioDocument) => ({ mintId: () => crypto.randomUUID(), language: documentIsPredominantlyArabic(doc) ? ('ar' as const) : null })
