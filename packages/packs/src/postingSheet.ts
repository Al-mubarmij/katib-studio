/**
 * WHAT THE SHEET SOMEBODY POSTS FROM TAKES OF EACH KIND OF POST (ADR 0258 point 14), as data: which parts
 * are pasted, in the order the platform's own screen asks for them, which stages may go out, and how a
 * kind is said in a line. The sheet is built from this (`calendar/postingSheet.ts`) and names no kind.
 *
 * THE ARABIC is a first pass, as the posts' own (`posts.ts`, A12). «ريلز» is what Arabic pages about them
 * write (`research/arabic-video-script-structure.md`). A carousel has no settled name in the sources
 * read, so it is said by what it is, a post of so many slides. Spotlight keeps its own name, as the
 * platforms keep theirs. «نُشر» and «موقوف» are the drawing's
 * (`reference/social-media-in-the-campaign-2026-12-26/07-the-sheet-to-post-from.png`).
 */

/** The parts that are pasted. The parts of one rank stand in the page's own order. */
export const PASTED: readonly (readonly string[])[] = [['words', 'hook', 'point', 'cta', 'caption'], ['to-tap'], ['alt-text'], ['first-comment']]
/** What a picture is known by. */
export const PICTURE_ROLE = 'picture'

/** The stages a post may go out in; one that is out already says so. */
export const MAY_GO_OUT: readonly string[] = ['approved', 'queued']

/** The stages, in an Arabic file. */
export const STAGES_AR: Readonly<Record<string, string>> = { draft: 'مسودة', review: 'قيد المراجعة', approved: 'معتمد', queued: 'مجدول', published: 'نُشر', hold: 'موقوف' }

/** An account's bio that begins on a day, and the box its words are in. */
export const BIO_SAID = { en: { new: 'New bio', one: 'Bio' }, ar: { new: 'نبذة جديدة', one: 'النبذة' } }

/** One, two, a few, many. */
type Forms = readonly [string, string, string, string]
export interface KindSaid {
  en: string
  ar: string
  /** The parts there may be many of, how they are counted, and what each is called when it has a box. */
  of?: { roles: readonly string[]; en: readonly [string, string]; ar: Forms; one: { en: string; ar: string }; /** The number is the whole of it. */ alone?: true }
}

const STORIES: KindSaid = { en: 'stories', ar: 'قصص', of: { roles: ['seen'], en: ['story', 'stories'], ar: ['قصة واحدة', 'قصتان', 'قصص', 'قصة'], one: { en: 'Story', ar: 'القصة' }, alone: true } }
const POST: KindSaid = { en: 'post', ar: 'منشور' }

export const KINDS_SAID: Readonly<Record<string, KindSaid>> = {
  'format.instagram-post': POST,
  'format.instagram-carousel': { en: 'carousel', ar: 'منشور', of: { roles: ['slide'], en: ['slide', 'slides'], ar: ['شريحة واحدة', 'شريحتين', 'شرائح', 'شريحة'], one: { en: 'Slide', ar: 'الشريحة' } } },
  'format.instagram-reel': { en: 'reel', ar: 'ريلز' },
  'format.instagram-stories': STORIES,
  'format.x-post': POST,
  'format.x-thread': { en: 'thread', ar: 'سلسلة', of: { roles: ['hook', 'point', 'cta'], en: ['post', 'posts'], ar: ['منشور واحد', 'منشورين', 'منشورات', 'منشورًا'], one: { en: 'Post', ar: 'المنشور' } } },
  'format.tiktok-video': { en: 'video', ar: 'فيديو' },
  'format.snapchat-spotlight': { en: 'Spotlight', ar: 'Spotlight' },
  'format.snapchat-stories': STORIES,
}
