# What an ad platform actually publishes about the length of a line

**Provenance:** Claude Opus 5 (1M context) · subagent · 2026-09-05

**Index summary** (moved here verbatim from `INDEX.md` on 2026-09-05, the index's own one-line-per-entry rule, ADR 0154: the index has a byte budget it was about to fail; the shorter row now in the index points here): grounds ADR 0206. The verification pass over the entry above: Microsoft's own docs-as-code source read first-hand and quoted (3–15 headlines at 30 final characters, 2–4 descriptions at 90, paths at 15, Path 2 needs Path 1, no newline, and a double-width class that includes EMOJI); Google's numbers left standing on one transcription because `support.google.com` is unreachable, with the near-miss that would have mis-cited a different ad type's limits recorded; and Meta shipped with no cap at all, because the two first-party SDK files that would carry one do not. Checked 2026-09-05.

A verification pass over the three destinations the Ad-Variant Matrix work names, run
because the numbers a writer is shown under a field are somebody else's numbers and the
studio's rule is that a number it cannot cite is not a cap (`packages/core/src/caps.ts`,
rule 1). It re-checks — and in one case upgrades, in one case downgrades — the figures in
[Ad-Variant Matrix platform contracts](ad-variant-matrix-platforms.md), the earlier pass
written by a different model. It grounds ADR 0206.

**Read this entry for the citations; read the earlier one for the product reasoning.** The
two are not in conflict about what the numbers ARE. They differ about how well each one is
evidenced, which is the thing a later session needs and cannot recover afterwards.

## The environment, first, because it decides what "verified" can mean here

Fetched and confirmed on 2026-09-05: `support.google.com`, `developers.google.com`,
`learn.microsoft.com`, `www.facebook.com` and `www.google.com` all return nothing from this
studio's sessions (curl exits with HTTP 000; the fetch tool reports `EGRESS_BLOCKED`).
`raw.githubusercontent.com` works. That single fact shapes everything below: where a
company publishes its documentation AS CODE on GitHub, its own words are reachable; where
it does not, they are not. Microsoft does. Google and Meta do not, for the pages that
matter here.

Do not route around this. Widening the egress allowlist is the owner's call.

## Microsoft Advertising — verified first-hand

Microsoft writes `learn.microsoft.com` from a public repository, so the exact markdown
source of the page is fetchable where the page is not:
`https://raw.githubusercontent.com/MicrosoftDocs/Advertising/main/advertising/bingads-13/campaign-management-service/responsivesearchad.md`,
read 2026-09-05, corroborated by `advertising/bingads-13/guides/responsive-search-ads.md`
in the same repository. Quoted, not paraphrased:

- Headlines: *"You must set between 3-15 headlines."* Each one: *"The maximum input length
  of each headline's Text is 1,000 characters including dynamic text strings, and of those
  1,000 no more than 30 final characters are allowed after substitution."*
- Descriptions: *"You must set between 2-4 descriptions."* Each one: 90 final characters,
  the same 1,000-character input allowance.
- Path1 and Path2, identically: *"No more than 15 final (not dynamic text) characters can
  be input."* And *"You can only specify Path2 if Path1 is also set."*
- The combined total: *"The ad will fail to display or the default text will be used if the
  length of the final URL domain and the paths combined exceed 67 characters."*
- Newlines: the text *"cannot contain the newline (\n) character"*; a path additionally
  *"cannot contain the forward slash (/) or newline (\n) characters"*, and *"If the path
  includes a space, it will be replaced with an underscore (_) when the ad is shown."*
- Double-width characters: the final allowances become 15 (headline), 45 (description) and
  7 (path), with 33 for domain-plus-paths. Microsoft's own definition, quoted: *"The
  double-width characters are determined by the characters you use instead of the character
  set of the campaign or ad group language settings. Double-width characters include Korean,
  Japanese and Chinese languages characters as well as Emojis."*

Two cautions worth keeping. **"Halves" is an approximation, not a rule**: 30→15 and 90→45
are exact halves, 15→7 and 67→33 are not. And **nothing here states what happens to plainly
typed text over the limit.** The "fail to display or use default text" sentence is about
DYNAMIC TEXT substitution overrunning, which is a different claim; so no `posture` is
declared on these caps, the same abstention YouTube's own caps make.

Nothing was found, in either file, about how Arabic combining marks are counted.

## Google — the numbers stand on one transcription, and that is all

`support.google.com/google-ads/answer/7684791` is unreachable, so the figures the studio
ships (3–15 headlines at 30 characters, 2–4 descriptions at 90, two display paths at 15)
rest entirely on the earlier pass's transcription of that page, dated 2026-09-05. This pass
could not re-open the page to check it, and found no reachable first-party restatement.

