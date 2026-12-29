/**
 * THE KINDS OF POST A CAMPAIGN HOLDS (ADR 0258): what goes on Instagram, X, TikTok and Snapchat, each
 * a Format of its own, so a post opens as an ordinary page with its own parts. They arrive with the
 * Campaign's records (`lateTypes.ts`) and never at the start.
 *
 * A PLATFORM IS A ROW HERE. Another joins once its own published limits have been read
 * (`research/social-caption-published-limits.md`). What a platform publishes of a post's length is
 * its `counts`, each in the unit it counts in, and what it does not publish has none. X's thread
 * carries its limit on each of its parts, as a video's does.
 *
 * A carousel's slides are numbered rows of its page (`SLIDE.rows`). A film's shots are the rows of a
 * table, a part to a column: what is seen, the words on screen and the words said (`SHOT.rows.across`).
 * Stories are the same table, a story to a row, with what a viewer taps in its last column and no
 * seconds.
 *
 * THE ARABIC is a first pass (`open-questions/A-waiting-on-the-owner.md`, A12). «الكابشن» and
 * «شريحة» are what Arabic social writers sell their work by, «لقطة» is the shot the video's own shot list
 * has, «قصة» is what Instagram and Snapchat call a story in Arabic, and «النص البديل» is the term of the
 * accessibility trade; the others say plainly what the part is. No name was found for one post of a
 * thread (`research/arabic-section-role-words.md`), so it is «منشور», and its heading starts empty.
 */
import type { CheckId, Format, LengthCap, PublishItem, SectionSlot, StructurePart } from '@katib/core'
import { AD_FRAMES } from './adFrames'
import { LINK_FRAME, ON_A_PAGE } from './onAPage'
import { ADS_HELP, CALENDAR_HELP, SENT_HELP } from './campaignHelp'
import { CAMPAIGN_PUBLISH_RECIPE_VOCAB_AR } from './campaignRecipeArabic'
import { ON_EVERY_FORMAT, THREAD_FORMAT, X_POST_CAP } from './formats'
import { SENT } from './goesOut'
export { ON_A_PAGE, X_POST_CAP }
import type { PostFrame, PreviewFrame } from './previewFrames'
import type { ProjectDocumentsNode } from './projectTypes'

/** The page whose pillars are what posts are about, and the role a pillar has on it. Here, so that the
 *  Calendar's own code asks for the posts alone. */
export const MESSAGE_PAGE = { id: 'format.message', laneRole: 'pillar' }

/* ---- The parts ------------------------------------------------------------------------ */
// Each Arabic name is from `docs/studio/research/arabic-section-role-words.md` (ADR 0219).

type Part = SectionSlot & { ar: string }

const CAPTION: Part = { role: 'caption', label: 'Caption', ar: 'الكابشن', max: 1 }
/** Words that go into a picture: who lays them out may not read them. */
const IN_THE_PICTURE = { madeInto: { where: 'In the picture', by: 'Picture by' } }
/** The same of a film, by where in it they are. */
const inTheFilm = (where: string) => ({ madeInto: { where: `${where} in the film`, by: 'Filmed by' } })
const LAID_OUT = { meaning: { card: 'For the designer', label: 'Meaning' }, ...IN_THE_PICTURE }
/** A post's, and a picture ad's (`META_AD_FORMAT`). */
export const ON_PICTURE: Part = { role: 'on-picture', label: 'On the picture', ar: 'النص على الصورة', max: 1, ...LAID_OUT }
const PICTURE: Part = { role: 'picture', label: 'Picture', ar: 'الصورة', max: 1, ...IN_THE_PICTURE }
// For whoever cannot see the picture: a client is not asked about it, and it may be written after.
const ALT_TEXT: Part = { role: 'alt-text', label: 'Alt text', ar: 'النص البديل', max: 1, unasked: true }
const FIRST_COMMENT: Part = { role: 'first-comment', label: 'First comment', ar: 'التعليق الأول', max: 1 }
const SLIDE: Part = { role: 'slide', label: 'Slide', ar: 'الشريحة', rows: { many: 'Slides', manyIn: { ar: 'الشرائح' }, count: ['slide', 'slides'] }, ...LAID_OUT }
const SEEN = { role: 'seen', label: 'Seen', ar: 'المشهد', ...inTheFilm('Seen') }
const ON_SCREEN: Part = { role: 'on-screen', label: 'On screen', ar: 'النص الظاهر على الشاشة', ...inTheFilm('On screen') }
const SAID: Part = { role: 'said', label: 'Said', ar: 'ما يُقال', said: 'read', ...inTheFilm('Said') }
const TO_TAP: Part = { role: 'to-tap', label: 'To tap', ar: 'الملصق' }
const SHOT: Part = {
  ...SEEN,
  rows: { many: 'Shots', manyIn: { ar: 'اللقطات' }, count: ['shot', 'shots'], across: { roles: [ON_SCREEN.role, SAID.role], one: 'Shot', oneIn: { ar: 'اللقطة' }, times: { head: 'Time', headIn: { ar: 'الوقت' } } } },
}
const STORY: Part = {
  ...SEEN,
  rows: { many: 'Stories', manyIn: { ar: 'القصص' }, count: ['story', 'stories'], across: { roles: [ON_SCREEN.role, SAID.role, TO_TAP.role], one: 'Story', oneIn: { ar: 'القصة' } } },
}
const WORDS: Part = { role: 'words', label: 'Words', ar: 'النص', max: 1 }

