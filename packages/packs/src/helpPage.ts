/**
 * A PAGE OF HELP, AS DATA (ADR 0068). The studio holds the pages about itself
 * (`pages/help/helpContent.ts`); a type whose records arrive late may bring one with them
 * (`TypeData.help`), so Help lists it once such a project is in the studio. Types alone.
 */
/**
 * ONE PAGE, TWO READINGS (the phone design's Part 8): where a page names the desk's way (a menu
 * path, a key, "this computer"), a phone reads the phone's way instead. `phone` holds that
 * reading, in the desk's voice; the window shows it under 600px, as the desk's own help already
 * varies its keys by platform. Search finds either.
 */
export type HelpBlock =
  | { kind: 'para'; text: string; phone?: string }
  | { kind: 'list'; items: readonly string[]; steps?: true }
  /**
   * A term and what it means — the shape most of this studio's vocabulary needs.
   * `swatch` is optional and additive (ADR 0079, MAP-008): the marks legend's rows
   * name a `--w-chart-*` custom property so the term reads beside the exact colour
   * `View ▸ Marks`' own decorations already use — a Grammarly/Google-Docs-style
   * published colour key, not a second palette invented for Help.
   */
  | {
      kind: 'facts'
      items: readonly { term: string; note: string; swatch?: string; phone?: { term?: string; note?: string } }[]
    }
  /** Somebody else's published words, with the attribution beside them. */
  | { kind: 'source'; text: string }

export interface HelpPage {
  /** Stable id — also what a view's "How this works" link points at. Never renamed. */
  id: string
  title: string
  /** One line, shown under the title in the list. */
  summary: string
  /** Which group the page sits in, in the list on the left. */
  section: string
  blocks: readonly HelpBlock[]
  /** Words a writer might search that are not in the page's own text. */
  keywords?: readonly string[]
}
