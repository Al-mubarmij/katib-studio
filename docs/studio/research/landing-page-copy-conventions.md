# Landing page copy — what it is made of, and what anyone publishes about its lengths

**Provenance:** claude-sonnet-5 · subagent · 2026-09-05

**Index summary** (moved here verbatim from `INDEX.md` on 2026-09-05, the index's own one-line-per-entry rule, ADR 0154: the index has a byte budget it was about to fail; the shorter row now in the index points here): grounds ADR 0211. The trade's own names for the page's parts, and the disagreement about how many a page needs; and the honest answer on lengths — NOTHING is published, because a landing page is a page the writer controls end to end. Google states there is no fixed length for a snippet and that it may show a title it generated instead of the one written, which is why no search-result row is drawn. Checked 2026-09-05.

This is a DISCOVERY pass on one open question: a landing page as a thing a copywriter
writes and hands over, not as a thing a developer builds. What it is, what parts it has,
what the trade calls those parts, what conventions govern them, and what — if anything —
any destination or standards body publishes about the length or truncation of any part,
including the row it appears as in a search result and what a visitor sees before
scrolling. Out of scope, per the brief: page speed, SEO ranking factors, A/B-testing
statistics, visual/design systems, and building or hosting a page. This is about the
writing.

Method: corpus first (`docs/studio/research/INDEX.md` and the entries it names), then the
web only for what the corpus lacks, following the same tiering
`ad-copy-published-limits.md` and `destination-caps-and-counting.md` use — first-party and
read first-hand; first-party but only transcribed from a page this session could not open;
a community/tooling estimate; or uncited/contradicted. Every claim below is tagged with
its tier at the point it is made.

## 0. What the corpus already has, so it is not re-bought

Three entries touch this question and are cited rather than repeated:

- `copywriting-deliverables-and-tools.md` §1D lists **Landing page** as a real deliverable:
  "Section stack, single-goal" — "One offer, one CTA; matched to ad/awareness stage" —
  tagged [E] against Brafton and Fiverr's service-menu pages, and §2A's "Long Sales-Page
  Editor" archetype names section blocks tagged to Eugene Schwartz's five awareness
  stages plus a framework rail (AIDA/PAS/FAB). Neither source lists the landing page's own
  named parts; that is this pass's job.
- `packaging-metadata-editor-preview.md` and `copywriting-studio-features.md` (Preview
  section) already confirm Yoast SEO's **SERP/search-snippet preview** — a live pane beside
  the title/slug/meta-description fields, desktop and mobile — as the shipped, first-party
  convention for showing how a page renders as a search result row. Cited, not
  re-researched.
- `the-fold-and-scroll-cues.md` already grounds "what a visitor sees before scrolling" at
  the mechanism level: the **illusion of completeness** (Nielsen Norman Group, term coined
  by Bruce Tognazzini in 1998), NN/g's own measurement that 57% of viewing time falls above
  the fold, and NN/g's explicit caution that this is a finding about attention
  distribution, not a hard rule that everything must fit above the fold. That entry is
  about UI generally, not landing-page copy specifically, so this pass adds the
  landing-page-specific conventions on top of it rather than repeating the fold mechanism.

## 1. What a landing page is, in the trade's own terms

**Tier (b) — first-party, but only reachable through a search-engine summary, not read
live.** Direct fetches to `unbounce.com` and `blog.hubspot.com` both failed on 2026-09-05:
`curl` returned `CONNECT tunnel failed, response 403` (the agent proxy's `connect_rejected`
verdict — a policy denial at the tunnel, distinct from the "the page returned an error"
sense of a failure) and the `WebFetch` tool returned `{"error_type":"EGRESS_BLOCKED"}` for
the same domains. Both are the same underlying allowlist block this corpus already
documents for most of the general web (`ad-copy-published-limits.md` §0); `curl` and
`WebFetch` simply report it differently. `WebSearch`, which returns a search engine's own
synthesis rather than the page, is what reached the content below — so everything in this
section is tier (b), not tier (a), even though the pages it draws from are genuinely
first-party.

Unbounce's own glossary, via its title and search-indexed summary, defines a landing page
as a page built for one campaign with "just one single call to action and no website
navigation" — distinct from an ordinary web page, which "typically [has] many goals and
encourage[s] exploration." HubSpot's landing-page glossary entry states the same thing in
its own words, per its own indexed summary: a landing page is "any standalone web page that
a business creates for the purposes of a marketing campaign," and "what makes landing pages
different from other pages on your website is that they're focused on a single, specific
objective."

This single-purpose framing is the trade's load-bearing distinction, and it recurs across
every source this pass could reach: a landing page is not a home page. A home page serves
many audiences and many exits (nav, search, footer links); a landing page is written to
serve one visitor arriving with one expectation, toward one action, usually with the
primary navigation stripped out entirely.

## 2. The named parts, and what the trade calls them

**All tier (b)/(c) for the same reason as §1**: `unbounce.com`, `copyhackers.com`, and
`cxl.com` all returned the same `connect_rejected`/`EGRESS_BLOCKED` failure on direct fetch
attempts on 2026-09-05, so everything below is transcribed from `WebSearch`'s own summaries
of those pages, cross-checked across several independently-run sources
(klientboost.com, involve.me, replo.app, and a GitHub-hosted Claude Skill file, all
corroborating the same list) rather than read on any one publisher's own page. Where a
source's synthesis is corroborated by two or more independent sites, it is called a real,
repeated trade convention; where only one phrase or attribution could be found, that is
said plainly rather than presented as settled.

**A genuinely useful corroborating source, found along the way and worth naming
precisely for what it is:** `github.com/rampstackco/claude-skills`
(`skills/landing-page-copy/SKILL.md`, fetched directly via `raw.githubusercontent.com`,
2026-09-05 — one of the two channels this session's allowlist keeps open) is a
community-published instruction file for an AI coding assistant, not a copywriting trade
publication. It is **tier (c)**, a tooling/community artifact, not a trade authority — but
it is useful precisely because it independently codifies the same parts list this pass
found scattered across search summaries of Unbounce, CXL, and KlientBoost, naming "seven
sections" in one place: Hero (headline, subheadline, primary CTA) — Social proof (early)
— Problem/promise — Solution/mechanism — Proof and detail — Objection handling — Final
CTA. That convergence, one AI-tooling file independently landing on the same shape three
different search-summarized trade sources describe, is itself a finding: it corroborates
the SET of parts without being a citable trade authority for any single one of them.

The parts, and the name each source gives them:

- **Headline (the hero headline).** Every source treats this as the single
  highest-leverage line on the page — the first thing read. The trade's own name for the
  short window in which a headline must land is the **"blink test"** — commonly given as a
  3-to-5-second window in which a visitor decides whether to stay, per HubSpot's and
  several agency blogs' own indexed summaries (tier (c) convergent, not attributable to one
  named originator this pass could pin down — HubSpot's own 2013 post
  ("How to Make Sure Your Website Passes the Dreaded Blink Test") is the oldest instance
  found, but the search summaries did not show it claiming to have coined the term).
- **Subheadline (subhead).** Sits directly under the headline and does one of two jobs the
  trade agrees on: clarify the headline's claim, or add the next-most-important supporting
  fact the headline had no room for, or (per the GitHub skill file's own framing) state the
  **mechanism** behind the headline's promise. Treated as a fixed, always-present hero
  component by some sources (the skill file's three-part hero: headline, subheadline,
  primary CTA) and as optional by others — this pass found genuine disagreement on whether
  the subhead is a required part or the first thing to cut, not a settled rule.
- **Hero section / "above the fold."** The trade uses "the fold" as a name for the visible
  viewport before any scrolling, borrowed directly from the print-newspaper fold — the same
  term `the-fold-and-scroll-cues.md` already grounds. What is specific to a landing page
  (not general UI) is the trade convention that the hero section should contain, together:
  headline, subhead (if used), a primary visual, and the primary CTA — so the single
  action the page exists for is visible without scrolling. Multiple independently-run
  sources agree on this bundling; none of them was read first-hand end to end, so it is
  recorded as a corroborated tier (b)/(c) convention, not a single first-party citation.
- **Call to action (CTA).** The one action button/link the page is built around. Every
  source names "one goal, one CTA" as the landing page's defining structural rule — this is
  the same finding `copywriting-deliverables-and-tools.md` §1D already logged
  ("single-goal... one offer, one CTA"). Sources agree the primary CTA is typically
  repeated at the top and again at the bottom of a longer page; this pass did not find a
  first-party source formally naming a distinct "secondary CTA" category, so that
  distinction — real in practice (a "Learn more" beside a "Buy now") — is recorded as
  observed practice, not as a term the trade has agreed to.
- **Body copy / value proposition block.** The section(s) explaining what the offer is and
  why it matters, usually organized around **benefits, not features** — trade shorthand for
  "what the reader gets" versus "what the product has," and, per the GitHub skill file's
  own "failure mode" framing, the most commonly named mistake in the whole trade
  ("listing features without translating to outcomes"). This features-vs-benefits
  distinction is one of the oldest and most repeated pieces of copywriting doctrine found
  in every source this pass touched; it is treated as settled trade convention rather than
  attributed to any one named source, because no source claims to have originated it.
- **Social proof.** Testimonials, logos, review counts, case-study snippets, star ratings —
  named identically across every source as "social proof." This pass did not independently
  verify the term's attribution to Robert Cialdini's *Influence* (1984); that attribution
  is widely repeated in marketing writing generally but confirming it against a first-party
  or scholarly source is outside this pass's scope (it would be a psychology-history claim,
  not a landing-page-copy convention) and is not asserted here as verified.
- **Problem / promise.** Named explicitly as its own section by the GitHub skill file
  (state the visitor's problem in their own language, before selling) and corroborated as
  a real, separate step — distinct from the solution section — by the search-summarized
  KlientBoost structure ("Problem/Promise section" then "Solution section" as two different
  named blocks in sequence).
- **Objection handling / FAQ.** A block, often literally styled as an FAQ, addressing the
  reasons a visitor might hesitate (price, time, trust, risk, comparison, implementation —
  the six objection types the GitHub skill file itself enumerates) before the final CTA.
  Named "objection handling" in sales-page-formula sources and simply "FAQ" in more
  template-driven ones — the same underlying job under two names.
- **Risk reversal.** Guarantee language, free-trial terms, refund policy — a named,
  recurring block distinct from the FAQ in sources that separate the two, folded into the
  FAQ in sources that do not (the GitHub skill file lists it as one of several "handling
  formats" under objection handling rather than as its own section). Not universal; treated
  by some sources as an optional addition for higher-commitment offers only. One
  search-summarized source attributed a specific "32% conversion lift" to guarantees, citing
  "a 2025 CXL Institute conversion study" — this pass could not verify that study exists or
  reach it first-hand, so the number is recorded here as **uncited (tier d)** and is not
  repeated as a fact; it is named only so a later session does not treat it as established
  if it resurfaces.
- **Footer / final CTA.** A closing restatement of the offer and the primary action,
  frequently the same CTA repeated rather than a new one, with friction removed ("no credit
  card required") rather than a new offer introduced. Consistent across every source
  checked.

**The disagreement worth stating plainly:** sources do not agree on how many of these
blocks a landing page must have, or in what order beyond "headline first, CTA
everywhere." Some (short-form, single-offer templates) compress hero + CTA + one proof
block into a very short page; the sales-letter tradition (Schwartz's awareness ladder,
already in this studio's own corpus via `copywriting-deliverables-and-tools.md`) stacks
many more named sections in sequence. This pass did not find one canonical ordered list
that the whole trade defers to — only a recurring SET of named parts assembled in
different combinations depending on offer complexity and, per multiple sources, **traffic
temperature** (see §4) — how "warm" or informed the visitor already is when they arrive,
tying back to Schwartz's awareness stages already in the corpus. A search for a term like
"leaky landing page" (guessing the trade might name a page with too many exits, the way
this pass's own brief warned against pre-loading expected findings) turned up no such
fixed term — sources describe the problem (navigation and multiple CTAs causing
"conversion leaks" or "choice paralysis") without converging on one name for it. Recorded
as an absence, not papered over.

## 3. What is published about lengths, limits, or truncation

This is the section the brief asks about most directly, and the honest answer is short:
**almost nothing is published about the landing page's own on-page copy lengths** (the
headline, the subhead, the body). No first-party source this pass reached, or found
credibly transcribed, states a character or word limit for a landing-page headline,
subhead, or body copy — because, unlike an ad slot or a tweet, the landing page is a page
the writer controls end to end; there is no platform enforcing a field limit. What IS
published, by a standards body and by search engines, concerns two different things: the
row the page appears as in a search result, and the meta description tag that
often feeds that row. Both are outside the landing page's visible body copy but inside
what a visitor sees before ever reaching it.

### 3a. The search-result row (the SERP snippet) — title tag

**This is the finding the brief specifically asks about, and it contains the flagged
disagreement, now with Google's own words behind it.** The commonly repeated rule, found
via search summaries citing Moz, Yoast, and dozens of SEO blogs, is that a page title
should be "50–60 characters" or "under 600 pixels" to avoid truncation in Google's search
results. This number is **tier (c) — a converged community/tooling estimate, not a number
Google itself publishes as a limit.**

Every direct fetch to `developers.google.com` failed on 2026-09-05 (`EGRESS_BLOCKED` via
`WebFetch`; `connect_rejected`/403 via `curl`), the same allowlist failure
`destination-caps-and-counting.md` and `ad-copy-published-limits.md` already recorded for
Google generally. `WebSearch`, however, surfaced Google's own page title
(`developers.google.com/search/blog/2021/08/update-to-generating-page-titles`) and its
own reasoning, quoted from the search engine's summary of that post (**tier (b)**: a
first-party Google statement, reached only through a search summary of the page, not the
page itself): *"HTML title tags don't always describe a page well"* is Google's own stated
reason for a 2021 system change under which Google's search results title is **not always
the page's own `<title>` tag** — it can be generated from the page's headings, prominent
text, or anchor text instead, when Google's system judges the actual title tag unhelpful
(stuffed with keywords, boilerplate, or absent). This is the single most load-bearing fact
in this section: **there is no fixed character limit to describe, because the row a
visitor sees may not even be the text the writer wrote.** Google's own guidance (per
Search Engine Journal's reporting on Google's Danny Sullivan, tier (c)/(d), search-summary
only — this specific attribution could not be verified against Google's own primary
statement directly) states plainly that despite the system, "the official guidance remains
that site owners should focus on creating great HTML title tags" — Google does not tell a
writer to write short; it asks for a title that describes the page well and lets its own
system decide what to show.

**On the truncation mechanism itself**, independently corroborated across Search Engine
Journal, Zyppy, and several SEO-tool vendors (tier (c), consistent secondary reporting):
Google does not truncate by character count at all. It renders the title in a proportional
font and cuts it by **pixel width** — commonly reported as roughly 600px on desktop and a
narrower 480–520px on mobile, though this pass found no first-party Google page stating
these exact pixel figures either; they are themselves a secondary-source measurement, not
a quoted platform limit. This is why "60 characters" is unreliable in either direction: a
title full of narrow letters (i, l, t) can run longer than 60 characters and still fit; one
full of wide capitals (W, M) can truncate well under it.

**State the disagreement plainly, per the brief's instruction:** the widely repeated
"50–60 characters" rule has no first-party numeric citation this pass could locate or
verify as Google's own stated limit, and the premise underneath it (a fixed cutoff at all)
is itself in tension with two separate facts Google has stated about itself: it truncates
by rendered pixel width, not character count, AND it may generate a different title
altogether from the page's own text, which no character count anticipates.

### 3b. The meta description tag

The same pattern holds, and here `WebSearch` surfaced language that reads as a close
paraphrase of Google's own documentation page (`developers.google.com/search/docs/
appearance/snippet`), reported consistently across two independent search queries run for
this pass (tier (b): first-party content, reached only via search summary, not the live
page): **"There is no fixed length for snippets. Length varies based on what our systems
deem to be most useful."** A second, consistent search-summary rendering states it as:
*"There's no limit on how long a meta description can be, but the search result snippets
are truncated as needed, typically to fit the device width."* Both point at the same
underlying fact as §3a: Google does not enforce or publish a character count on this
field either, and truncates by rendered width, not by a character index. The "150–160
character" convention is tier (c): a tooling/SEO-blog convergence — Moz's and Yoast's own
plugins enforce counters at figures in this range, which is a plausible reason the number
is so widely repeated regardless of Google's own stated position, though this pass did not
verify that causal claim directly.

Google has also, per Search Engine Journal's historical reporting (tier (c)/(d), not
independently verified against Google's own post this pass), changed the DISPLAYED
snippet length more than once — expanding it to roughly 320 characters in 2017 and then
walking part of that back — which is itself evidence against treating any single number as
a stable platform rule: the number the tooling industry converges on has moved before and
could move again, because it was never Google's own published limit to begin with. This is
functionally the same shape `destination-caps-and-counting.md` already found for YouTube's
own posture gap: a destination that states no number, with an entire industry filling the
silence with its own convention and later generations treating the convention as if it
were the platform's rule.

### 3c. What a visitor sees before scrolling

Already grounded, and not landing-page-specific: `the-fold-and-scroll-cues.md`'s NN/g
citations (the illusion of completeness, the 57% figure, the "peeking content" remedy)
apply to a landing page exactly as they apply to any other page — this pass found no
landing-page-specific standard or number beyond what that entry already states, and no
first-party source that publishes a "the hero must be under N pixels" rule. The trade
convention named in §2 above (hero section = headline + subhead + visual + primary CTA,
all visible without scrolling) is a STRUCTURAL convention about what belongs there, not a
published LENGTH limit on how much copy the hero block may contain.

### 3d. Other lengths checked and found unpublished

- **CTA button copy.** No source, first-party or otherwise, publishes a character limit
  for a CTA button's text. The trade convention (found across Copyhackers/CXL-adjacent
  sources, tier (c)) is "2–5 words," stated as craft advice for scannability, not as any
  platform's enforced limit — there is no platform here at all; the button is the writer's
  own HTML.
- **Open Graph / social-share card title and description**, the fields that determine how
  a landing page's link looks when shared on Facebook, X, or LinkedIn (already named in
  `copywriting-studio-features.md`'s Preview section as the Facebook Sharing
  Debugger/X Card Validator/LinkedIn Post Inspector family). This pass checked whether any
  of the three platforms publishes a character limit for `og:title` or `og:description`
  and found the same pattern as the SERP snippet: widely repeated numbers (~60/~65
  characters for `og:title`, ~155/~200 for `og:description`) circulate across
  marketing-tooling blogs, but this pass could not reach a first-party Facebook, X, or
  LinkedIn developer page stating either number directly (developers.facebook.com and
  Meta's own Sharing Debugger documentation pages were not reachable given this session's
  allowlist; the same `EGRESS_BLOCKED` pattern `ad-copy-published-limits.md` already
  recorded for Meta's other surfaces). Recorded as an open question a session with working
  egress should close, not as a confirmed cap — the same honest gap this studio's own
  Meta-ads finding already models.

## 4. Found along the way

- **"Traffic temperature."** A term used across several sales-page and landing-page
  sources (tier (c), repeated but not attributed to one originator this pass could pin
  down) for how informed/motivated a visitor already is on arrival — cold (never heard of
  the offer), warm (knows the problem, not the solution), hot (ready to buy). It maps
  directly onto Eugene Schwartz's five-stage awareness ladder already in this studio's
  corpus (`copywriting-deliverables-and-tools.md`), and the trade uses it specifically to
  justify why one landing page's part-list and length differ from another's: a hot-traffic
  page (an existing customer clicking a renewal email) can be very short; a cold-traffic
  page (a stranger from a cold ad) is argued to need the fuller stack of proof/FAQ/risk-
  reversal blocks before asking for the CTA.
- **Dynamic Text Replacement is a landing-page-specific mechanism, not a general one.**
  Already fully grounded in `copywriting-studio-features.md`'s Preview section (Unbounce
  and Instapage both swap headline/subhead/CTA copy to match the exact search query, ad, or
  UTM parameter the visitor arrived from) — surfaced again here because it directly touches
  the hero block named in §2: the headline and subhead are, in real shipped landing-page
  tools, sometimes authored as SEVERAL keyed variants rather than one fixed line, which is
  a structural fact about the deliverable this pass's own §2 parts-list would otherwise
  imply is always singular.
- **A one-CTA rule with no single agreed name for its violation.** This pass went looking
  for a named trade term (guessing "leaky page" or similar) for a landing page that leaks
  attention through ordinary site navigation or competing CTAs, precisely because the
  brief warns against pre-loading expected findings — and found none. The problem is
  described consistently (navigation and multiple CTAs cause "conversion leaks" or "choice
  paralysis") but no source converged on one fixed name for it the way "social proof" or
  "the fold" are fixed names. Recorded as an honest absence of a term, not assumed to exist
  and left uncited.
- **Search Engine Land and Search Engine Journal** (both search-summary only, tier (d))
  are repeatedly cited by other secondary sources as having independently measured actual
  SERP truncation against real rendered pixel widths rather than a fixed character count,
  producing the "600 pixels" figure some sources cite instead of a character count. This
  pass could not verify either publication's own page directly (both blocked under the
  same allowlist pattern), so this is recorded as a lead for a future session with working
  egress, not as a verified finding.

## 5. What could not be established

- **The exact current wording of Google's title-link and snippet documentation, read
  first-hand.** `WebSearch` surfaced what reads as Google's own sentences (§3a, §3b) —
  including the specific line "There is no fixed length for snippets. Length varies based
  on what our systems deem to be most useful" — but every direct fetch attempt to
  `developers.google.com/search/docs/appearance/title-link` and `.../appearance/snippet`
  returned `EGRESS_BLOCKED` (`WebFetch`) or a 403 at the connect tunnel (`curl`) on
  2026-09-05. So the CONCLUSION (Google states no fixed length and truncates dynamically)
  is corroborated across independent search queries and is treated as tier (b), not
  invented — but the precise current sentence, its surrounding context, and whether a
  rule-of-thumb figure sits anywhere else on either page could not be confirmed by reading
  the page. A session with working egress should fetch both pages directly and upgrade
  this to tier (a).
- Whether Bing publishes a different title/snippet length convention than the
  community-repeated Google numbers. Not checked this pass; out of the two egress-open
  first-party channels (raw.githubusercontent.com, registry.npmjs.org), Bing's search
  documentation is not published as source in a public GitHub repo the way Microsoft
  Advertising's is, so this would need a working general-web fetch.
- Whether Facebook, X, or LinkedIn publish a character limit for `og:title` or
  `og:description` in their own developer documentation — attempted, blocked (§3d).
- One single canonical ordered list of landing-page sections that the trade as a whole
  defers to. This pass found a recurring SET of named parts (§2) assembled differently by
  different sources and offer types, and states that as the honest finding rather than
  presenting any one source's ordering as the standard.
- Whether CXL's or Copyhackers' own pages state anything more precise than what this pass
  could recover via search-indexed fragments — both sites' direct article URLs returned
  `EGRESS_BLOCKED` on repeated attempts on 2026-09-05, so everything attributed to them
  above is tier (b)/(c), transcribed from what search summaries surfaced, not read
  first-hand on the publisher's own page. A session with working egress to
  `copyhackers.com` and `cxl.com` should re-fetch their landing-page-anatomy posts
  directly and upgrade these findings to tier (a) where the text confirms.

**Addendum, 2026-12-25 (Opus 5.6, subagent):** the first and third points above are answered.
Google's two pages were read first-hand and state no limit on either length, and Meta's,
WhatsApp's and LinkedIn's pages were read for the shared link; WhatsApp alone publishes a
number of lines. The wording and the links are in
[web-page-first-screen-and-ways-in.md](web-page-first-screen-and-ways-in.md) §1 and §2.

## Addendum, 2026-12-30: the words of a page that stand outside it

**Provenance:** claude-opus-5-6 · subagent (C9-14, ADR 0259 point 11) · 2026-12-30, each page read that day.

- **Google Search Central, Influencing title links** (developers.google.com/search/docs/appearance/title-link): there is no limit on how long a `<title>` may be; the title link is cut in the results where needed, typically to fit the width of the device. Google may show a title it made from elsewhere on the page.
- **Google Search Central, Control your snippets** (developers.google.com/search/docs/appearance/snippet): the same of a meta description: no limit, cut where needed, typically to the device's width. A snippet is made mainly from the page's own words, and from the description where that says it better.
- **The Open Graph protocol** (ogp.me): `og:title`, the title as it should appear in the graph; `og:description`, one or two sentences; `og:image`; `og:image:alt`, a description of what is in the picture, "not a caption". No lengths.
- **Shopify Help, search engine listing preview**: a page's "Page title" and "Description", drawn as a result under "Search engine listing preview". Its form stops at 70 and 160 characters, a limit of that form and of no search.
- **Yoast, social previews** (yoast.com/features/social-previews) and its editor's fields: SEO title, Meta description, Social title, Social description. Where a social field is empty the search one stands there.
- **Arabic:** «الوصف التعريفي» is the meta description in Yoast's Arabic and on Arabic trade pages; an SEO title is named with the Latin letters (Yoast: «عنوان ت.م.ب (SEO)»); «النص البديل» is alt text everywhere. Yoast's «اللقب الاجتماعي» for a social title reads as a machine's work and is not used: Arabic pages speak of «عنوان المشاركة». The studio names an Arabic part in Arabic letters, so the SEO title is «عنوان الصفحة», as Zid and Salla name it (`arabic-campaign-document-parts.md` §3).

**What follows.** No part has a number to be held to, and a result and a card can be drawn all the same: the browser cuts the words where the line ends, as Google says it does. The computer's row is measured at 600 px, a trade convention that Google does not publish.
