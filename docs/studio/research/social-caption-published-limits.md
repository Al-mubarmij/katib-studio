# What a social platform actually publishes about the length of a post

**Provenance:** Claude Sonnet 4.5 · subagent · 2026-09-05

A verification pass over ten social platforms, run to check what each platform's own
documentation says about the maximum length of an organic (non-ad) post's text, and how
much of it is visible before a "more"/"see more" control truncates it. The studio's rule is
that a number it cannot cite is not a cap, so this pass draws the same line the earlier
ad-copy pass drew: a figure fetched from the platform's own words is VERIFIED FIRST-HAND, a
figure that comes only from a search snippet or a third party is UNVERIFIED, and a figure
this pass could not find anywhere is NOT PUBLISHED / NOT FOUND.

## The environment, first, because it decides what "verified" can mean here

Outbound egress in this session is an allowlist. `raw.githubusercontent.com`,
`github.com`, `api.github.com` and `registry.npmjs.org` are reachable; `curl` returns them
normally. Every platform help/developer domain tested by direct `curl` returned exit 000
(no connection): `support.google.com`, `help.instagram.com`, `developer.x.com`,
`help.x.com`, `developers.facebook.com`, `www.linkedin.com`, `help.pinterest.com`,
`docs.bsky.app`, `help.twitter.com`, `support.tiktok.com`, `developers.tiktok.com`. The
WebFetch tool was also tried directly against `help.x.com` and failed with the same
`EGRESS_BLOCKED` error — it goes through the same proxy as curl, not around it, so it
cannot reach these domains either. WebSearch is reachable and was used throughout, but a
search result is a summary of a page, not the page — where WebSearch is the only source for
a figure, that figure is marked UNVERIFIED here, not verified.

The productive route, matching the earlier ad-copy pass: several platforms publish parts of
their developer documentation, SDKs, or protocol definitions as source on GitHub, which is
reachable. That was checked for each platform below before falling back to WebSearch.

One further environment note found while working: `api.github.com` returns `{"message":
"This GitHub API path is not available in agent sessions."}` in this session — not a
network block, a deliberate restriction — and the same message came back for
`github.com/<owner>/<repo>/commits/<branch>.atom`. Only `raw.githubusercontent.com` file
fetches by known path were reliable throughout this pass.

---

## X (Twitter)

**The base limit, counted in weighted units, is verified first-hand from Twitter's own
`twitter-text` repository** — the library Twitter/X publishes to standardize how a Tweet's
length is counted, still live at `github.com/twitter/twitter-text` (not renamed to `x`).
Fetched 2026-09-05:
`https://raw.githubusercontent.com/twitter/twitter-text/master/config/v3.json`

```json
{
  "version": 3,
  "maxWeightedTweetLength": 280,
  "scale": 100,
  "defaultWeight": 200,
  "emojiParsingEnabled": true,
  "transformedURLLength": 23,
  "ranges": [
    { "start": 0, "end": 4351, "weight": 100 },
    { "start": 8192, "end": 8205, "weight": 100 },
    { "start": 8208, "end": 8223, "weight": 100 },
    { "start": 8242, "end": 8247, "weight": 100 }
  ]
}
```

- **Limit: 280 weighted units** (`maxWeightedTweetLength`).
- **Unit: weighted**, exactly as the task brief expected. The config states the mechanism
  precisely: every codepoint gets a weight; the effective count is
  `sum(weight) / scale`. Codepoints U+0000–U+10FF (Basic Latin, Latin-1 Supplement, Latin
  Extended, Greek, Cyrillic, Hebrew, Arabic, Syriac, Thaana, and several more scripts up
  through Georgian) and a handful of general-punctuation ranges (U+2000–U+200D,
  U+2010–U+201F, U+2032–U+2037) carry `weight: 100`, i.e. count as 1 character each once
  divided by `scale: 100`. Everything else — `defaultWeight: 200` — counts as 2, which is
  exactly the CJK-doubling rule the task brief named. **Arabic is in the 100-weight range**:
  it counts as 1 unit per codepoint, the same as Latin, not doubled.
- This is the same library used across Twitter/X's own client implementations
  historically; the repository states it is "responsible for determining the quantity of
  characters in a Tweet."

**Verdict: VERIFIED FIRST-HAND** for the 280-unit weighted limit and the weighting table.

