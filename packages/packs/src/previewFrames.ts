/**
 * PREVIEW FRAMES (DATA, ADR 0002; the two ad cards, ADR 0233).
 *
 * A frame is the chrome a destination draws the writer's own words inside: the lines of
 * a search result, the lines of a feed post. The studio holds the words and nothing
 * else, so the frame is where the writer meets them in the order, and at the width, the
 * reader will. It is a record here rather than a component there for the reason every
 * pack record exists: the lines belong to somebody else's product and they change, so
 * when Google moves one this file changes and no component does.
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

/** Which chrome a frame draws: a result on a search page, or a post in a feed. */
export type PreviewFrameKind = 'search-result-card' | 'feed-card'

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
  /** The sentence under the card: what it is drawn from, who chooses, and what the bars stand for. */
  note: string
  /** Where the note's facts come from, dated, and what was not seen first-hand. */
  noteSource: string
}

export const PREVIEW_FRAMES: readonly PreviewFrame[] = [
  {
    id: 'preview.google-search-result',
    kind: 'search-result-card',
    label: 'Google search result',
    headlinesShown: 3,
    descriptionsShown: 2,
    headlineSeparator: ' - ',
    note: 'Drawn from your first three headlines and first two descriptions, the way Google says to write them. Google chooses which show and in what order, may shorten them, and shows fewer on a small screen. The grey bars stand for Google’s own label, your site’s name and your domain.',
    noteSource:
      'Google Ads Help, “About responsive search ads”, read 2026-09-12: “responsive search ads can show up to 3 headlines in the traditional headline position”; “Try writing the first 3 headlines as if they’ll appear together in your ad”; “Not all combinations are shown, and some shortening may occur in some formats.” The spaced hyphen between headlines is how Google’s ads have joined them; a live result page was not reached on 2026-09-12 (research/ad-card-anatomy.md).',
  },
  {
    id: 'preview.microsoft-search-result',
    kind: 'search-result-card',
    label: 'Bing search result',
    headlinesShown: 3,
    descriptionsShown: 2,
    headlineSeparator: ' - ',
    pathSpaces: 'underscore',
    note: 'Drawn from your first three headlines and first two descriptions. Microsoft chooses which show, and drops the third headline or the second description on a small screen. A space in a path is shown as an underscore, as Microsoft states. The grey bars stand for the ad label, your site’s name and your domain.',
    noteSource:
      'Microsoft Advertising, the responsive search ads guide in its documentation source, read 2026-09-12: “up to 3 headlines ... and 2 descriptions ... depending on the screen size, your ad may show without the third headline or second description.” The path rule is Microsoft’s data object: a space “will be replaced with an underscore (_) when the ad is shown.” The spaced hyphen and the label on the description line were seen on bing.com on 2026-09-12 (research/ad-card-anatomy.md).',
  },
  {
    id: 'preview.meta-feed',
    kind: 'feed-card',
    label: 'Facebook feed',
    note: 'Drawn from your first primary text, headline, description and call to action, at a phone’s width. Meta takes several of each and chooses. It folds long primary text behind See more and does not publish where; this frame folds at three lines so you can see the cut, and that number is this frame’s, not Meta’s. The grey bars and plates stand for the page’s name and picture, the image and your domain.',
    noteSource:
      'Meta’s Business SDK (adcreativelinkdata.py, adassetfeedspec.py, read 2026-09-05) names the fields and their plural forms and states no length and no fold. No Meta page was reachable on 2026-09-05 or 2026-09-12; the line order is the trade’s common description (research/ad-card-anatomy.md).',
  },
]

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
    const frame = PREVIEW_FRAMES.find((record) => record.id === id)
    if (frame) return frame
  }
  return null
}