/** What Insert adds to a post, in the order its menu lists them. */
export const POST_PART_ROLES = [SLIDE, SEEN, ON_SCREEN, SAID, TO_TAP, CAPTION, ON_PICTURE, PICTURE, ALT_TEXT, FIRST_COMMENT].map(({ role }) => role)

/** Once a client has said yes, a post is at these two while the words are the ones approved. */
const RESTS = { rests: { else: 'review', but: [ALT_TEXT.role] } }
/** How far along a post is, in the order it goes. Nothing in the studio waits on one. A change asked for
 *  leaves it In review: the client has it still, and it is approved by the same person next. */
export const POST_STAGES: NonNullable<Format['stages']> = [
  { id: 'draft', label: 'Draft', count: ['draft', 'drafts'] },
  { id: 'review', label: 'In review', count: ['in review', 'in review'], answer: 'change' },
  { id: 'approved', label: 'Approved', count: ['approved', 'approved'], answer: 'approved', ...RESTS },
  { id: 'queued', label: 'Queued', count: ['queued', 'queued'], ...RESTS },
  { id: 'published', label: 'Published', count: ['published', 'published'], out: true },
  { id: 'hold', label: 'On hold', count: ['on hold', 'on hold'], held: true },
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

/* ---- How each is drawn in its feed ------------------------------------------------------- */

const PICTURE_PLATE = { on: [ON_PICTURE.role, SLIDE.role], shows: [PICTURE.role] }
const FILM = { on: ON_SCREEN.role }

/** A phone's whole screen, as a film and a story are drawn already. */
const UPRIGHT = { shape: [9 / 16, 9 / 16], source: 'reference/patterns/a-short-film-in-three-columns.md' } as const
const COVER = { ...UPRIGHT, cover: true } as const
const A_STORY = { ...UPRIGHT, of: [SEEN.role] } as const
/** What a person who posts from the app gets. Instagram's own page for programs says 4:5, and its Help says
 *  3:4 since 2025. `research/social-caption-published-limits.md`, "The shape of a picture". */
const INSTAGRAM_PICTURE = { of: [SLIDE.role], shape: [3 / 4, 1.91], alt: ALT_TEXT.role, source: 'Instagram Help Center: a photo is kept between 1.91:1 and 3:4 (seen in search, 2026-12-28)' } as const
const X_PICTURE = { shape: [3 / 4, 2], under: true, alt: ALT_TEXT.role, source: 'X Help Center: one photo is shown whole between 2:1 and 3:4 (seen in search, 2026-12-28)' } as const

/** No platform says where it folds a caption: two lines is this studio's own number. */
const frame = (id: string, label: string, post: PostFrame): PreviewFrame => ({ id: `preview.${id}`, kind: 'post', label, post })
const INSTAGRAM_FEED = frame('instagram-feed', 'Instagram feed', { words: [CAPTION.role], account: true, plate: PICTURE_PLATE, slides: SLIDE.role, picture: INSTAGRAM_PICTURE, fold: 2 })
const INSTAGRAM_REEL = frame('instagram-reel', 'Instagram reel', { words: [CAPTION.role], film: FILM, picture: COVER, fold: 2 })
const X_POST = frame('x-post', 'X post', { words: [WORDS.role], account: true, plate: { ...PICTURE_PLATE, ifShown: true }, picture: X_PICTURE })
const X_THREAD_FRAME = frame('x-thread', 'X thread', { words: ['hook', 'point', 'cta'], account: true, picture: { ...X_PICTURE, of: ['hook', 'point', 'cta'] } })
const TIKTOK_FEED = frame('tiktok-feed', 'TikTok feed', { words: [CAPTION.role], film: FILM, picture: COVER, fold: 2 })
const SPOTLIGHT = frame('snapchat-spotlight', 'Snapchat Spotlight', { words: [CAPTION.role], film: FILM, picture: COVER, fold: 2 })

const INSTAGRAM_STORY = frame('instagram-story', 'Instagram story', { words: [], film: { ...FILM, tap: TO_TAP.role }, picture: A_STORY })
const SNAPCHAT_STORY = frame('snapchat-story', 'Snapchat story', { words: [], film: { ...FILM, tap: TO_TAP.role }, picture: A_STORY })

/** A message in the list of a phone, under who it is from. */
const PHONE_FRAME: PreviewFrame = { id: 'preview.phone-message', kind: 'phone', label: 'Phone' }

/** Every frame of the Campaign's: its ads' (ADR 0233) and its posts'. */
export const CAMPAIGN_FRAMES: readonly PreviewFrame[] = [...AD_FRAMES, LINK_FRAME, INSTAGRAM_FEED, INSTAGRAM_REEL, INSTAGRAM_STORY, X_POST, X_THREAD_FRAME, TIKTOK_FEED, SPOTLIGHT, SNAPCHAT_STORY, PHONE_FRAME]

/** One that is said aloud can be read from the glass. */
const drawnIn = ({ id, post }: PreviewFrame) => ({ previewLenses: [id, ...(post?.film ? ['preview.teleprompter'] : []), 'preview.outline'] })

/* ---- How long each part may be ------------------------------------------------------------ */

/** What a platform publishes of a post's length: each part's, by its role, how many a post may have of
 *  one, and how many hashtags and accounts its words may hold. `research/social-caption-published-limits.md` has every page. */
export interface PostCounts {
  parts: Readonly<Record<string, LengthCap>>
  many?: Readonly<Record<string, LengthCap>>
  hashtags?: LengthCap
  mentions?: LengthCap
}

const INSTAGRAM_LIMITS = 'Instagram Platform, IG User Media: “Maximum 2200 characters, 30 hashtags, and 20 @ tags.” (read 2026-12-26). It does not say how it counts a character.'
const INSTAGRAM_COUNTS: PostCounts = {
  parts: {
    [CAPTION.role]: { max: 2200, limitSource: INSTAGRAM_LIMITS },
    [ALT_TEXT.role]: { max: 1000, limitSource: 'Instagram Platform, IG User Media: “Alternative text, up to 1000 character, for an image.” (read 2026-12-26)' },
  },
  many: { [SLIDE.role]: { max: 20, limitSource: 'Instagram Platform, Content Publishing: “Carousels can have up to 20 total images, videos, or a mix of the two.” (read 2026-12-26)' } },
  hashtags: { max: 30, limitSource: INSTAGRAM_LIMITS },
  mentions: { max: 20, limitSource: INSTAGRAM_LIMITS },
}
const X_COUNTS: PostCounts = {
  parts: {
    [WORDS.role]: X_POST_CAP,
    [ALT_TEXT.role]: { max: 1000, limitSource: 'X API, Create media metadata: the alt text is given a “maxLength” of 1000 (read 2026-12-26).' },
  },
}
const TIKTOK_COUNTS: PostCounts = {
  parts: { [CAPTION.role]: { max: 2200, countedIn: 'utf16', limitSource: 'TikTok for Developers, Direct Post: “Maximum: 2,200 UTF-16 runes.” (read 2026-12-26)' } },
}
const SPOTLIGHT_COUNTS: PostCounts = {
  parts: { [CAPTION.role]: { max: 160, limitSource: 'Snap for Developers, Public Profile API: a Spotlight’s description “can be up to a 160 characters and can include hashtags” (read 2026-12-26).' } },
}

/** What a post of any kind has in common. */
const POST = {
  family: 'social',
  piece: 'posts',
  stages: POST_STAGES,
  word: 'post',
  timelineLanes: ['threads', 'takes'],
  previewLenses: ['preview.outline'],
  repurposeTargets: [],
  deliverableSetIds: ['publish.campaign'],
  partsInLanguage: true,
} as const satisfies Partial<Format>

/** Where words with nothing chosen go: a slide or a film's said words to a paragraph, else the one text. */
const plainWordsOf = (offers: readonly Part[]): Format['plainWords'] => {
  const each = [SLIDE, SAID].find((part) => offers.includes(part))
  return each ? { role: each.role, each: true } : { role: (offers.includes(WORDS) ? WORDS : CAPTION).role }
}

/** `drawn` is the feed it is seen in; `starts` are the parts a new one opens with; `offers` are
 *  every part it may have. */
const kind = (id: string, label: string, drawn: PreviewFrame, starts: readonly Part[], offers: readonly Part[] = starts): Format =>
  ({
    ...POST,
    plainWords: plainWordsOf(offers),
    ...drawnIn(drawn),
    id: `format.${id}`,
    label,
    lengthUnit: 'words',
    editorSurface: 'prose',
    // Where one part is said, the others say that they are not.
    structureTemplate: offers.map(({ ar, ...slot }) => ({ ...slot, labels: { ar }, ...(offers.includes(SAID) && !slot.said && { said: 'never' as const }) })),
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
const FILMED = [SHOT, ON_SCREEN, SAID, CAPTION]
const STORIES = [STORY, ON_SCREEN, SAID, TO_TAP]

/** X's thread as the studio has it for a video too, with a post's stages and Arabic names. */
const X_THREAD: Format = {
  ...THREAD_FORMAT,
  ...POST,
  ...drawnIn(X_THREAD_FRAME),
  id: 'format.x-thread',
  plainWords: { role: 'point', first: 'hook', each: true },
  label: 'X · Thread',
} as Format

/** The four platforms and their kinds, in the order the menus list them. `bio` is the length a platform
 *  gives the few lines on its account's page; none was found for Snapchat's. */
export const POST_PLATFORMS: readonly { id: string; label: string; counts: PostCounts; bio?: LengthCap; kinds: readonly { label: string; format: Format }[] }[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    counts: INSTAGRAM_COUNTS,
    bio: { max: 150, limitSource: 'Instagram Help Center: a bio is up to 150 characters (seen in search, 2026-12-28).' },
    kinds: [
      { label: 'Post', format: kind('instagram-post', 'Instagram · Post', INSTAGRAM_FEED, [CAPTION], PICTURED) },
      { label: 'Carousel', format: kind('instagram-carousel', 'Instagram · Carousel', INSTAGRAM_FEED, [SLIDE, SLIDE, CAPTION], [SLIDE, CAPTION, PICTURE, ALT_TEXT, FIRST_COMMENT]) },
      { label: 'Reel', format: kind('instagram-reel', 'Instagram · Reel', INSTAGRAM_REEL, FILMED, [...FILMED, FIRST_COMMENT]) },
      { label: 'Stories', format: kind('instagram-stories', 'Instagram · Stories', INSTAGRAM_STORY, STORIES) },
    ],
  },
  {
    id: 'x',
    label: 'X',
    counts: X_COUNTS,
    bio: { max: 160, limitSource: 'X Help Center: a bio is up to 160 characters (seen in search, 2026-12-26).' },
    kinds: [
      { label: 'Post', format: kind('x-post', 'X · Post', X_POST, [WORDS], [WORDS, ON_PICTURE, PICTURE, ALT_TEXT]) },
      { label: 'Thread', format: X_THREAD },
    ],
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    counts: TIKTOK_COUNTS,
    bio: { max: 80, limitSource: 'TikTok Support: a bio is up to 80 characters (seen in search, 2026-12-28).' },
    kinds: [{ label: 'Video', format: kind('tiktok-video', 'TikTok · Video', TIKTOK_FEED, FILMED) }],
  },
  {
    id: 'snapchat',
    label: 'Snapchat',
    counts: SPOTLIGHT_COUNTS,
    kinds: [
      { label: 'Spotlight', format: kind('snapchat-spotlight', 'Snapchat · Spotlight', SPOTLIGHT, FILMED) },
      { label: 'Stories', format: kind('snapchat-stories', 'Snapchat · Stories', SNAPCHAT_STORY, STORIES) },
    ],
  },
]

export const POST_FORMATS: readonly Format[] = POST_PLATFORMS.flatMap(({ kinds }) => kinds.map(({ format }) => format))

/** Every Format that stands in the Calendar: the kinds above, and a Thread made before they were. */
export const POST_FORMAT_IDS: readonly string[] = [...POST_FORMATS.map(({ id }) => id), THREAD_FORMAT.id]

/* ---- The pages beside the posts ----------------------------------------------------------- */

/** A page of the Campaign that is not a post: it is started from nothing and has no day or stage. */
const page = (id: string, label: string, parts: readonly SectionSlot[], more: Partial<Format> = {}): Format =>
  ({
    id,
    family: 'campaign',
    label,
    lengthUnit: 'words',
    editorSurface: 'prose',
    structureTemplate: parts,
    timelineLanes: ['threads', 'takes'],
    previewLenses: ['preview.outline'],
    shipPresets: ['export.docx', 'export.pdf'],
    repurposeTargets: [],
    deliverableSetIds: ['publish.campaign'],
    standaloneCreation: true,
    checkIds: CHECKS,
    methodTags: ['campaign'],
    ...more,
  }) as Format

/** The bio of each account, a part to a platform. Another wording of one is another part of its role,
 *  with the day it is used from (`Section.from`). A platform is called the same in both languages. */
const BIO = 'bio-'
export const PROFILE_PAGE = page('format.profile', 'Profile', POST_PLATFORMS.map(({ id, label, bio }) => ({ role: `${BIO}${id}`, label, ...(bio && { cap: bio }) })))

/** The platform a part is the bio of. */
export const bioOf = (role: string | undefined): { id: string; label: string } | undefined => POST_PLATFORMS.find(({ id }) => role === `${BIO}${id}`)

/** What people write, a part to each, and under it a wording to a paragraph. */
export const REPLIES_PAGE = page('format.replies', 'Replies', [], { word: 'page', starts: [{ title: '' }], partNotes: { blurb: 'It goes out with the replies.', hint: 'Who to call, and by when' } })

const CREATOR_PARTS: readonly Part[] = [
  { role: 'message', label: 'Message', ar: 'الرسالة' },
  { role: 'facts', label: 'Facts', ar: 'الحقائق' },
  { role: 'not-to-say', label: 'Not to say', ar: 'ما لا يُقال' },
  { role: 'disclosure', label: 'Disclosure', ar: 'التنويه' },
  { role: 'code', label: 'Code', ar: 'الكود' },
]
/** What a creator is sent: what to say and not to say, and after it the posts that go out on their account
 *  (`StudioDocument.creator`). It is called by their name. What is not to be said is written in it. */
export const CREATOR_PAGE = page('format.creator', 'Creator page', CREATOR_PARTS.map(({ ar, ...slot }) => ({ ...slot, labels: { ar } })), {
  word: 'page',
  partsInLanguage: true,
  structureIn: { ar: CREATOR_PARTS.map(({ role, ar }) => ({ role, title: ar })) },
  checkIds: CHECKS.filter((id) => id !== 'must-not-say'),
})
/** On that page: the words that must be seen, and the ones to copy. */
export const CREATOR_ROLES = { seen: 'disclosure', copied: 'code' }

/** One message to people's phones (ADR 0259 point 11), in as many wordings as it has: a shorter one, the
 *  one in English. Each is charged by its own letters (`core/phoneMessage.ts`). */
const WORDING: Part = { role: 'wording', label: 'Wording', ar: 'النص' }
export const PHONE_MESSAGE = page('format.phone-message', 'Phone message', [{ role: WORDING.role, label: WORDING.label, labels: { ar: WORDING.ar } }], {
  word: 'message',
  sentAs: 'sms',
  goesOut: SENT,
  piece: 'messages',
  partsInLanguage: true,
  structureIn: { ar: [{ role: WORDING.role, title: WORDING.ar }] },
  previewLenses: [PHONE_FRAME.id, 'preview.outline'],
})

export const CAMPAIGN_PAGES: readonly Format[] = [PROFILE_PAGE, REPLIES_PAGE, CREATOR_PAGE, PHONE_MESSAGE]

/** Their row of the tree, which opens the month. */
export const CALENDAR_NODE: ProjectDocumentsNode = { id: 'calendar', label: 'Calendar', formatIds: POST_FORMAT_IDS, empty: 'No posts yet.', view: { id: 'type.calendar', all: 'Calendar' }, shut: true }

/** The month as a file, in the folder of its own that Hand off keeps for the posts. */
export const CALENDAR_ITEM: PublishItem = {
  id: 'calendar',
  label: 'Calendar',
  note: 'Every post and new bio of the campaign on its day, as a spreadsheet: where it goes, its stage and its words.',
  folder: '',
  nature: 'out',
  scope: 'job',
  files: [{ artifactId: 'publish.campaign.calendar', filename: 'calendar.csv', made: true }],
}

/** For whoever answers what people write. */
export const REPLIES_ITEM: PublishItem = {
  id: 'replies',
  label: 'Replies',
  note: 'What people write, and the replies ready to send. Search it on a phone and copy.',
  folder: '',
  nature: 'out',
  scope: 'job',
  files: [
    { artifactId: 'publish.campaign.replies-html', filename: 'replies.html', note: 'The replies as a page to search.', made: true },
    { artifactId: 'publish.campaign.replies-csv', filename: 'replies.csv', note: 'The replies as a spreadsheet.', made: true },
  ],
}

/** For each creator, theirs alone, in the folder of their own page. */
export const CREATOR_ITEM: PublishItem = {
  id: 'creator',
  label: 'Creator page',
  note: 'The message, the facts, what not to say, the disclosure and the code, and the posts that go out on the creator’s account.',
  folder: 'creators',
  nature: 'out',
  files: [
    { artifactId: 'publish.campaign.creator-html', filename: 'creator.html', note: 'The page to read on a phone.', made: true },
    { artifactId: 'publish.campaign.creator-docx', filename: 'creator.docx', note: 'The page in Word.', made: true },
  ],
}

/** The parts whose words go into a picture, which are the ones the designer's sheet has. */
export const LAID_OUT_ROLES: readonly string[] = PICTURE_PLATE.on

/** What whoever makes the pictures works from: the words that go into them, and nothing else of the post. */
export const SLIDES_ITEM: PublishItem = {
  id: 'slides',
  label: 'Words on the pictures',
  note: 'What is written on each picture or slide, in order: the words, what they mean, the same in the other languages, and the notes.',
  folder: 'designer',
  nature: 'out',
  files: [
    { artifactId: 'publish.campaign.slides-html', filename: 'for-the-designer.html', note: 'The words as a page to print.', made: true },
    { artifactId: 'publish.campaign.slides-docx', filename: 'for-the-designer.docx', note: 'The words in Word.', made: true },
  ],
}

/** What whoever films works from: every film and story of the campaign, one to a page, the words to say
 *  large. */
export const FILMS_ITEM: PublishItem = {
  id: 'films',
  label: 'Films to shoot',
  note: 'Each film and story on a page of its own: when each shot starts, what is seen, the words on screen, and the words to say in large letters.',
  folder: '',
  nature: 'out',
  scope: 'job',
  files: [
    { artifactId: 'publish.campaign.films-html', filename: 'films.html', note: 'The films as a page to read from on a phone.', made: true },
    { artifactId: 'publish.campaign.films-docx', filename: 'films.docx', note: 'The films in Word.', made: true },
  ],
}

/** What whoever posts works from, with nothing to sign in to (`postingSheet.ts`). */
export const POSTING_ITEM: PublishItem = {
  id: 'posting',
  label: 'Posts to publish',
  note: 'The posts by day and hour, and the bios that change, for the person who posts from a phone: each text with its own Copy.',
  folder: '',
  nature: 'out',
  scope: 'job',
  files: [{ artifactId: 'publish.campaign.posts-html', filename: 'posts-to-publish.html', made: true }],
}

/** Where a post goes. A Thread made before the kinds were goes where X's do. */
export function placeOf(formatId: string): { platform: { id: string; label: string; counts: PostCounts }; kind: string; formatId: string } | null {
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
export const CAMPAIGN_WORDS = { help: [CALENDAR_HELP, SENT_HELP, ADS_HELP], recipeIn: { ar: CAMPAIGN_PUBLISH_RECIPE_VOCAB_AR } }
