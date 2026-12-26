/**
 * THE KINDS OF POST A CAMPAIGN HOLDS (ADR 0258): what goes on Instagram, X, TikTok and Snapchat, each
 * a Format of its own, so a post opens as an ordinary page with its own parts. They arrive with the
 * Campaign's records (`lateTypes.ts`) and never at the start.
 *
 * A PLATFORM IS A ROW HERE. Another joins once its own published limits have been read
 * (`research/social-caption-published-limits.md`). No kind carries a limit yet: each platform counts
 * in its own way, and a count that is not the platform's is not shown (C10-3). X's thread keeps the
 * one it already had.
 *
 * A carousel's slides and a film's rows are sections one after another until they have their own
 * shapes on the page (C10-4, C10-5): a film's row is what is seen, the words on screen and the words
 * said, three sections in that order.
 *
 * THE ARABIC is a first pass (`open-questions/A-waiting-on-the-owner.md`, A12). «الكابشن» and
 * «شريحة» are what Arabic social writers sell their work by, and «النص البديل» is the term of the
 * accessibility trade; the others say plainly what the part is. No name was found for one post of a
 * thread (`research/arabic-section-role-words.md`), so it is «منشور», and its heading starts empty.
 */
import type { CheckId, Format, PublishItem, SectionSlot, StructurePart } from '@katib/core'
import { CALENDAR_HELP } from './campaignHelp'
import { CAMPAIGN_PUBLISH_RECIPE_VOCAB_AR } from './campaignRecipeArabic'
import { ON_EVERY_FORMAT, THREAD_FORMAT } from './formats'
import type { ProjectDocumentsNode } from './projectTypes'

/** The page whose pillars are what posts are about, and the role a pillar has on it. Here, so that the
 *  Calendar's own code asks for the posts alone. */
export const MESSAGE_PAGE = { id: 'format.message', laneRole: 'pillar' }

/* ---- The parts ------------------------------------------------------------------------ */
// Each Arabic name is from `docs/studio/research/arabic-section-role-words.md` (ADR 0219).

type Part = SectionSlot & { ar: string }

const CAPTION: Part = { role: 'caption', label: 'Caption', ar: 'الكابشن', max: 1 }
const ON_PICTURE: Part = { role: 'on-picture', label: 'On the picture', ar: 'النص على الصورة', max: 1 }
const PICTURE: Part = { role: 'picture', label: 'Picture', ar: 'الصورة', max: 1 }
const ALT_TEXT: Part = { role: 'alt-text', label: 'Alt text', ar: 'النص البديل', max: 1 }
const FIRST_COMMENT: Part = { role: 'first-comment', label: 'First comment', ar: 'التعليق الأول', max: 1 }
const SLIDE: Part = { role: 'slide', label: 'Slide', ar: 'الشريحة' }
const SEEN: Part = { role: 'seen', label: 'Seen', ar: 'المشهد' }
const ON_SCREEN: Part = { role: 'on-screen', label: 'On screen', ar: 'النص الظاهر على الشاشة' }
const SAID: Part = { role: 'said', label: 'Said', ar: 'ما يُقال' }
const TO_TAP: Part = { role: 'to-tap', label: 'To tap', ar: 'الملصق' }
const WORDS: Part = { role: 'words', label: 'Words', ar: 'النص', max: 1 }

/** What Insert adds to a post, in the order its menu lists them. */
export const POST_PART_ROLES = [SLIDE, SEEN, ON_SCREEN, SAID, TO_TAP, CAPTION, ON_PICTURE, PICTURE, ALT_TEXT, FIRST_COMMENT].map(({ role }) => role)

/** How far along a post is, in the order it goes. Nothing in the studio waits on one. */
export const POST_STAGES: NonNullable<Format['stages']> = [
  { id: 'draft', label: 'Draft', count: ['draft', 'drafts'] },
  { id: 'review', label: 'In review', count: ['in review', 'in review'] },
  { id: 'approved', label: 'Approved', count: ['approved', 'approved'] },
  { id: 'queued', label: 'Queued', count: ['queued', 'queued'] },
  { id: 'published', label: 'Published', count: ['published', 'published'] },
  { id: 'hold', label: 'On hold', count: ['on hold', 'on hold'] },
]

/* ---- The kinds ------------------------------------------------------------------------- */

const CHECKS: readonly CheckId[] = [
  'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
  'constraint',
  'must-say',
  'must-not-say',
  'superlative',
  ...ON_EVERY_FORMAT,
]

/** What a post of any kind has in common. */
const POST = {
  family: 'social',
  stages: POST_STAGES,
  word: 'post',
  timelineLanes: ['threads', 'takes'],
  previewLenses: ['preview.outline'],
  repurposeTargets: [],
  deliverableSetIds: ['publish.campaign'],
  partsInLanguage: true,
} as const satisfies Partial<Format>