What WAS reached is Google's own published API definition —
`https://raw.githubusercontent.com/googleapis/googleapis/master/google/ads/googleads/v22/common/ad_type_infos.proto`,
read 2026-09-05. `ResponsiveSearchAdInfo` declares `headlines`, `descriptions`, `path1` and
`path2` and states **no numeric limit for any of them**. That is not evidence against the
figures: the same file states limits for other ad types (`ShoppingComparisonListingAdInfo`:
*"Allowed length is between 25 and 45 characters"*), so the silence is Google's editorial
choice about which contracts belong in a proto comment.

One RSA rule IS published there first-hand, and the studio uses it:

> "Second part of text that can be appended to the URL in the ad. This field can only be
> set when `path1` is also set."

So Google enforces the same Path-2-needs-Path-1 rule Microsoft documents. Not asked for,
kept.

**A trap this pass walked up to and did not fall into.** The same proto states, for
`SmartCampaignAdInfo`, *"This list consists of a minimum of 3 and up to 15 text assets"*
and *"a minimum of 2 and up to 4 text assets"* — the very numbers a search would like to
confirm. They belong to a DIFFERENT ad type. Quoting them as the responsive search ad's
limits would have produced a citation that was first-party, verbatim, and wrong.

**What would close this:** one session with working egress fetching
`support.google.com/google-ads/answer/7684791` (or `.../answer/13548268`) or the Google Ads
API REST reference for `ResponsiveSearchAdInfo` on `developers.google.com`.

## Meta — the fields are first-party, the limits do not exist to be cited

Meta's official Python Business SDK is generated from the live Marketing API schema and is
on GitHub, so it was read directly, 2026-09-05:

- `facebook_business/adobjects/adcreativelinkdata.py` declares the fields a writer fills on
  a single link ad: `message` (the primary text), `name` (the headline), `description`,
  `call_to_action`, `link`, `caption`. A search of the file for a length, a maximum or a
  character count returns nothing.
- `facebook_business/adobjects/adassetfeedspec.py` declares their plural forms — `bodies`,
  `titles`, `descriptions`, `call_to_action_types` — which is Meta's own evidence that one
  ad carries SEVERAL of each. No maximum array length appears there either.

The commonly repeated 125 / 40 / 30 figures trace only to secondary blogs that disagree
with one another and are placement-specific. No first-party Meta page was reachable.

**State this carefully.** "Meta publishes no character limit" is itself a claim this pass
could not verify; what is true is that the two first-party files that would most naturally
carry one do not, and that no reachable Meta page states one. So the studio ships Meta's
fields with no cap and no count, and says in the writer's own hint that the limit is
settled in Ads Manager. **What would close it:**
`developers.facebook.com/docs/marketing-api/reference/ad-creative-link-data`, or Meta's Ads
Guide, from a session that can reach them.

## Found along the way

- **Microsoft's double-width class includes emoji**, not only CJK scripts — so an English
  headline with two emoji in it is counted against a different allowance than the writer
  expects. Neither Google's reachable material nor Meta's says anything about emoji.
- **Microsoft de-duplicates text assets account-wide**: *"you will observe that it has the
  same asset identifier across all ads that link to [the same text] in the same Microsoft
  Advertising account."* A writer's repeated line is one object to them, not two.
- **Microsoft allows duplicate ads**: *"Duplicate responsive search ads are allowed in the
  same ad group."*
- **Microsoft restricts where an RSA can live**: *"Responsive search ads can only be created
  in Search campaigns where the AdGroupType is set to 'SearchStandard'."*
- **`api.github.com` was refused in this session** by a per-repository permission layer,
  separate from the network allowlist, including for unrelated public repositories. Fetching
  known raw file paths from `raw.githubusercontent.com` is the route that works; finding
  those paths took a web search rather than a tree listing.

## Addendum, 2026-09-12 — Google's page reached, and the numbers stand first-hand

`support.google.com/google-ads/answer/7684791` opened in the desktop app's Browser pane on
2026-09-12 (Fable 5.1, main session); it is the agent sessions that cannot reach it, not
the studio. Read there, quoted: "The headline fields for responsive search ads support up
to 30 characters. The description fields support up to 90 characters each, and the path
fields support up to 15 each. Every character in a double width language like Korean,
Japanese, or Chinese counts as 2 characters." And: "You'll need to enter a minimum of 3
headlines, but you can enter up to 15"; "a minimum of 2 descriptions, but you can enter up
to 4". The transcription of 2026-09-05 was right in every number. The three Google cap
sentences in `packages/packs/src/formats.ts` now say the page was read on this date. What
the page says about how an ad is shown is in [ad-card-anatomy.md](ad-card-anatomy.md).
Still not stated by Google anywhere read: what happens to plainly typed text over the
limit, and anything about Arabic marks. No `posture` is declared.
