/**
 * WHAT A PAGE OF A SITE HAS THAT ITS READERS DO NOT READ ON IT (DATA, ADR 0211 as ADR 0259 point 11 changed it,
 * job 37): its title and description in a search, those of a link to it that somebody shares, and what each
 * picture says to whoever cannot see it. Every page of a site has them, so the Landing page, the Web page and
 * the Sales page say them once, here, after their own parts. None is seeded: they are written last, or by
 * somebody else.
 *
 * NONE HAS A ROOM. Google publishes none: "there's no limit" on a title or a description, and both are cut "to
 * fit the device width" (Google Search Central, Title links and Snippets, read 2026-12-30). The Open Graph
 * protocol asks for "one to two" sentences and states no length (ogp.me, read 2026-12-30). So a search result
 * and a shared link are drawn, and the browser cuts them (`research/landing-page-copy-conventions.md`).
 *
 * A search may show a title it made itself, and that is in Help: what is drawn is what the writer wrote for it.
 */
import type { SectionSlot } from '@katib/core'
import type { PreviewFrame } from './previewFrames'

const SEARCH = { title: 'seo-title', description: 'meta-description' }
const SHARED = { title: 'social-title', description: 'social-description' }

export const ON_A_PAGE: readonly SectionSlot[] = [
  { role: SEARCH.title, label: 'SEO title', max: 1, seed: false, hint: 'The page’s title in a search.' },
  { role: SEARCH.description, label: 'Meta description', max: 1, seed: false, hint: 'What a search shows under the title.' },
  { role: SHARED.title, label: 'Social title', max: 1, seed: false, hint: 'The title on a link to the page. The SEO title stands there where this is not written.' },
  { role: SHARED.description, label: 'Social description', max: 1, seed: false, hint: 'Under the title on a link to the page. The Meta description stands there where this is not written.' },
  { role: 'alt-text', label: 'Alt text', seed: false, unasked: true, hint: 'What one picture shows, for somebody who cannot see it. Name the part after the picture.' },
]

/** The same in Arabic (`campaignInArabic.ts`). */
export const ON_A_PAGE_IN_ARABIC = [
  [SEARCH.title, 'العنوان في البحث'],
  [SEARCH.description, 'الوصف التعريفي'],
  [SHARED.title, 'عنوان المشاركة'],
  [SHARED.description, 'وصف المشاركة'],
  ['alt-text', 'النص البديل'],
] as const

export const LINK_FRAME: PreviewFrame = { id: 'preview.link', kind: 'link', label: 'Search and sharing', link: { search: SEARCH, shared: SHARED } }
