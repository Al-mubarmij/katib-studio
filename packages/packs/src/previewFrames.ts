/**
 * PREVIEW FRAMES (DATA, ADR 0002; the two ad cards, ADR 0233).
 *
 * A frame is the chrome a destination draws the writer's own words inside: the lines of
 * a search result, the lines of a feed post. The studio holds the words and nothing
 * else, so the frame is where the writer meets them in the order, and at the width, the
 * reader will. It is a record here rather than a component there for the reason every
 * pack record exists: the lines belong to somebody else's product and they change, so
 * when Google moves one its record changes and no component does. The records are a type's
 * own and arrive with it (`TypeData.frames`): the ad cards' are `adFrames.ts`, and the posts'
 * stand with their kinds (`posts.ts`).
 *
 * IT FOLLOWS THE FOUR RULES `pages/editor/packaging/PackagingPreview.tsx` STATES
 * (ADR 0024), because a card is that frame with a different destination's chrome:
 *
 *  1. Truncation shows itself — the text is drawn into the real width and the browser
 *     clips it. Nothing here predicts a cut with a number.
 *  2. Nothing false is drawn. Where the destination prints something the studio does
 *     not hold, an obvious grey bar stands in its place and the note says what it
 *     stands for. No invented domain, advertiser, picture or count (ADR 0004).
 *  3. It says it is a mock. `note` is that sentence, and it names who really chooses
 *     what shows; `noteSource` says where the note's facts come from and when they
 *     were read.
 *  4. A frame is DATA and never becomes a file. Nothing here is exported, serialized
 *     or written into a hand-off.
 *
 * THE SEAM IS `previewLenses` (ADR 0169 gave that list its first reader, the
 * teleprompter read). A Format names its frame by id there, and `previewFrameFor`
 * resolves it. That is the whole of the availability rule: no Format is named in a
 * component, and a destination that has no record simply has no card.
 *
 * WHY THE AD LABEL IS A GREY BAR AND NOT THE WORD. Every one of these destinations
 * prints a word over an ad — "Sponsored" on the two the session read — and the word is
 * the destination's to change, on a page this studio cannot watch. A bar is never
 * false, so the label is a bar and the note names what it stands for. The same holds
 * for the advertiser's name, the domain, the page picture and the image.
 */
import { type Format } from '@katib/core'
import { arrivedTypes } from './lateTypes'

/** Which chrome a frame draws: a result on a search page, an ad in a feed, a post in one, an email in the
 *  inbox before it is opened, or a message on a phone. */
export type PreviewFrameKind = 'search-result-card' | 'feed-card' | 'post' | 'inbox' | 'phone'

/** One destination's frame — the lines it draws, and where those lines come from. */
export interface PreviewFrame {
  /** The id a Format names in `previewLenses`, e.g. 'preview.google-search-result'. */
  id: string
  kind: PreviewFrameKind
  /** What the frame is called under the card, in the writer's own reading. */
  label: string
  /** How many headlines the destination shows at once. A search card only. */
  headlinesShown?: number
  /** How many descriptions it shows at once. A search card only. */
  descriptionsShown?: number
  /** The characters it joins those headlines with, drawn as plain text between them. */
  headlineSeparator?: string
  /** Declared only where the destination publishes that a path's spaces are shown as `_`. */
  pathSpaces?: 'underscore'
  /** The parts an inbox shows before the email is opened, by their roles: the subject, and the words after
   *  it. An inbox's frame only. */
  inbox?: { subject: string; after: string }
  /** How a post is drawn. A post's frame only. */
  post?: PostFrame
  /** The sentence under the card: what it is drawn from, who chooses, and what the bars stand for.
   *  A post's frame has none: it is the writer's own post, and nobody chooses among its words. */
  note?: string
  /** Where the note's facts come from, dated, and what was not seen first-hand. */
  noteSource?: string
}

/** Which parts of a post a feed draws, by their roles, and where. */
export interface PostFrame {
  /** The words of the post itself: its caption, or each part of a thread, one post under another. */
  words: readonly string[]
  /** The account stands over it, as a bar: the studio holds no account. */
  account?: true
  /** The plate where the picture will be: the words on it, and at its foot what it shows. */
  plate?: { on: readonly string[]; shows: readonly string[]; /** Only with a picture written. */ ifShown?: true }
  /** The plate is one row at a time of the page's table: the words that stand on the screen then and
   *  nothing else, with the post's own words at its foot, or what is tapped there. */
  film?: { on: string; tap?: string }
  /** The plate is one of several, each a part of this role: the open one, its place among them, and a
   *  strip of them all. */
  slides?: string
  /** The picture that is put in (`core/pictures.ts`), in the place of the plate. */
  picture?: FramePicture
  /** The words are folded at so many lines. No platform publishes its own, so the number is ours. */
  fold?: number
}

/** Where a feed has the writer's own picture, and in which shape. */
export interface FramePicture {
  /** Each part of these roles has one of its own, on a page that has such parts; else the page has one. */
  of?: readonly string[]
  /** The narrowest and the widest it is shown, its width over its height. One outside them is cropped to
   *  the nearer from its middle, and a carousel's all have the first one's shape. */
  shape: readonly [number, number]
  /** It stands under the words, and not over them. */
  under?: true
  /** It is a film's, seen before it plays. */
  cover?: true
  /** The part that says it to somebody who cannot see it. */
  alt?: string
  /** Where the shape comes from. */
  source: string
}

/** An email is in every type of project, so its frame is here and not with a type's. */
const INBOX: PreviewFrame = { id: 'preview.inbox', kind: 'inbox', label: 'Inbox', inbox: { subject: 'subject', after: 'dek' } }

/**
 * The frame this Format declares, or null.
 *
 * The FIRST entry in `previewLenses` that has a record wins, which is that list's own
 * contract — "the first is the Format's native default" (`types.ts`). Every ad Format
 * names its card first and `'preview.outline'` after it, so the card is what Preview
 * draws and the list still says what else the Format can be read as.
 */
export function previewFrameFor(format: Format | null): PreviewFrame | null {
  if (!format) return null
  for (const id of format.previewLenses) {
    if (id === INBOX.id) return INBOX
    for (const { frames } of arrivedTypes()) {
      const frame = frames?.find((record) => record.id === id)
      if (frame) return frame
    }
  }
  return null
}