/** `starts` are the parts a new one opens with; `offers` are every part it may have. */
const kind = (id: string, label: string, starts: readonly Part[], offers: readonly Part[] = starts): Format =>
  ({
    ...POST,
    id: `format.${id}`,
    label,
    lengthUnit: 'words',
    editorSurface: 'prose',
    structureTemplate: offers.map(({ ar, ...slot }) => ({ ...slot, labels: { ar } })),
    starts: starts.map(({ role, label: title }) => ({ role, title })),
    structureIn: {
      ar: [
        ...starts.map(({ role, ar }): StructurePart => ({ role, title: ar })),
        ...offers.filter((part) => !starts.includes(part)).map(({ role, ar }): StructurePart => ({ role, title: ar, seed: false })),
      ],
    },
    shipPresets: ['export.docx', 'export.pdf', 'export.plaintext'],
    checkIds: CHECKS,
    methodTags: ['campaign', 'social'],
  }) as Format

const PICTURED = [CAPTION, ON_PICTURE, PICTURE, ALT_TEXT, FIRST_COMMENT]
const FILM = [SEEN, ON_SCREEN, SAID, CAPTION]
const STORIES = [SEEN, ON_SCREEN, SAID, TO_TAP]

/** X's thread as the studio has it for a video too, with a post's stages and Arabic names. */
const X_THREAD: Format = {
  ...THREAD_FORMAT,
  ...POST,
  id: 'format.x-thread',
  label: 'X · Thread',
  structureIn: {
    ar: [
      { role: 'hook', title: 'الخطاف' },
      { role: 'point', title: '', word: 'منشور' },
      { role: 'cta', title: 'الخاتمة' },
    ],
  },
} as Format

/** The four platforms and their kinds, in the order the menus list them. */
export const POST_PLATFORMS: readonly { id: string; label: string; kinds: readonly { label: string; format: Format }[] }[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    kinds: [
      { label: 'Post', format: kind('instagram-post', 'Instagram · Post', [CAPTION], PICTURED) },
      { label: 'Carousel', format: kind('instagram-carousel', 'Instagram · Carousel', [SLIDE, SLIDE, CAPTION], [SLIDE, CAPTION, PICTURE, ALT_TEXT, FIRST_COMMENT]) },
      { label: 'Reel', format: kind('instagram-reel', 'Instagram · Reel', FILM, [...FILM, FIRST_COMMENT]) },
      { label: 'Stories', format: kind('instagram-stories', 'Instagram · Stories', [SEEN, ON_SCREEN], STORIES) },
    ],
  },
  {
    id: 'x',
    label: 'X',
    kinds: [
      { label: 'Post', format: kind('x-post', 'X · Post', [WORDS], [WORDS, ON_PICTURE, PICTURE, ALT_TEXT]) },
      { label: 'Thread', format: X_THREAD },
    ],
  },
  { id: 'tiktok', label: 'TikTok', kinds: [{ label: 'Video', format: kind('tiktok-video', 'TikTok · Video', FILM) }] },
  {
    id: 'snapchat',
    label: 'Snapchat',
    kinds: [
      { label: 'Spotlight', format: kind('snapchat-spotlight', 'Snapchat · Spotlight', FILM) },
      { label: 'Stories', format: kind('snapchat-stories', 'Snapchat · Stories', [SEEN, ON_SCREEN], STORIES) },
    ],
  },
]

export const POST_FORMATS: readonly Format[] = POST_PLATFORMS.flatMap(({ kinds }) => kinds.map(({ format }) => format))

/** Every Format that stands in the Calendar: the kinds above, and a Thread made before they were. */
export const POST_FORMAT_IDS: readonly string[] = [...POST_FORMATS.map(({ id }) => id), THREAD_FORMAT.id]

/** Their row of the tree, which opens the month. */
export const CALENDAR_NODE: ProjectDocumentsNode = { id: 'calendar', label: 'Calendar', formatIds: POST_FORMAT_IDS, empty: 'No posts yet.', view: { id: 'type.calendar', all: 'Calendar' }, shut: true }

/** The month as a file, in the folder of its own that Hand off keeps for the posts. */
export const CALENDAR_ITEM: PublishItem = {
  id: 'calendar',
  label: 'Calendar',
  note: 'Every post of the campaign on its day, as a spreadsheet: where it goes, its stage and its words.',
  folder: '03-social',
  nature: 'out',
  scope: 'job',
  files: [{ artifactId: 'publish.campaign.calendar', filename: 'calendar.csv', made: true }],
}

/** Where a post goes. A Thread made before the kinds were goes where X's do. */
export function placeOf(formatId: string): { platform: { id: string; label: string }; kind: string; formatId: string } | null {
  const id = formatId === THREAD_FORMAT.id ? X_THREAD.id : formatId
  for (const platform of POST_PLATFORMS) {
    const found = platform.kinds.find(({ format }) => format.id === id)
    if (found) return { platform, kind: found.label, formatId: id }
  }
  return null
}

/** The kinds that are filmed: their maker is who films, and any other's is who makes the picture. */
export const isFilmed = (formatId: string): boolean => POST_FORMATS.find(({ id }) => id === formatId)?.structureTemplate.some(({ role }) => role === SEEN.role) === true

/** The Campaign's page of Help and its folder's Arabic, fetched with the posts in one file, since
 *  its records are at their limit (ADR 0129). */
export const CAMPAIGN_WORDS = { help: [CALENDAR_HELP], recipeIn: { ar: CAMPAIGN_PUBLISH_RECIPE_VOCAB_AR } }
