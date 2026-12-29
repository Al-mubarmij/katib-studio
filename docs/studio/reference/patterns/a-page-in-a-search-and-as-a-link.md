# A page in a search and as a link

_A pattern record (ADR 0237), written from `TEMPLATE.md` for what the tutorial campaign could not hold (roadmap row C9, unit C9-14, ADR 0259 point 11). Provenance: Opus 5.6 · subagent · 2026-12-30. The pages read are in [`../../research/landing-page-copy-conventions.md`](../../research/landing-page-copy-conventions.md), its addendum of that day. An email before anybody opens it is [an-email-in-the-inbox.md](an-email-in-the-inbox.md)._

- **Pattern:** the writer of a page writes its title and description for a search and for a shared link, beside a drawing of each.
- **Sources:**
  - Yoast SEO, its editor's fields and social previews, https://yoast.com/features/social-previews/ (read 2026-12-30): SEO title, Meta description, Social title, Social description; the preview of a link stands beside them, and an empty social field has the search's words.
  - Shopify Help, search engine listing, https://help.shopify.com/en/manual/promoting-marketing/seo/adding-keywords (read 2026-12-30): "Search engine listing preview" on the page's own screen, a title over a description.
  - Google Search Central, title links and snippets (read 2026-12-30): no limit on either; the result is cut to fit the device's width; a search may show a title of its own making.
  - The Open Graph protocol, https://ogp.me/ (read 2026-12-30): a link's title, description, picture, and what the picture shows, "not a caption".
  - **Where they differ:** Yoast and Shopify have a form under the page, with a bar or a count. Here the words are parts of the page, as everything else that goes out is, and nothing is counted, since no search publishes a number.
- **Date:** 2026-12-30

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Search engine listing preview | The page as a search shows it. |
| 2 | text | [the SEO title] | The first line of a result. |
| 3 | text | [the Meta description] | What stands under it. |
| 4 | text | [the Social title, or the SEO title] | The title on a link's card. |
| 5 | text | [the Social description, or the Meta description] | What stands under it. |
| 6 | field | Alt text | What one picture shows. |

## Steps

1. The writer opens a landing page and turns Preview on. The pane beside the page says that nothing is written yet.
2. Insert, Part of the page, SEO title. The part stands after the page's own words with the caret in it, and the result fills as they type.
3. They add the Meta description. The card of a shared link has both already. A Social title of its own takes the place of the first.
4. A press on a result goes to its words in the page.
5. Alt text goes after the part the writer is in, one to a picture.

## Sizes, states and gestures

- A result on a phone is as wide as the pane, its title on two lines at most and three lines under it. One on a computer is cut at 600 px, the trade's own measure.
- A result runs the way its words do.
- The site's name and the picture are grey, and so is a part that is not written.
- On a phone, and on a tablet held upright, it is Preview in the page's place.
- A page that has a part already has its row in Insert greyed, with the reason.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Search and sharing | The pane's name: it holds both. | ADR 0259 point 11 |
| 1 | Search result, phone | Each drawing is named by what it is and where it is met. | ADR 0259 point 11 |
| 1 | Search result, computer | Each drawing is named by what it is and where it is met. | ADR 0259 point 11 |
| 1 | Shared link | Each drawing is named by what it is and where it is met. | ADR 0259 point 11 |
| 1 | Nothing written yet | As an inbox says it. | `an-email-in-the-inbox.md` |
| 2 | SEO title · Meta description · Social title · Social description | Yoast's names, on the part itself. | ADR 0211 §3 |
| 6 | Alt text | The name everybody gives it. | ADR 0211 §3 |
| — | Part of the page | The group in Insert, as a post has Part of the post. | ADR 0259 point 11 |
| — | This page has one already. | Why a row is grey, as a post says it. | ADR 0013 |