**The higher limit for Premium subscribers (commonly cited as up to 25,000 characters) and
the "first 280 characters visible, then Show more" truncation figure could NOT be
fetched.** `help.x.com` and `developer.x.com` both return connection-level failures (curl
exit 000) from this session, and `WebFetch` against `help.x.com/en/using-x/x-premium`
returned `EGRESS_BLOCKED` directly — the tool goes through the same proxy as curl, not
around it. A WebSearch query surfaced result snippets attributed to
`help.x.com/en/using-x/x-premium` and `help.x.com/en/using-x/types-of-posts` stating
"Longer posts can have up to 25,000 characters" and "Only the first 280 characters show in
the timeline. Readers have to tap 'Show more' to see the rest" — but per this task's
evidence standard, a search-result summary is not a first-hand source, since this session
never rendered the page itself.

**Verdict: UNVERIFIED** for the 25,000-character Premium limit and the 280-character
visible-before-truncation figure. Both are widely repeated (also by third-party tools:
`wordlimit.ai`, `bundle.social`, `replysocial.co`), which is consistent with them being
true, but consistency across secondary sources is not first-hand evidence.

---

## Instagram

**No first-party source was reachable, and none was found on GitHub either.** Meta's
official Python Business SDK — the same repository the earlier ad-copy pass used for Meta
ad-creative fields — publishes `facebook_business/adobjects/igmedia.py` on
`github.com/facebook/facebook-python-business-sdk`, fetched 2026-09-05. It declares a
`caption` field (`'caption': 'string'`) with no length, and no numeric limit appears
anywhere in that file or in the repository's `CHANGELOG.md` searched for "caption" or
"2200". `help.instagram.com` and `developers.facebook.com` both return curl exit 000 from
this session, so the pages that would state the limit directly could not be opened.

A WebSearch turned up the commonly repeated figures — 2,200 characters for the caption,
125 characters visible before a "…more" control — from third-party sites only
(`outfy.com`, `sendible.com`, `bundle.social`, `typecount.com`, and others); the search
tool's own summary explicitly noted "the search results did not return official
information directly from help.instagram.com."

**Verdict: UNVERIFIED** for both the 2,200-character caption limit and the 125-character
visible-before-"…more" figure. **Unit:** unstated by any source found, first-party or
otherwise — the figures circulate as plain numbers with no stated counting method
(characters vs. code points vs. bytes is never addressed).

---

## LinkedIn

