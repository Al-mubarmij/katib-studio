# Ad-Variant Matrix — platform contracts and editing precedents

**Provenance:** GPT-6 Astra · subagent · 2026-09-05

**Addendum, 2026-09-05 (a later pass, a different model).** The findings below were re-checked for ADR 0206 and the result is in [What an ad platform actually publishes about the length of a line](ad-copy-published-limits.md): Microsoft's numbers are now quoted from Microsoft's own documentation source and are the strongest citation the studio has; Google's could not be re-verified, because its Help page is unreachable from these sessions and its own API definitions do not restate them; Meta's field names are confirmed from Meta's SDK and no limit was found to cite. Nothing here is withdrawn.

The owner selected several platforms. This implementation grounding recommends Google responsive search ads, Microsoft responsive search ads, and Meta ads. This is a bounded implementation-grounding pass. Existing corpus checked first: `INDEX.md`, `copywriting-deliverables-and-tools.md`, and the copywriting-studio reference parts 1–4. Findings below distinguish primary evidence from unresolved details. No browser was used.

## Findings as checked

### Google responsive search ads

[Google Ads Help](https://support.google.com/google-ads/answer/7684791?hl=en), directly fetched 2026-09-05: 3–15 headlines, each at most 30 characters; 2–4 descriptions, each at most 90; two display paths, each at most 15. Final URL and path fields precede headline/description entry; preview appears at the right. Assets may be pinned to headline positions 1/2/3 or description positions 1/2. Google may omit the last headline/description and shorten copy; the preview does not show every combination. Its current enhanced-flexibility section also allows headlines in description positions and unused assets in links. Thus a studio frame is illustrative, not a rendering guarantee.

Google explicitly doubles characters in Korean, Japanese and Chinese. It does not define Arabic combining-mark accounting in this page. A local grapheme count must not be represented as confirmed platform validation for every script.

### Microsoft responsive search ads — correction to older corpus

[Microsoft Learn, Responsive Search Ads](https://learn.microsoft.com/en-us/advertising/guides/responsive-search-ads?view=bingads-13), first-party search extract checked 2026-09-05: 3–15 unique headlines and 2–4 descriptions. Up to three headlines and two descriptions appear, with the last of either possibly omitted by screen size. This corrects `copywriting-deliverables-and-tools.md` §2.1, which blended responsive display and search fields: a 90-character long headline and five descriptions must not be shipped as Microsoft RSA fields.

### Bulk/table precedent

[Google Ads Editor CSV columns](https://support.google.com/google-ads/editor/answer/57747?hl=en), first-party search extract checked 2026-09-05, documents ad records as rows and named fields as columns. English headers are necessary for automatic recognition. Blank cells mean leave unchanged; `[]` means erase. A generic writing CSV must not claim native import compatibility merely because it contains similarly named columns. Its example original/new headline table also demonstrates that identity matters when editing existing ads.

[Microsoft Responsive Search Ad Bulk record](https://learn.microsoft.com/en-us/advertising/bulk-service/responsive-search-ad?view=bingads-13), first-party search extract checked 2026-09-05, explicitly supports upload/download of responsive search ads as records. These are real bulk-editing precedents, not evidence that either product places all three platforms into one table.

### Meta — unresolved initial evidence

The existing corpus's 125/40/30 figures are not suitable as universal hard caps. Search surfaced conflicting recent secondary reports and placement-specific recommendations; those reports are not used as authority. Direct primary documentation is required below. Until verified, no universal cap or fixed See-more cutoff should be declared.

## Completed primary checks

### Microsoft mechanics

[ResponsiveSearchAd data object](https://learn.microsoft.com/en-us/advertising/campaign-management-service/responsivesearchad?view=bingads-13), directly fetched 2026-09-05: final headline/description lengths are 30/90 characters; dynamic input can be 1,000 before substitution. Double-width characters include CJK and emoji; the corresponding final limits halve. Newlines are invalid. Optional paths permit 15 final characters, prohibit slash/newline, and turn spaces into underscores. Path 2 requires Path 1. Domain plus paths may not exceed 67 characters; final URL is required, HTTP(S), maximum 2,048 characters. The double-width path limit is seven and combined length 33. Arabic combining-mark treatment and a precise mixed-width counting algorithm are not specified. Dynamic strings cannot be validated by counting their literal spelling as final copy. The writer-facing help page returned an error, but this API contract was readable.

[AssetLink](https://learn.microsoft.com/en-us/advertising/campaign-management-service/assetlink?view=bingads-13), directly fetched 2026-09-05: pin options are Headline1/2/3 or Description1/2. Every position must retain an eligible asset. A simple count of eligible assets per position is insufficient if one unpinned asset would be needed in two positions simultaneously; implementation should find a distinct assignment. Clearing a pin preserves the asset. Platform performance and editorial states are read-only platform observations, not local writer judgements to simulate.

The [Microsoft bulk record](https://learn.microsoft.com/en-us/advertising/bulk-service/responsive-search-ad?view=bingads-13) was subsequently directly fetched. Its example stores one ad per row, with headline and description arrays encoded as JSON within CSV cells; pins belong to asset links. This strengthens the row/detail precedent and demonstrates why a flattened human-readable handoff CSV is not a native upload file.

### Meta: what is verified and what is unavailable

Direct [Meta Ads Guide](https://www.facebook.com/business/ads-guide/image/facebook-feed) fetch redirected to a login/temporary-block page. The [developer asset-feed reference](https://developers.facebook.com/docs/marketing-api/reference/ad-asset-feed-spec/) returned HTTP 429. Domain-restricted searches for the relevant text recommendations and multiple-text-options pages returned no usable primary result. No browser or access workaround was attempted.

Meta's own public SDK supplies narrower primary evidence. [AdAssetFeedSpec source](https://raw.githubusercontent.com/facebook/facebook-python-business-sdk/main/facebook_business/adobjects/adassetfeedspec.py), directly fetched 2026-09-05, declares arrays for bodies, titles, descriptions, URLs, images/videos, and call-to-action choices, together with placement customization and translation fields. Its CTA enum includes Learn more, Shop now, Sign up, and No button. This confirms the text-asset family and real CTA choices; it does not establish which are eligible for every objective or placement. The SDK does not publish text lengths or array cardinality limits, so the commonly reported five-options limit is not verified here.

[AdCreativeLinkData source](https://raw.githubusercontent.com/facebook/facebook-python-business-sdk/main/facebook_business/adobjects/adcreativelinkdata.py), directly fetched 2026-09-05, is an additional first-party schema reference for link creatives. A schema is not a verified screenshot or placement layout. No Meta pin mechanism was evidenced; do not infer universal absence, but do not offer search-ad pinning on Meta.

## Implementation recommendation (inference from the above, not a platform specification)

Use one Ad-Variant Matrix project with three explicit formats: Google responsive search ad, Microsoft responsive search ad, and Meta feed ad copy. Each document is one ad set of authored text assets. Multiple documents provide alternatives per platform. Avoid one matrix whose columns pretend that different fields and platforms are interchangeable.

Use the existing Navigator as the ad-record list and a fixed-slot detail editor with preview beside it, grounded in Google's documented entry flow. A summary table may compare ad records with platform/name/language columns. The bulk record sources establish the table's data shape; they do NOT establish a bespoke three-platform spreadsheet UI or keyboard behaviour. A full spreadsheet grid is unnecessary to deliver the writing task. If built, it needs its own demonstrated form and accessibility implementation rather than a declared precedent by analogy.

Shared pack data should declare `platform`, `adKind`, fields with stable roles and labels, minimum/maximum asset counts when verified, `cap` through the existing counted-slot mechanism, field-specific validation rules, supported pin positions, and preview kind. Separate optional recommendations from hard caps; unknown is absence, not zero. Add source URL/date and counting caveat per rule. Text assets remain existing stable section IDs with body text, Takes, history, and language; ad metadata carries final URL, paths, and CTA. Pins attach to the ad's asset identity and are serialized in handoff. Do not duplicate content in packaging.

Meta can ship an honest draft-and-handoff format with primary text, headline, description, destination URL, and chosen CTA, plus an image-description placeholder. These fields can have local grapheme counts without claims of platform acceptance. Do not impose an unverified maximum, a five-slot platform limit, fixed truncation cutoff, or guaranteed feed preview. A minimal seed of one field each is a studio starting choice, not a Meta minimum. The format should disclose that placement limits must be checked in Ads Manager. Placement-accurate Meta previews and verified per-placement recommendations remain blocked by unavailable primary evidence in this pass.

Reuse the character-slots change through a dependency: preferably land its existing PR after review, then branch/rebase this unit on main; alternatively declare a stacked dependent PR based on that branch, preserving its commits. Do not copy its implementation into a competing caps module. Extend that single model for declared counting caveats and recommendation-only data if required. Exact Google/Microsoft platform counts for all Unicode and dynamic substitutions cannot be promised by the existing grapheme/UTF-16/byte modes. Do not implement a guessed Unicode-width validator as authoritative.

Hand off a human-readable copy deck and a clearly labelled drafting CSV/JSON containing every authored asset, platform, language, field, and pin. Native platform upload is separate work involving identity and platform schemas. Editing, undo/redo, reload, project-copy recovery, Arabic direction, cap boundaries, pin assignment, and escaping must be verified. No platform APIs, budgets, delivery states, performance scores, or automatic translation belong in this writing unit.
