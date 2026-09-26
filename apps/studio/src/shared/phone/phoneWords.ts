/**
 * The few words the phone's shared parts write themselves (the phone design's §3.2, §3.3, §3.7
 * and Part 11), each the desk's word or a word Part 11 lists with its source. Every other word
 * on a part is its caller's. Kept here so a part that needs one does not pull another part's
 * module into its chunk.
 */

/** A form not yet sent, and a search in progress, end with it (HIG Sheets; HIG Search fields). */
export const CANCEL_LABEL = 'Cancel'

/** A menu sheet's close glyph (Part 11, "Close menu"; ADR 0247 point 3). */
export const CLOSE_MENU_LABEL = 'Close menu'

/** A window's close glyph: the desk's word for closing a window (`StudioWindow.tsx`). */
export const CLOSE_LABEL = 'Close'

/** The back row at the head of a group opened in place, and a pushed page's Back:
 *  "Back to [title]" (§1.5; `the-overflow-menu.md` row 3). */
export const backTo = (title: string) => `Back to ${title}`