**The GitHub docs-as-code route the task brief pointed at did not pan out.** Since LinkedIn
became a Microsoft subsidiary, its developer documentation is served from
`learn.microsoft.com/en-us/linkedin/...`, and Microsoft's own docs pages are usually
mirrored from a public `MicrosoftDocs/*` GitHub repository — that pattern is exactly what
made the Microsoft Advertising figures verifiable in the earlier ad-copy pass. But no
`MicrosoftDocs` repository could be located for the LinkedIn docs specifically: a WebSearch
confirmed `MicrosoftDocs/feedback` carries issues *about* the LinkedIn API docs (issue
#2556, "Update LinkedIn api docs to better reflect their policy") but that is a shared
cross-product feedback tracker, not the content repository, and a dozen plausible repo-name
guesses (`linkedin-docs`, `linkedin-api-docs`, `linkedin-marketing-docs`, `li-lms-docs`,
and others) all returned 404 on `raw.githubusercontent.com`. `learn.microsoft.com` itself
is unreachable from this session (curl exit 000, confirmed directly), and so is
`www.linkedin.com/help/...`, which a search result attributed the 3,000-character figure
to.

A WebSearch for the post character limit converged on **3,000 characters**, attributed in
one result to `linkedin.com/help/linkedin/answer/a528176` ("Post and share updates |
LinkedIn Help") but reachable only as a search snippet, not fetched directly, plus many
third-party confirmations (`evaboot.com`, `authoredup.com`, `trykondo.com`,
`howmanywords.app`). One third-party page (`howmanywords.app`) also names a 220-character
headline limit and a 2,600-character About-section limit, both outside this task's scope
(post body only) and both unverified.

**Verdict: UNVERIFIED** for the 3,000-character post limit. **Unit:** no source, first or
third party, states whether this is characters, code points, or bytes.

**The visible-before-"…see more" figure is markedly less solid than the base limit.**
WebSearch results describe a feed truncation "at roughly 210 characters on desktop and
around 140 characters in the mobile app" — but every source for this is a third-party blog
(`authoredup.com`, a Medium post titled "The LinkedIn 'See More' Cutoff: Why 210 Characters
Decide Your Post's Fate", `linkedhelper.com`), none of them citing a LinkedIn-published
figure, and several noting themselves that "LinkedIn adjusts it without announcement" and
that it varies with device and window width.

**Verdict: NOT PUBLISHED / NOT FOUND** for the visible-before-truncation figure — no
source, first or third party, claims LinkedIn has ever published this number; the 210/140
figures are reverse-engineered observations, not documentation.

---

## Facebook

**No first-party source was reachable and none was found on GitHub.** The same Meta Python
Business SDK checked for Instagram was checked here: `facebook_business/adobjects/post.py`
declares a `message` field (`'message': 'string'`), and `page.py` was searched for the
figure directly — neither file states a numeric limit. `developers.facebook.com` and
`www.facebook.com` both return curl exit 000, matching the earlier ad-copy pass's finding
for the same domains.

A WebSearch converged on the commonly cited **63,206 characters** (`ferryman.io`,
`howmanywords.app`, `typecount.com`, `wordlimit.ai`), and the search tool's own summary is
worth quoting directly because it states the same absence this pass found first-hand:
"Meta's Help Center does not publish per-field character caps, so this number is based on
observed in-product limits rather than official Meta documentation." One result also cited
Wikipedia's "Character limit" article as a source; `en.wikipedia.org` is unreachable from
this session (curl exit 000), so that could not be checked for a first-party citation
either.

**Verdict: UNVERIFIED** for the 63,206-character limit. Unlike the Instagram and LinkedIn
figures, multiple secondary sources here describe this number as reverse-engineered from
product behavior rather than published by Meta at all — so even a reachable Meta page might
not settle it.

A WebSearch for the visible-before-truncation figure returned **477 characters**
(`typecount.com`: "Facebook Post Character Limit 2026: 63,206 Max, 477 Visible"), again
with no first-party citation and no stated unit.

**Verdict: UNVERIFIED** for the 477-character visible figure, same caveats as above.

---

## TikTok

**Unreachable directly, and no GitHub docs-as-code repository was found.** `developers.tiktok.com`
and `support.tiktok.com` both return connection failures (curl exit 000). TikTok's org on
GitHub does not appear to publish an open SDK or API-docs repository under any of the
plausible names tried (`tiktok/opensdk-android`, `TikTok/opensdk-ios`,
`tiktok/TikTok-Open-SDK`) — all 404.

A WebSearch surfaced third-party summaries of TikTok's own Content Posting API
documentation (`developers.tiktok.com/docs/en/content-posting-api-reference-direct-post`),
which the search tool did not render directly. Per those summaries: the video caption field
(`post_info.title`, despite the name, is the caption text for a video post) is capped at
**2,200 UTF-16 code units** ("runes" in the summary's wording — likely a paraphrase of
"UTF-16 code unit" rather quoted platform language, since this pass never saw the source
text). A photo post uses separate fields: a 90-unit title and a 4,000-unit description, per
the same secondary source.

**Verdict: UNVERIFIED** for all of these figures — the 2,200 caption limit, the 90-unit
photo title, and the 4,000-unit photo description. **Unit, if the secondary paraphrase is
accurate: UTF-16 code units**, which is worth flagging distinctly from "characters" — a
UTF-16 code-unit count treats an astral-plane emoji (outside the Basic Multilingual Plane)
as 2 units, similar in spirit to how X's `defaultWeight` doubles CJK, but by a different
mechanism (surrogate pairs vs. explicit codepoint-range weighting). This distinction could
not be confirmed against TikTok's own text since the docs page was unreachable.

No claim about a visible-before-truncation figure for TikTok captions was found in either
first-party or secondary sources.

**Verdict: NOT PUBLISHED / NOT FOUND** for the truncation figure.

---

## YouTube (video description and community post)

**The YouTube Data API v3's own discovery document is verified first-hand and settles one
thing clearly: it declares no length limit on the description field, and it has no
schema for community posts at all.** Fetched 2026-09-05:
`https://raw.githubusercontent.com/googleapis/google-api-python-client/main/googleapiclient/discovery_cache/documents/youtube.v3.json`
— Google's own generated API client repository, containing the full discovery document
Google publishes for the YouTube Data API. The `VideoSnippet` schema's `description` field
reads only: *"The video's description. @mutable youtube.videos.insert
youtube.videos.update"* — no `maxLength`, no numeric mention anywhere in its definition. A
search of the entire file for `maxLength` across every schema returns zero matches, so
Google's own API contract simply does not state a description length limit anywhere,
first-party confirmation that if a limit exists, it is enforced but not documented in the
API surface. Separately, **the file has no `CommunityPost` schema and no `communityPosts`
resource of any kind** — YouTube Community posts are not exposed through the public Data
API v3 at all, which is itself a citable, first-hand fact: there is no public API surface
whose schema could carry a documented length limit for a community post.

**Verdict: VERIFIED FIRST-HAND** that the Data API v3 discovery document publishes no
numeric length constraint for the video description field, and that it exposes no
Community Post resource whatsoever.

`support.google.com` is unreachable from this session (curl exit 000), so the YouTube Help
Center page that would carry a human-facing description limit could not be opened directly.

**Video description — commonly cited figure: 5,000 characters.** A WebSearch attributed
this to `support.google.com/youtube/answer/12948449` ("Tips for video descriptions"),
returned only as a search snippet.

**Verdict: UNVERIFIED** for the 5,000-character video description limit. **Unit:**
unstated.

**Community post — no figure could be settled at all.** A WebSearch returned openly
conflicting figures across secondary sources: 1,400 characters, 1,500 characters, 5,000
characters, and "over 7,700 characters" — and the search tool's own summary states plainly:
*"YouTube doesn't officially document a maximum character count"* for community posts. This
is consistent with the first-hand finding above that no public API schema exists for
community posts either — there is no reachable place, first-party or documented-secondary,
that pins this number.

**Verdict: NOT PUBLISHED / NOT FOUND** for the community post character limit. This is the
most honest answer this pass found for any figure in this document: the sources do not even
agree with each other, several explicitly say YouTube has never stated one, and the
first-hand API evidence (no public schema for the resource) is consistent with that.

One secondary source also claimed a 288-character preview before a "Read more" link
truncates a community post in the feed.

**Verdict: UNVERIFIED** for the 288-character community-post truncation figure.

---

## Threads

**No first-party source was reachable, and Meta's Python Business SDK on GitHub carries a
`ThreadsUser` object with no bearing on the post-text limit.** Fetched 2026-09-05:
`facebook_business/adobjects/threadsuser.py` — its only fields are `threads_user_id` and
`threads_user_profile_pic`; a search of the SDK repository for plausible file names
(`threadsmedia.py`, `threadsmediacontainer.py`, `threadspost.py`, `threadscontainer.py`)
found none. `help.instagram.com` (Threads is documented under Instagram's help domain) and
`developers.facebook.com` are both unreachable (curl exit 000).

A WebSearch converged on **500 characters** for a standard Threads post, with several
results citing a specific Meta announcement — reported as dated 2025-09-04 — that also
introduced **text attachments up to 10,000 characters** as a way to exceed the base limit
without spawning a chained post. This 10,000-character figure was not previously known to
this pass and is a genuinely new capability worth carrying into the studio's model of the
platform if it proves out.

**Verdict: UNVERIFIED** for both the 500-character base post limit and the 10,000-character
text-attachment figure — neither was fetched from a Meta-owned page; both come from search
summaries and news coverage (TechCrunch was named as a source for the announcement, itself
a secondary outlet). **Unit:** stated as "characters" in every source found, but none state
whether that means Unicode code points, UTF-16 units, or grapheme clusters.

No source, first-party or secondary, states a visible-before-"see more" figure for the
Threads feed. One WebSearch's own summary confirmed this directly: "the search results
don't contain specific information about how many of those characters are actually visible
in the feed before the post gets truncated."

**Verdict: NOT PUBLISHED / NOT FOUND** for the Threads truncation figure.

---

## Pinterest

**Pinterest's official Python SDK is on GitHub, but a working path to the Pin model file
could not be found from outside the repository.** `pinterest/pinterest-python-sdk` was
located and its `README.md` fetched 2026-09-05, confirming it is Pinterest's own SDK
("The Pinterest SDK currently offers a Python library that supports campaign management
... We will be adding functionality supporting organic Pins ... over time"). Several
plausible file paths for the Pin data model (`openapi_client/models/pin.py`,
`pinterest_api_sdk/models/pin.py`, and others) all returned 404 — this session cannot list
a GitHub repository's directory tree (`api.github.com/repos/.../contents` requires the
repository to be explicitly enabled for the session, which was not attempted since it is
outside this task's tool set), so finding the exact path without a directory listing was
not possible in the time available. `developers.pinterest.com` and `help.pinterest.com`
are both unreachable directly (curl exit 000).

A WebSearch converged on **500 characters** for a Pin description, described as stable
across sources; the search tool's own summary states it "was unable to locate a specific
official help.pinterest.com page that explicitly states this limit in the search results."

**Verdict: UNVERIFIED** for the 500-character Pin description limit. **Unit:** unstated.

The same search also surfaced a visible-before-truncation figure: roughly the first 50
characters of a description show in the feed before the rest is available only in the pin
detail view.

**Verdict: UNVERIFIED** for the ~50-character visible figure — no first-party citation, and
the figure is qualified with "roughly" even by the secondary source.

---

## Bluesky

**Verified first-hand, directly from the protocol's own lexicon definition.** Fetched
2026-09-05: `https://raw.githubusercontent.com/bluesky-social/atproto/main/lexicons/app/bsky/feed/post.json`
— the AT Protocol lexicon schema for `app.bsky.feed.post`, published by Bluesky itself and
used to generate every client and server implementation. Quoted exactly:

```json
"text": {
  "type": "string",
  "maxLength": 3000,
  "maxGraphemes": 300,
  "description": "The primary post content. May be an empty string, if there are embeds."
}
```

**Two limits, two units, both stated in the same field.** In AT Protocol's lexicon
convention (confirmed against the protocol's own official client, below), `maxLength` on a
string constrains **UTF-8 byte length** and `maxGraphemes` constrains **grapheme cluster
count** — so a post is capped at 300 user-perceived characters (graphemes) AND 3,000 UTF-8
bytes, whichever binds first. A single emoji or an Arabic letter with combining marks can
be one grapheme but several bytes, so the byte cap can bind before the grapheme cap for
text with many multi-byte codepoints — this is directly relevant to Arabic and emoji
counting for the studio.

This was corroborated in Bluesky's own official client app,
`github.com/bluesky-social/social-app`, `src/lib/constants.ts`, fetched 2026-09-05:

```ts
export const MAX_GRAPHEME_LENGTH = 300
export const MAX_DRAFT_GRAPHEME_LENGTH = 1000
export const MAX_DM_GRAPHEME_LENGTH = 1000
```

The 300-grapheme constant matches the lexicon exactly. **Found along the way:** drafts
saved client-side are allowed up to 1,000 graphemes, more than three times the postable
limit — a writer's draft is not held to the same limit as the sent post. Direct messages
share the 1,000-grapheme allowance with drafts, distinct from posts. The same file's
`rich-text.ts` module (`packages/api/src/rich-text/rich-text.ts`) exposes `graphemeLength`
as a computed property on the `RichText` class, confirming grapheme counting is a first-
class concept in the protocol's own text-handling code, not an incidental client choice.

**Verdict: VERIFIED FIRST-HAND** for both the 3,000-byte and 300-grapheme limits, and for
the byte-vs-grapheme distinction itself.

No truncation or "see more" figure was found for Bluesky, in the lexicon or the client
constants. Given the 300-grapheme cap is already short enough to typically fit without
truncation, this is plausibly because Bluesky does not truncate post text in the main feed
at all — but that is inference, not a citation.

**Verdict: NOT PUBLISHED / NOT FOUND** for a truncation figure.

---

## Mastodon

**Verified first-hand, directly from Mastodon's own server source code — the most complete
and exact evidence found in this entire pass.** Fetched 2026-09-05:
`https://raw.githubusercontent.com/mastodon/mastodon/main/app/validators/status_length_validator.rb`

```ruby
class StatusLengthValidator < ActiveModel::Validator
  MAX_CHARS = 500
  URL_PLACEHOLDER_CHARS = 23
  URL_PLACEHOLDER = 'x' * 23
  ...
  def countable_length(str)
    str.each_grapheme_cluster.size
  end
```

- **Limit: 500.** **Unit: grapheme clusters**, stated exactly by the code itself
  (`each_grapheme_cluster.size`) — not codepoints, not bytes, not UTF-16 units. This is a
  different, more precise unit than any other platform in this pass names.
- **URLs are counted at a fixed 23-character placeholder** regardless of actual length —
  the same mechanism as X's `transformedURLLength: 23` (identical number), confirmed by the
  `countable_text` method, which extracts URL and mention entities and rewrites them to a
  fixed-width placeholder (`'x' * 23`) or a bare `@username` (dropping the remote
  `@domain` suffix) before counting.
- **The content warning (spoiler text) counts against the same 500-char budget as the post
  body**: `combined_text` joins `status.spoiler_text` with the countable post text before
  measuring length.

**This limit is a default, not a fixed protocol constant, and Mastodon itself publishes the
mechanism a client should use to find the real one.** `app/serializers/rest/instance_serializer.rb`,
fetched 2026-09-05, shows the value the `/api/v2/instance` endpoint reports to any client:

```ruby
statuses: {
  max_characters: StatusLengthValidator::MAX_CHARS,
  max_media_attachments: Status::MEDIA_ATTACHMENTS_LIMIT,
  characters_reserved_per_url: StatusLengthValidator::URL_PLACEHOLDER_CHARS,
},
```

Because Mastodon is federated software, not a single service, a given instance can run a
fork or a configured build with a different limit (some real-world instances are known to
run 5,000 or unlimited), and other ActivityPub server implementations (Pleroma, GoToSocial,
Akkoma) set their own values. **The correct citable claim is not "Mastodon's limit is 500"
but "Mastodon's reference implementation defaults to 500 grapheme clusters, and publishes
that number, per-instance, at `/api/v2/instance`."** A writing tool that supports Mastodon
should query this endpoint per-account rather than hardcode 500.

**Verdict: VERIFIED FIRST-HAND** for the 500-grapheme-cluster default, the grapheme-cluster
counting method, the 23-character URL placeholder, and the fact that the true limit is
per-instance and machine-discoverable via `/api/v2/instance`.

No truncation or "read more" figure is stated anywhere in the files checked. Mastodon's web
client is known to visually clamp very long posts, but nothing in the server source
(which controls content, not client rendering) states a character count for that behavior,
and no reachable documentation confirmed one either.

**Verdict: NOT PUBLISHED / NOT FOUND** for a truncation figure.

---

## Found along the way

- **X's weighting table is not Arabic-specific — it covers a wide script band.** The
  `weight: 100` range (U+0000–U+10FF) includes Latin, Greek, Cyrillic, Hebrew, Arabic,
  Syriac, Thaana, NKo, Samaritan, Mandaic and several more scripts through Georgian, all
  counted the same as plain Latin. Only codepoints outside that band and outside the small
  punctuation exceptions — which in practice means CJK, most emoji, and other higher
  codepoints — get the doubled `defaultWeight: 200`. A writing tool should not assume
  "double-counted" applies to any script beyond CJK-family text without checking the actual
  codepoint.

- **X's own shortened-link placeholder is 23 units** (`transformedURLLength: 23` in
  `twitter-text`'s `config/v3.json`) — any URL in a Tweet counts as exactly 23 toward the
  280 limit, regardless of its real length. **Mastodon's is identical: 23 characters**
  (`URL_PLACEHOLDER_CHARS = 23` in `status_length_validator.rb`). Both platforms independently
  converged on the same number for the same mechanism, worth flagging as a genuine
  cross-platform convention rather than a coincidence to note once and forget.

- **Meta's official Python Business SDK states no length constraint on any organic-post
  text field checked across three platforms** — Instagram's `caption`
  (`igmedia.py`), Facebook's `message` (`post.py`), and Threads' user object (which does not
  even expose a post-text field, only `threads_user_id`/`threads_user_profile_pic`). This
  matches the earlier ad-copy pass's finding for Meta's ad-creative fields exactly: Meta's
  machine-readable API contracts do not carry the character limits its help pages describe
  in prose (which this session could not reach to confirm).

- **YouTube Community posts have no public API surface at all.** The full Data API v3
  discovery document (`youtube.v3.json`) has no `CommunityPost` schema and no
  `communityPosts` resource. This is first-hand, direct evidence — not an absence of
  search results — that there is no documented, machine-readable contract for community
  post length to point a writing tool at; any number the studio might show for this field
  is necessarily UI-observed, not API-published.

- **Bluesky gives drafts more room than sent posts.** `MAX_DRAFT_GRAPHEME_LENGTH = 1000`
  in the official app's `constants.ts`, versus `MAX_GRAPHEME_LENGTH = 300` for a posted
  status — over 3x the room while still composing. Direct messages share the 1,000-grapheme
  allowance. This is a genuinely useful precedent for a writing tool: the compose surface
  can hold more than the publish target enforces, and the platform itself models that
  distinction.

- **Mastodon counts a content warning against the same budget as the post body**
  (`combined_text` joins `spoiler_text` and the post text before measuring), and its mention
  counting drops the remote `@domain` suffix — `@user@example.social` counts as `@user`,
  9-ish characters, not the full federated handle. Also found: Mastodon's media
  (alt-text) description limit is `MAX_DESCRIPTION_LENGTH = 10_000` characters
  (`app/models/media_attachment.rb`), two orders of magnitude larger than the post-body
  limit, and worth carrying if the studio ever handles Mastodon alt text.

- **Grapheme clusters, not codepoints, is the unit Bluesky and Mastodon both independently
  chose** for user-facing length — the "user-perceived character" count that treats
  combining marks, most emoji sequences (including ZWJ sequences), and Arabic base+diacritic
  combinations as one unit each. This is a stricter and more writer-intuitive standard than
  X's weighted-codepoint or TikTok's reported UTF-16-code-unit approach, and the two
  protocols that publish their source openly are exactly the two that use it — worth noting
  since it may reflect a broader trend among platforms whose engineering choices this pass
  could not otherwise see.

- **Environment/tooling note, not a platform fact.** `api.github.com`'s
  `/search/...` endpoints returned `"This GitHub API path is not available in agent
  sessions"` for every query tried in this session, and its `/repos/.../contents` endpoint
  returned `"GitHub access to <repo> is not enabled for this session"` even for public
  repositories — both are session-level restrictions, not network failures (`raw.githubusercontent.com`
  file fetches by known path worked throughout). This means a repo's file tree cannot be
  browsed in this session; only paths already known or guessed correctly are reachable.
  This is why the Pinterest and LinkedIn passes above stopped where they did rather than
  finding the exact file.

---

## Closing verdict table

| Platform | Number | Unit | Verdict | Source |
|---|---|---|---|---|
| X (Twitter) — base post | 280 | weighted units (CJK/most non-Latin-band = 2, Latin/Greek/Cyrillic/Hebrew/Arabic-band = 1) | VERIFIED FIRST-HAND | `raw.githubusercontent.com/twitter/twitter-text/master/config/v3.json` |
| X (Twitter) — Premium long post | 25,000 | unstated | UNVERIFIED | search snippet attributed to `help.x.com/en/using-x/x-premium` |
| X (Twitter) — visible before "Show more" | 280 | characters (claimed) | UNVERIFIED | search snippet attributed to `help.x.com/en/using-x/types-of-posts` |
| Instagram — caption | 2,200 | unstated | UNVERIFIED | search snippets (no first-party page reachable) |
| Instagram — visible before "…more" | 125 | unstated | UNVERIFIED | search snippets |
| LinkedIn — post | 3,000 | unstated | UNVERIFIED | search snippet attributed to `linkedin.com/help/linkedin/answer/a528176` |
| LinkedIn — visible before "…see more" | ~210 desktop / ~140 mobile | unstated | NOT PUBLISHED / NOT FOUND | third-party blogs only, no platform citation offered even by those sources |
| Facebook — post | 63,206 | unstated | UNVERIFIED | search snippets; sources themselves say this is reverse-engineered, not documented |
| Facebook — visible before "See More" | 477 | unstated | UNVERIFIED | search snippet, no first-party citation |
| TikTok — video caption | 2,200 | UTF-16 code units (per secondary paraphrase, unconfirmed) | UNVERIFIED | search snippets summarizing `developers.tiktok.com/docs/en/content-posting-api-reference-direct-post` |
| TikTok — visible before truncation | — | — | NOT PUBLISHED / NOT FOUND | no source found |
| YouTube — video description | 5,000 | unstated | UNVERIFIED | search snippet attributed to `support.google.com/youtube/answer/12948449` |
| YouTube — video description (API contract) | no limit stated | n/a | VERIFIED FIRST-HAND (absence confirmed) | `raw.githubusercontent.com/googleapis/google-api-python-client/.../youtube.v3.json` |
| YouTube — community post | — | — | NOT PUBLISHED / NOT FOUND | conflicting secondary figures (1,400 / 1,500 / 5,000 / 7,700+); no public API schema exists either |
| YouTube — community post visible before "Read more" | 288 | unstated | UNVERIFIED | search snippet only |
| Threads — post | 500 | unstated | UNVERIFIED | search snippets citing a reported 2025-09-04 Meta announcement |
| Threads — text attachment | 10,000 | unstated | UNVERIFIED | same search snippets |
| Threads — visible before truncation | — | — | NOT PUBLISHED / NOT FOUND | no source found |
| Pinterest — Pin description | 500 | unstated | UNVERIFIED | search snippets |
| Pinterest — visible before detail view | ~50 | unstated | UNVERIFIED | search snippet, qualified as approximate even there |
| Bluesky — post | 3,000 / 300 | UTF-8 bytes (maxLength) AND grapheme clusters (maxGraphemes), whichever binds first | VERIFIED FIRST-HAND | `raw.githubusercontent.com/bluesky-social/atproto/main/lexicons/app/bsky/feed/post.json` |
| Bluesky — visible before truncation | — | — | NOT PUBLISHED / NOT FOUND | no truncation mechanism found in lexicon or client |
| Mastodon — post (reference-implementation default) | 500 | grapheme clusters | VERIFIED FIRST-HAND | `raw.githubusercontent.com/mastodon/mastodon/main/app/validators/status_length_validator.rb` |
| Mastodon — visible before truncation | — | — | NOT PUBLISHED / NOT FOUND | no figure in server source; client-side visual clamp unconfirmed |

Three platforms — X, Bluesky, Mastodon — publish their base counting rule as inspectable
source, and all three were confirmed first-hand with an exact quote. YouTube's API contract
was also confirmed first-hand, in the negative: no length limit is stated there, and no
public API exists for community posts at all. Every other number in this document — every
Instagram, LinkedIn, Facebook, TikTok, Threads and Pinterest figure, and every
"visible-before-truncation" figure for any platform including X — rests on a WebSearch
summary of a page this session could not open, and is marked UNVERIFIED accordingly. The
studio's rule that a number it cannot cite is not a cap means: ship the seven verified
numbers as caps; for everything else, either omit a hard cap or, if a soft guideline is
shown at all, label it plainly as unverified with its source.

## Second pass, 2026-12-26: the platforms' own pages, opened

**Provenance:** Claude Opus 5.6 · main session with a page-reading subagent · 2026-12-26. It replaces the
verdicts above for Instagram, TikTok and X. "Read" means the page was opened and the words are the page's.

| Where | Limit, in the page's words | Source | Verdict |
|---|---|---|---|
| Instagram caption | "Maximum 2200 characters, 30 hashtags, and 20 @ tags." | developers.facebook.com, IG User Media | read |
| Instagram carousel | "Carousels can have up to 20 total images, videos, or a mix of the two." One caption for the whole; a slide takes none | same, and Content Publishing | read |
| Instagram alt text | "up to 1000 character, for an image"; a single image or a carousel's image; "Reels and stories are not supported" | same | read |
| Instagram reel, story video | 3 seconds to 15 minutes; 3 to 60 seconds | same | read |
| TikTok video caption | "Maximum: 2,200 UTF-16 runes"; hashtags and mentions included | developers.tiktok.com, Direct Post | read |
| TikTok photo post | title "Maximum: 90 UTF-16 runes"; description "Maximum: 4,000 UTF-16 runes"; at most 35 pictures | developers.tiktok.com, Photo Post | read |
| X post | 280, weighted; every emoji counts 2; every link counts 23; attached pictures count 0; counted after NFC | docs.x.com, Counting Characters | read; agrees with `twitter-text` above |
| X alt text | the text's schema has `maxLength: 1000` | docs.x.com, Create media metadata | read |
| X bio | 160 | help.x.com | a search summary of the official page; the page itself answers 403 |
| Instagram bio | 150 | help.instagram.com/728994388226960 | a search summary of the official page, 2026-12-28; the page could not be read |
| TikTok bio | 80 | tiktok.com/support, faq 7096681482017692162 | a search summary of the official page, 2026-12-28 |
| Snapchat Spotlight | a description "can be up to a 160 characters and can include hashtags"; the film 5 to 300 seconds | developers.snap.com, Public Profile API, Asset Management | read |
| Snapchat Stories | a Story sent to a Public Profile takes no description; a Saved Story's title is "Limited to 45 characters" | same | read |

Instagram does not say how it counts a character; the studio counts the ones a reader sees. A picture in its feed
"Must be within a 4:5 to 1.91:1 range" (developers.facebook.com, read). X's own example of an emoji, "Hello, world! 👋", counts 16
(docs.x.com, read), and `twitter-text`'s published cases, 24 counts and 96 addresses, are the studio's tests of its count.

Still without a source of the platform's own: where Instagram and TikTok cut a caption in the feed (125 is a
convention, not a published number), and the length of a Snapchat bio. The lengths of an Instagram and a TikTok bio were
found on 2026-12-28, in the table above; until then this line said that neither had a source.
Snapchat matters here: Saudi Gazette (August 2026) puts it second in the Kingdom after WhatsApp, used by 80.2% of men and
88.2% of women.

**How planning tools show a month** (search summaries, 2026-12-26). Planable has four views of the same posts:
Calendar, Feed (the post as the platform draws it), Grid (Instagram's own three across) and List. An approver
answers on the post itself, and a stretch of days can be sent as one link. The published calendar templates
(Sprout Social, Airtable, Emplifi, Teamwork) agree on platform, format, day and hour, copy, picture or film,
hashtags, alt text, link and state. None of them has a place for the words on each slide of a carousel, or keeps
the words on screen, the words spoken and the caption of a reel apart.

## The shape of a picture

**Provenance:** Claude Opus 5.6 · subagent · 2026-12-28. Two web searches; neither platform's own Help page could be read.

- **Instagram.** Its page for programs says 4:5 to 1.91:1 (read 2026-12-26, above). Since 2025 the app keeps a photo between 1.91:1 and **3:4**, said to be on its Help page; second-hand, from skedsocial.com and superprofile.bio. The studio draws 3:4, since a person posts from the app. Every picture of a carousel is drawn in the first one's shape, as the app does; no page was read that says so.
- **X.** One photo is shown whole between **2:1 and 3:4**, and one outside that is cropped to it; second-hand, from adaptlypost.com and nerdtechy.com.
- **A reel's, a Spotlight's and a TikTok's cover, and a story:** the phone's whole screen, 9:16, as the film is drawn.
