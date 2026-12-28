/**
 * THE PAGE EACH HAND-OFF CAN SEND AS A LINK (ADR 0235 L-2, `road-0b`), by publish recipe id.
 *
 * Hand off offers "Send a page…" when its recipe is named here: the item whose one HTML page
 * goes to the studio's server alone, for somebody to read and comment on. Data per project
 * type (ADR 0002), declared beside the recipes: the video names its editor's page, the item a
 * review link carries in the trade (Frame.io's Shares, Dropbox's transfers). A type that is not
 * named shows nothing of it in its Hand off. The named item must hold exactly one HTML file.
 *
 * Its own module, reached by its own path (`@katib/packs/pagesToSend`), rather than a field on
 * `PublishRecipe`: the recipes load with the studio, and only Hand off reads this, so it rides
 * in Hand off's own chunk and the studio's start carries none of it.
 */
// The recipe's id is written out, not read from `LONG_VIDEO_PUBLISH_RECIPE`: reading it would
// make the start-up chunk export the whole recipe to Hand off's. A test holds the two equal.
export const PAGES_TO_SEND: Readonly<Record<string, string>> = {
  'publish.long-video': 'editor-handoff',
  // The sheet its guest is sent (ADR 0238).
  'publish.podcast': 'guests-sheet',
  // The sheet somebody posts from (ADR 0258 point 14).
  'publish.campaign': 'posting',
}
