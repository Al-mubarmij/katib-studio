# What a search ad and a feed ad look like where the reader meets them

**Provenance:** Fable 5.1 · main session · 2026-09-12

**Index summary (moved from `INDEX.md` 2026-09-17, ADR 0154's one-line-per-entry rule; text unchanged):** grounds C1 (ADR 0233): a Bing ad seen live (headlines joined by a spaced hyphen, the label on the description line), Google's own page read live (three headlines at most, write the first three as one line, not every combination shown), Microsoft's guide, and what was not reached. Checked 2026-09-12

Grounds C1's two frames (ADR 0233). The corpus already held every published number
([ad-copy-published-limits.md](ad-copy-published-limits.md)) and the form of a live
preview beside the fields ([packaging-metadata-editor-preview.md](packaging-metadata-editor-preview.md));
what it lacked was the order of the lines in the ad itself, which a frame has to draw. This
entry records what was seen first-hand, what was read first-hand, and what was not reached,
each marked.

## A Bing search ad, seen live

`bing.com`, the query "car insurance quotes", 2026-09-12, through the Browser pane. The first
result was an ad. Its lines, top to bottom:

1. A favicon, the advertiser's name ("Policybazaar"), and under it the URL
   ("https://www.policybazaar.ae") with a kebab menu after it.
2. The headline, large and blue, two headlines joined by a spaced hyphen: "Car Insurance
   Quote in Minutes - Policybazaar Car Insurance".
3. The word "Sponsored", small and grey, at the start of the description line, then the
   description text, which ran to two lines beside an image.
4. Below that, extensions the studio does not write: "Popular Links", prices, sitelinks.

**Verdict: confirmed, first-hand.** The headline separator on Bing is ` - `. The label sits
on the description line, not above the ad.

## Google's own page on the responsive search ad, read live

`support.google.com/google-ads/answer/7684791`, "About responsive search ads", read
2026-09-12 through the Browser pane (reachable there; unreachable from an agent session,
as [ad-copy-published-limits.md](ad-copy-published-limits.md) records). Quoted:

- "responsive search ads can show up to 3 headlines in the traditional headline position
  (for example, text that is positioned at the top of the ad, above the body text)".
- "Try writing the first 3 headlines as if they'll appear together in your ad."
- "Note: The preview shows potential ads built using your assets. Not all combinations are
  shown, and some shortening may occur in some formats."
- "Headlines or descriptions pinned to Headline position 1, Headline position 2, or
  Description position 1 will always show. Content pinned to Headline position 3 and
  Description position 2 are not guaranteed to show in every ad."
- "Part of your ad text may automatically appear in bold when it matches or closely matches
  a user's search query."
- The caps, re-verified on the same page: "The headline fields for responsive search ads
  support up to 30 characters. The description fields support up to 90 characters each,
  and the path fields support up to 15 each. Every character in a double width language
  like Korean, Japanese, or Chinese counts as 2 characters." And "a minimum of 3
  headlines, but you can enter up to 15"; "a minimum of 2 descriptions, but you can enter
  up to 4".

**Verdict: confirmed, first-party.** Three headlines and two descriptions is what a Google
search ad shows at most, and Google's own advice is to write the first three as one line.

**Not reached:** a live Google result page. `google.com/search` answered the Browser pane
with a bot check, which this studio does not bypass. So the label word Google prints over
an ad and the separator it joins headlines with were not seen today. The session's reading
is `Sponsored` and a spaced hyphen; the frame record carries that reading marked as such.

## Microsoft's guide, read from its source

`MicrosoftDocs/Advertising`, `advertising/bingads-13/guides/responsive-search-ads.md`,
fetched 2026-09-12. Quoted: "The responsive ads shown to users appear identical to expanded
text ads i.e., up to 3 headlines ... and 2 descriptions ... However, depending on the screen
size, your ad may show without the third headline or second description." The path rule is
in the data object already quoted in the limits entry: a space in a path "will be replaced
with an underscore (_) when the ad is shown".

**Verdict: confirmed, first-party.**

## A Meta feed ad

No Meta page was reachable (the same two failures the limits entry records). The fields are
first-party from Meta's SDK: `message` (primary text), `name` (headline), `description`,
`call_to_action`, and their plural forms. The line order a feed card shows them in, from the
trade's common description and the session's own reading of the placement: the page's
picture and name with the label under it; the primary text, folded behind "See more" past
some length; the image; then a bar with the domain, the headline in the heavy weight, the
description quieter, and the button with the call to action's words.

**Verdict: mixed.** The fields are confirmed; the line order and the fold are not
first-hand. Meta publishes no fold position anywhere reached, so a frame that draws one
draws its own and says so.

## What a frame may draw, from this

The writer's own words in the destination's order and width, the destination's separator
between headlines where it was seen, and a grey bar wherever the destination prints
something the studio does not hold: the favicon, the advertiser's name, the domain, the ad
label, the page picture, the image. Nothing here supports drawing a rotation of
combinations, a count of what will show, or a fold at a stated number.
