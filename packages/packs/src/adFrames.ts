/** The frames of the three ads (ADR 0233), fetched with the Campaign's records. */
import type { PreviewFrame } from './previewFrames'

export const AD_FRAMES: readonly PreviewFrame[] = [
  {
    id: 'preview.google-search-result',
    kind: 'search-result-card',
    label: 'Google search result',
    headlinesShown: 3,
    descriptionsShown: 2,
    headlineSeparator: ' - ',
    // Source: Google Ads Help, “About responsive search ads”, read 2026-09-12: “responsive search ads can show
    // up to 3 headlines in the traditional headline position”; “Try writing the first 3 headlines as if they’ll
    // appear together in your ad”; “Not all combinations are shown, and some shortening may occur in some
    // formats.” The spaced hyphen between headlines is how Google’s ads have joined them; a live result page
    // was not reached on 2026-09-12.
  },
  {
    id: 'preview.microsoft-search-result',
    kind: 'search-result-card',
    label: 'Bing search result',
    headlinesShown: 3,
    descriptionsShown: 2,
    headlineSeparator: ' - ',
    pathSpaces: 'underscore',
    // Source: Microsoft Advertising, the responsive search ads guide in its documentation source, read
    // 2026-09-12: “up to 3 headlines ... and 2 descriptions ... depending on the screen size, your ad may show
    // without the third headline or second description.” The path rule is Microsoft’s data object: a space
    // “will be replaced with an underscore (_) when the ad is shown.” The spaced hyphen and the label on the
    // description line were seen on bing.com on 2026-09-12.
  },
  {
    id: 'preview.meta-feed',
    kind: 'feed-card',
    label: 'Facebook feed',
    // Source: Meta’s Business SDK (adcreativelinkdata.py, adassetfeedspec.py, read 2026-09-05) names the fields
    // and their plural forms and states no length and no fold. No Meta page was reachable on 2026-09-05 or
    // 2026-09-12; the line order is the trade’s common description.
  },
]
