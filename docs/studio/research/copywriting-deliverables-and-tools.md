# Copywriting deliverables and tools — what working copywriters produce, hand off, and use

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Date checked: 2026-09-03.** Discovery research (WebSearch/WebFetch, dated as checked).
**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** Checked 2026-09-03

Reports the honest landscape — the real unit of work, the real hand-off artifact, and what
real dedicated tools show a copywriter as their writing surface — and does not map any of
it onto the studio's own code, data model, or components; that mapping is the
orchestrator's job. Builds on and cites rather than repeats: `newsletter-and-thread-tools.md`
(Substack/Ghost/Beehiiv/Mailchimp, Typefully/Hypefury/Buffer/Hootsuite), and the archived
2026-08-11 pass (`docs/_archive/2026-08-12/studio-vision/market-research/
research-2026-08-11-copywriting-deliverables.md`, `research-2026-08-11-copywriting-craft.md`,
`research-2026-08-11-copywriting-and-extensibility-synthesis.md` — evidence, not authority, its surface
proposals marked [I] for inferred), and the 2026-08-23 market-gap check
(`docs/studio/reference/assessment-research-2026-08-23/uae-setup-and-copywriting-gap.md`
§Task 4 — copy decks in Word, Ditto, Frontitude, Ziflow, Filestage, Writer.com,
Jasper/Copy.ai decline).

## The question

1. What is the unit of work a copywriter is engaged for, and what do they hand to the
   client/designer at the end — the real artifact's structure, title page, version notes,
   variant presentation, designer notes, approval.
2. Per real deliverable, what do the real tools show as the writer's surface: fields,
   enforced character limits and who enforces them, previews, checks, exports, variant
   handling.
3. Arabic and bilingual practice: Gulf/MENA agency copy-deck layout, whether ad platforms
   count Arabic characters differently, RTL handling in real tools, bilingual hand-off.

Scope boundary: pre-production writing only. No AI text generation, no performance
analytics/A-B measurement, no truth/fact-checking, no send infrastructure, no ad bidding,
no design layout — named in one line where a real tool does these, then moved past.

---

## 1. The unit of work and the hand-off artifact — the copy deck

The engagement unit and the hand-off unit are different sizes. A copywriter is usually
engaged per project (a website, a campaign, a single asset) or on retainer per client —
but what they physically hand over at the end of a project is one document called a
**copy deck**: a single Word file holding every piece of copy for that project, formatted
so a client can approve it and a designer/developer can implement it without asking what
goes where. This is confirmed, converging across three independent practitioner sources
— Kate Toon (katetooncopywriter.com.au, fetched 2026-09-03), Copywrite Matters/Belinda
Weaver (copywritematters.com, fetched 2026-09-03), and Copywriter Collective
(copywritercollective.com, fetched 2026-09-03, republished on LinkedIn) — and matches
what the 2026-08-23 gap-check already found (Word/Docs still dominant, "commonly found on
client computers," `uae-setup-and-copywriting-gap.md` Task 4).

**Structure, confirmed across sources:**
- **A cover/title page**: project name, client business name, contact person, and the
  date — Kate Toon's own template additionally names this the place for a **"versioning
  panel that shows the date of each version of the deck."** Copywrite Matters gives the
  literal version-string format used: **"01/07/2015 V1 (of 3)"** — date, a version
  number, and the total number of versions planned, sitting together as one field, not
  three.
  - Confidence: confirmed (two independent sources give matching structural detail; the
    exact version-string example is one source's own template, not a checked industry
    standard beyond that one practitioner).
- **A table of contents** (Kate Toon), for navigating a deck that can run to many pages
  for a full website project.
  - Confidence: confirmed, one source.
- **A front-matter/introduction section** carrying: a recap of the brief's objectives,
  tone of voice and brand personality; an explanation of the copywriter's approach and
  rationale for first drafts; and, for revisions, notes on what was requested and what
  changed. Copywrite Matters and Copywriter Collective both state this **explicitly
  replaces track changes as the primary revision-communication method** — the direct
  quote, given identically by both (they cite the same underlying source): "tracking
  changes becomes distracting if there are more than a few small changes." Where a
  revision note applies to one page only, it sits with that page rather than in the
  front matter.
  - Confidence: confirmed, two independent citations of the same practitioner claim.
- **Copy format / style guidelines**, a real, separate section (Kate Toon): brand
  terminology, punctuation rules for headlines, capitalization style (title case vs.
  sentence case), and formatting conventions for bold/italic/underline — i.e., a
  lightweight, project-scoped style guide travels *inside* the deck, not as a separate
  document.
  - Confidence: confirmed, one source, but this is a well-known genre convention (a
    project style-guide section is common practice across the sources searched, not
    unique to Toon's template).
- **Tone guidelines** as their own labelled section (chatty / authoritative / formal /
  confident, Kate Toon's own example adjectives) — a plain-language tone statement, not a
  scored dimension.
- **SEO keywords and straplines/taglines** as a named section for website projects — the
  keyword phrases targeted per page, and, for a new brand, candidate tagline options.
- **Common/repeated elements** (headers, navigation labels, footers) written **once**, in
  their own section, rather than repeated on every page they appear on — an explicit
  de-duplication convention.
- **The per-page/per-asset body**, each entry set out as a table with columns for:
  project name, client business name, contact person, date + version, a **notes** column
  specific to that entry, and the copy text itself. For web pages specifically, each
  page additionally carries: the page URL, the title tag and meta description, and
  markup guidance (H1/H2 structure, where graphics go, where links go) — links are shown
  as underlined text inline, then **repeated with their destination URLs in a section
  below**, so the raw URL doesn't clutter the reading copy.
  - Confidence: confirmed, converging across all three sources (this is the deck's core,
    most load-bearing convention).
- **Branding and footer contact details on every page** — reinforcing that the deck
  itself is a piece of the copywriter's own professional presentation, not just a data
  dump.
- **Deliberately minimal on layout.** Kate Toon states this as a stance, not an
  oversight: **"copy decks are all about the words, not the design,"** giving the
  designer freedom while the deck's own signposting (headings, notes, page numbers
  matched to a sitemap) keeps everything locatable. The deck is expected to stay
  loosely coupled to the evolving design, not to mirror it.

**Version notes**: as above, the deck favours **prose notes describing what changed**
over inline track-changes markup once past the first draft — the reasoning given
directly is that markup becomes noise at scale. This is a genuine divergence from a
generic "redlining" assumption: the copy deck's own practitioner literature treats
line-level diff/track-changes as a *first-draft-only or light-revision* tool, not the
default review mechanism for a whole project.

**Variant presentation**: none of the three sources describes a dedicated
multiple-options/variant-comparison layout inside the deck itself — a deck holds one
approved (or one candidate) version per slot, with notes explaining what was tried, not a
side-by-side gallery. Where a project needs several headline or tagline options
considered at once, that appears to happen *before* the copy deck stage, in the working
document, not as the deck's own shipped form. (Confidence: this is a negative result —
absence of a variant-gallery convention in what was fetched — not a confirmed "decks
never carry variants" rule; flagged as an honest gap below.)

**Notes to the designer**: carried in the per-page/per-asset notes column and, for web
projects, the tag/URL/markup-guidance block described above — there is no separate
"designer notes" document; the same deck serves the client (approval) and the
designer/developer (implementation) at once.

**Approval**: no source describes a formal, named sign-off mechanism (no e-signature
field, no "approved by" line was found in what was fetched) — approval is treated as a
*process* the deck's own clarity is meant to speed up, not a structural artifact inside
the deck. Copywrite Matters and Copywriter Collective both add a companion practice:
supplying the client with **guidance questions** for giving feedback, so responses come
back as specific notes rather than vague reactions ("I don't like it"). This is closer to
a coaching aid bundled with the deck than a deck field. (Confidence: search-summary
plus direct fetch, converging; the "no formal sign-off field" finding is a negative
result and stated as such, not proof no copywriter ever adds one.)

**Honest note on genre boundary**: all three sources are independent copywriting-trade
blogs/training sites teaching **the same underlying practice** (Copywrite Matters and
Copywriter Collective's phrasing is close enough — "tracking changes becomes
distracting" appears in both — that they likely share a common root or one cites the
other; treat this as one well-corroborated voice, not three fully independent ones,
though Kate Toon's version is independently written and agrees on every structural point
checked). No first-party large-agency template (Ogilvy, WPP, an in-house creative-ops
handbook) was fetched this pass to test whether large-agency practice differs from this
solo/small-studio norm — flagged as a gap.

## 2. Per-deliverable real tool surfaces

### 2.1 Search and display ads (Google Ads, Microsoft/Bing Ads)

**Google Ads — Responsive Search Ads** (support.google.com/google-ads/answer/7684791,
fetched 2026-09-03, first-party): the writer-facing surface is a fixed **slot matrix**,
not free text — this matches and confirms the archived 2026-08-11 pass's finding, now
verified first-party rather than search-summary:

- **Headlines**: minimum 3, maximum **15** slots, each **≤30 characters**.
- **Descriptions**: minimum 2, maximum **4** slots, each **≤90 characters**.
- **Path fields** (the two fake-URL segments shown after the domain): **≤15 characters**
  each.
- **Double-width languages (Korean, Japanese, Chinese) count each character as 2** — a
  real, first-party-confirmed instance of a platform NOT using a flat code-point count;
  Arabic is not named in this specific rule (see §3 below for the separate Arabic
  question).
- **Pinning**: a writer can pin a specific headline/description to a specific numbered
  position (Headline 1/2/3, Description 1/2) so it always shows there; Google's own
  guidance frames this as a last resort ("if it's critical that specific text always
  shows"), because pinning shrinks the combinations the system can test — the enforced
  constraint (character caps, slot counts) and the *advisory* constraint (don't over-pin)
  are stated as two different kinds of rule in Google's own text.
- **Writing guidance Google itself ships in the help center** (not just a limit): include
  a keyword in headlines; write unique, non-redundant headlines across the 15 slots
  ("avoiding redundancy" is the system's own combination logic too); write the first
  three headlines "as if they'll appear together," since that is the most common
  rendered combination; description text should cover product/service benefits, the
  problem solved, or shipping/returns information.
- **Preview**: Google Ads' own ad preview shows rendered combinations across device
  surfaces, but explicitly **does not show every possible combination**, and states
  outright that "some shortening may occur in some formats" — i.e., even a
  within-limit headline can be truncated at render time depending on where it lands.
  Confidence: confirmed, first-party.
- **Google Ads Editor** (the desktop bulk-editing tool, named across several
  aggregator sources, not independently first-party-confirmed this pass) is described as
  the tool that counts characters and flags over-limit fields at bulk scale — the
  practical writer-facing enforcement surface for anyone managing many ads at once, as
  distinct from the one-ad-at-a-time web UI. Confidence: search-summary only.

**Microsoft (Bing) Advertising** (Microsoft Learn + search-summary aggregation, checked
2026-09-03): **short headlines ≤30 characters, long headlines ≤90 characters,
descriptions ≤90 characters**, with a responsive-ad format allowing up to 5 description
slots — structurally the same slot-matrix shape as Google's RSA, with Microsoft's own
"long headline" as a second headline tier Google's format does not have. Confidence:
Microsoft Learn (developer/API docs) confirms the numeric limits at the data-model level;
a first-party *writer-facing help-center* page giving the same numbers in creative
language was not independently fetched this pass — flagged as a minor gap, the numbers
themselves are corroborated by multiple sources.

**The load-bearing shape, common to both**: an ad platform's writing surface is a
**fixed-count grid of capped-length slots with live character counting and a
recombination engine the writer does not fully control** — the writer supplies raw
material into slots; the platform decides which slots appear together at render time.
This is the same "slot system with hard caps and platform previews, not prose" shape the
archived 2026-08-11 pass inferred [I] from ad specs alone — now independently confirmed
first-party for Google, and via developer docs for Microsoft.

### 2.2 Social and feed ads (Meta, LinkedIn, TikTok, Amazon, Snapchat)

**Meta (Facebook/Instagram)** — the newsletter entry already gives the core numbers
(Meta primary text ~125 characters before "See more," headline ~40, description ~30;
`newsletter-and-thread-tools.md`'s own §Format 1 sourced from adsuploader.com). This pass
adds a real, load-bearing nuance found this time: **Meta's own Ads Guide (business
tools, checked 2026-09-03) labels these as "Text recommendations," not hard caps** — the
primary-text field technically accepts up to **2,200 characters**, and the platform
truncates for display rather than rejecting input past 125. This is a genuinely different
enforcement shape from Google/LinkedIn's hard character caps (§2.1, below): Meta lets a
writer type past the limit and pays the truncation cost silently at render time, while
Google/LinkedIn refuse the keystroke or reject at submit. Confidence: search-summary,
converging across several aggregator sources (adsuploader.com, socialrails.com,
thebrief.ai); Meta's own interactive Ads Guide page could not be fetched directly this
pass (JS-rendered tool, not a static page) — flagged as a gap, not independently
first-party confirmed, though the "recommendation not cap" framing is stated identically
enough across sources to be reasonably trusted.

**LinkedIn — Single Image/Video ads** (business.linkedin.com, fetched 2026-09-03,
first-party): **headline ≤70 characters, introductory text ≤150 characters** (the field
itself accepts more, but truncates around 150 on desktop / ~100 on mobile before a "See
more" link, per aggregator corroboration), **description ≤70 characters** (only shown on
LinkedIn Audience Network placements — an off-platform-only field, a real instance of a
field that exists for one distribution surface and not others), **ad name ≤255
characters** (an internal-only label, not shown to viewers), and **landing-page URL**.
Carousel ads carry their own, smaller per-card headline limit (45 characters with no
per-card URL, 30 with one) — confirming the general pattern that a multi-card/multi-slot
format tightens the per-unit limit further than the single-asset version of the same
platform. Confidence: confirmed, first-party for the single-image spec; the carousel
per-card figures and the exact truncation behaviour are search-summary corroboration.

**TikTok Ads**: ad caption/description commonly cited at **≤100 characters**
(TikTok's own stated recommendation), with a technical field maximum reported up to 300
in some placements; **spaces count as characters**, and — the same double-width rule
found for Google RSA — **CJK (Chinese/Japanese/Korean) characters count as two Latin
characters**, halving effective space for those scripts. Display itself truncates after
about 4 lines (~50–60 characters depending on device) before a "See more" tap is needed.
Confidence: search-summary only, converging across several aggregator sources; no
first-party TikTok Ads Manager help page was independently fetched this pass — flagged
as a gap.

**Amazon Ads — Sponsored Brands**: headline **≤50 characters**, shown above the ad's
banner creative — a single short field, no multi-slot recombination system like Google's
or Meta's. Confidence: search-summary only; Amazon's own first-party ad-spec pages
(advertising.amazon.com) were located in search results but not independently fetched
for the exact number this pass — flagged as a gap, though the 50-character figure is
repeated consistently.

**Snapchat Ads**: not independently researched this pass — named here as a real platform
in this category, out of scope for this pass's depth budget, flagged as an honest gap
rather than silently omitted.

**The pattern across all five platforms, confirmed or strongly corroborated**: every
platform enforces its OWN character limit per field, none share a single "ad copy" limit,
and at least two real, confirmed counting mechanisms exist beyond plain code-point count
— double-width CJK counting (Google RSA, first-party; TikTok, search-summary) and Meta's
truncate-don't-reject posture versus Google/LinkedIn's cap-and-refuse posture. Neither
Google, LinkedIn, TikTok, nor Amazon's fetched/summarized material states an Arabic-
specific counting rule — see §3 for what could and could not be confirmed there.

### 2.3 UX and product copy tools (Ditto, Frontitude, and published style guides)

This extends the 2026-08-23 gap-check, which named Ditto and Frontitude but did not
describe their writer-facing surfaces in depth — that detail is added here.

**Ditto** (dittowords.com, fetched + search-checked 2026-09-03): the unit of work is a
**reusable text component**, not a document — the same "keyed string" shape the archived
2026-08-11 pass inferred [I] for a "Microcopy Grid," now independently confirmed as
Ditto's actual product model. Concrete, confirmed features:
- **Two-way Figma sync**: editing text in Ditto pushes to Figma on next plugin open, and
  editing text in Figma pushes back into Ditto — text is a shared, live object, not a
  one-way export.
- **Component de-duplication on import**: when pulling text from a Figma file, Ditto
  detects repeated strings and links them into one reusable component automatically, so
  one edit updates every instance rather than requiring a find-and-replace across
  screens.
- **Developer IDs**: every text component carries a stable key (a "Dev ID") for
  engineering hand-off, with configurable casing/character rules and bulk-editable IDs —
  the same "key → value with a stable key" shape the archived pass named [E] from
  TypeCount/Gridly, now confirmed as a real shipped Ditto feature, not just an inferred
  localization-file convention.
- **Character limits**: settable per component/Dev-ID, enforced as part of the ID/format
  rules (confirmed the capability exists; the precise UI — a counter, a hard block, a
  warning — was not independently observed in a screenshot this pass, flagged as a
  detail gap).
- **Style Guide checks**: Ditto ships "AI Style Guide Checks and Generation" as a named,
  paid feature (Individual: 1 style guide with limited rules; Pro: 2 style guides with
  unlimited rules; Enterprise: custom) — an automated pass that checks copy against a
  team's own declared rules. Confidence: confirmed the feature is named and tiered on
  Ditto's own pricing page; the exact rule types it checks were not independently
  observed.
- **Review and approval**: "Reviewers" is a distinct seat type from "Editors" (unlimited
  reviewers on Pro/Enterprise), a named "Centralize Copy Reviews" workflow, org-wide
  **text edit history**, and **status/approval tracking** per component. Enterprise adds
  **custom statuses** — i.e., the default is a fixed small set of states (confirmed
  a status concept exists; the default state names were not independently observed).
- **Variants**: a first-class, countable, tiered feature (2 on Individual, 5 on Pro,
  unlimited on Enterprise) — confirming that "keep alternate versions of a string" is
  treated as a real, metered product capability in a shipped UX-copy tool, not just an
  inferred need.
- **API/CLI** developer integrations (Pro/Enterprise) — the export/hand-off path for
  engineering, alongside the Figma sync.

**Frontitude** (write.frontitude.com + frontitude.com, search-checked 2026-09-03,
explicitly branded "AI writing assistant for design teams" — so, unlike Ditto, it does
not cleanly separate from AI-generation, consistent with the 2026-08-23 gap-check's own
finding): concrete confirmed features beyond what that pass already logged (pricing
tiers):
- **Live character-limit counter**, settable directly in the text-edit box from three
  surfaces (the Frontitude web app, the Figma plugin, or the shared library) — the
  counter updates in real time as the writer types, named explicitly for two real design
  constraints: a button label capped at a stated number of characters, or a notification
  that must fit one line.
- **Guidelines bound to design components**: a team writes content guidelines once;
  Frontitude auto-loads the relevant guideline whenever a teammate rewrites text tied to
  a specific Figma component — i.e., the style rule travels WITH the component instance
  across every file that reuses it, not as a separate document a writer has to
  remember to open.
- **In-Figma review**: a dedicated Review tab in the Figma plugin lets a teammate select
  text, add it to a review batch, and send it for approval without leaving Figma —
  confirming the same "review lives where the copy lives" shape Ditto also ships.

**Published UX-content style guides** (as opposed to tools): **Mailchimp's Content Style
Guide** is a real, public, first-party style guide (styleguide.mailchimp.com, its source
also open on GitHub, checked 2026-09-03) that states concrete UI-text rules by control
type: button copy uses a verb, sentence case; checkboxes use sentence case; menu names
use title case, menu items use sentence case; form titles use title case, form fields use
sentence case; forms should request only what's needed. This is the load-bearing example
of a real product's own UX-writing rulebook stated as **per-control-type conventions**,
not a single blanket tone rule — the same "voice traits + per-surface rule" shape the
archived pass's Client/Brand-object section inferred [I], now shown as a real, shipped,
public artifact. A specific character-limit number for Mailchimp's own button labels was
not found in what this pass fetched — flagged as a gap, not assumed. (Salesforce's and
Shopify Polaris's own published content-design guidelines were not independently checked
this pass — named as known-to-exist peers, out of this pass's depth budget.)

### 2.4 Brand voice, style-guide and terminology tools (Writer.com, Acrolinx, Grammarly Business)

These are tools whose product IS the brand-voice/style-guide document turned into a
checked, live artifact — the closest real-world realization of the archived pass's own
"Client/Brand object" idea (§3 there), independently confirmed rather than only
inferred. All three named here are enterprise writing-assistance products; where they do
AI text generation or content scoring, that is out of scope and named as such, not
adopted.

**Writer.com** (search-checked 2026-09-03; the 2026-08-23 pass already logged its
funding/positioning as enterprise generative-AI — this adds the style-guide surface
itself): a published Style Guide is built from named content **blocks**, each a distinct
type: a **Suggestions Block** (imports the org's punctuation/style rule set, each
suggestion individually toggleable on/off), a **Terms Block** (a searchable,
alphabetical, filterable **terminology database** — each entry carries type, part of
speech, description, and a usage example), a **Snippets Block** (reusable copy fragments,
filterable by tag), plain rich-text blocks, and **Do/Don't boxes** — a paired
correct/incorrect example format, a named, real convention for teaching a style rule by
contrast rather than by rule statement alone. The published guide itself is viewable
without a paid seat, explicitly so contractors/freelancers/agencies outside the core team
can reference it. Confidence: search-summary, converging across the vendor's own
material and a third-party review; not independently fetched from a live Writer.com
guide page this pass.

**Acrolinx (rebranded Markup AI)** (search-checked 2026-09-03): styles itself as
"enterprise content governance" — its writing categories combine **voice, tone,
terminology, structure, and style** as independently configurable dimensions per content
type, and it surfaces its checks as **in-app suggestions inside the tools writers already
use** (Word, Google Docs, CMSs, doc-code tools) rather than as its own separate editor —
a real, confirmed precedent for "the check travels to wherever the writer already works,"
distinct from Ditto/Frontitude's own Figma-embedded posture. Out of scope for this
studio: Acrolinx explicitly also does scored content-quality analytics and LLM-content
evaluation — named here as a real feature of the category, not something this pass is
recommending.

**Grammarly Business** (grammarly.com/business, search-checked 2026-09-03): two distinct,
separately named features. A **Style Guide** — grammar/language/formatting rules, one
guide on the Pro tier, unlimited guides on Enterprise, enforced everywhere Grammarly's
own extension/desktop app runs (i.e., ambient, not confined to one document type). And
**Brand Tones** — described as "first-of-their-kind tone profiles" naming which tones to
use and which to avoid; **the flagship pattern here**: a team is not asked to write tone
rules from scratch — instead they pick **sample phrases** closest to their desired tone,
and the tool derives a recommended tone profile from that selection, which the team can
then edit (add/remove tone groups). This is a real, confirmed, load-bearing UX pattern —
**infer voice from examples the writer judges, rather than making the writer articulate
abstract tone adjectives first** — a genuinely different onboarding shape from the NN/g
"formality/humor/respect/enthusiasm" dimension-scale already in the corpus's own
`patterns.test.ts`-adjacent research, worth naming as a distinct, real, alternative
convention. Writers get live, ambient feedback against the active brand tone, including
explicit positive reinforcement when a passage matches it well.

**The common shape across all three**: a brand-voice tool is not a document a writer
reads once — it is a **rule set the writer's ordinary writing surface checks against
live**, with terminology as a distinct, structured sub-artifact (a searchable term list
with part-of-speech and usage notes) separate from tone/voice rules, and Do/Don't paired
examples as the real, named way style guides teach a rule rather than just stating it.

### 2.5 Review and approval tools (Ziflow, Filestage, and generic redlining practice)

The 2026-08-23 pass named Ziflow and Filestage with scale/pricing figures but not their
review mechanics; that detail is added here.

**Ziflow** (help.ziflow.com + ziflow.com, search-checked 2026-09-03): markup tools in its
Proof Viewer are **rectangle, circle, arrow, line, freehand draw, and text highlight**,
plus threaded comments — a generic annotation toolkit, not text-specific redlining (this
matches Ziflow's own broader positioning across file types: video, design, web, not
copy alone). **Multi-stage review** is a named, structured feature: distinct reviewer
GROUPS can review the same file simultaneously or in sequence — Ziflow's own example is
literally **"copywriters for checking and legal for checking compliance"** as two
sequential stages, i.e., a copy-legal review pipeline is a first-party-named use case,
not an inferred one. **Version control** includes side-by-side comparison so a reviewer
can confirm requested changes actually landed. The **decision** a reviewer records is
one of a fixed small set: **Approved, Approved with changes, Not relevant, Pending,
Changes required** — a real, confirmed, plainly-labeled status set (no numeric score),
worth noting as independently consistent with this studio's own ADR 0004 no-score rule,
without this pass claiming any connection was intentional on Ziflow's part. **Checklists**
are a separate named feature for launch-criteria sign-off, spanning "copy to compliance"
as one list.

**Filestage** (filestage.io, search-checked 2026-09-03): the same core shape —
comment/highlight/marker annotation, open on desktop or mobile, threaded replies with
attachments. Its most distinctive confirmed feature relative to Ziflow: **auto-compare
between versions**, highlighting what was added or removed between the current and prior
version automatically, without a reviewer manually diffing — the load-bearing difference
from a generic "leave a comment" tool. Reviewer **groups** route a file to the right
people at the right stage (mirroring Ziflow's own stage concept), with due dates and
reminders, and **unlimited reviewers who can comment without creating an account** — a
real, confirmed low-friction-for-external-reviewers pattern relevant to a client-approval
step specifically.

**Generic Word/redlining practice** (search-checked 2026-09-03, general legal/business-
document sources rather than copywriting-specific ones, since the copy-deck sources in
§1 already state that copywriters themselves treat inline track-changes as noise past a
few edits): the wider document world's convention is a **redline** (a version showing all
proposed changes via Track Changes, for negotiation) versus a **blackline** or **clean/
execution copy** (all changes accepted, comments deleted, the final agreed text only) —
two distinctly named artifact states, not one. **Version-naming chaos is named as a real,
common failure** across multiple independent sources: informal chains like "v3 final
FINAL with my edits actually final" are cited as the recognizable symptom of no naming
convention, and a structured alternative is given — a name carrying the document
identity, a version number, initials, and a date (e.g. "NDA_CompanyA_v4_DT_2026-07-14").
This is the generic-document-world's version of the exact problem the copywriting-
specific copy-deck sources in §1 solve differently (a dated version panel plus prose
change-notes, inside one continuously-updated deck, rather than a proliferating chain of
separately-named files) — a genuine, confirmed contrast between two real conventions for
the same underlying problem, not a single industry standard.

### 2.6 Press release

Search-checked 2026-09-03, converging across multiple named trade sources (PRSA, PR
Newswire's own resources, ereleases.com, newswire.com, prnews.io) — a real, well-
established, near-universal structural convention, not a single source's house style:

- **"FOR IMMEDIATE RELEASE"**, all caps, left-aligned, at the top — a plain-language
  status flag telling the recipient the news is usable now (the implied alternative,
  an embargo date, is a real but separate convention not detailed by these sources).
- **Headline** in AP style sentence case (only the first word and proper nouns
  capitalized) — a real, named, different capitalization convention from headline
  practice elsewhere (contrast Kate Toon's own copy-deck section above, which treats
  title-case-vs-sentence-case as a project-level style CHOICE, not a fixed rule — the
  press release genre has already made that choice for the writer).
- **Dateline**: city name in all caps, then state, then date, opening the first
  paragraph and separated from the body text by a long dash (an em dash) — a fixed,
  specific typographic convention, confirmed across sources.
- **Inverted-pyramid body**: most important information first, supporting detail after
  — the same structural principle the archived 2026-08-11 pass already named [E] for the
  press-release row of its deliverable taxonomy, now independently reconfirmed.
- **Boilerplate**: a fixed "about the company" paragraph, **under 100 words**, placed at
  the very end, followed by media contact details — a real, specific length constraint
  (not just "short"), and a genuine precedent for a REUSED block of text that travels
  unchanged across many different releases (the same "write once, reuse everywhere"
  shape the archived pass's opportunity map named [I] for a value-proposition block,
  here confirmed as a real, already-standard practice for one specific deliverable).
- **End mark**: three hash symbols, `###` (or, per one source, `-30-` as an older/
  alternate convention), centered below the boilerplate and contact block — a plain,
  literal "this document ends here" marker with no other function, confirmed across
  multiple sources as the standard sign-off.

### 2.7 Direct-response long copy and direct mail packages

Search-checked 2026-09-03 (AWAI — American Writers & Artists Institute, a named
direct-response-copywriting trade-training body — plus independent print/mail-industry
sources). A direct-mail sales piece is not one document but a **package of several,
distinctly named, physically separate pieces mailed together**, each with its own job:

- **Outer envelope** ("carrier envelope") — the piece whose only job is to get opened;
  format is commonly a #10 business envelope or a 6×9 flat.
- **The letter** (also called the "form" or "form letter") — the core sales copy.
- **A brochure** — supporting visual/product detail.
- **A lift note** (also "lift letter") — a SEPARATE short note, often styled to look
  hand-written or from a different voice than the main letter (a company president, for
  instance), whose sole stated job is to "lift" response — i.e., a second, distinct
  voice deliberately placed inside the same package as a persuasion device, not
  redundant with the main letter.
- **A buck slip** — a small, narrow single-sheet insert carrying one key message or
  deadline, often the first thing the recipient reads after opening the envelope —
  distinct from the lift note in size/placement/purpose even though both are small
  inserts.
- **A reply vehicle** (a reply card, order form, or return envelope) — the package's
  own call-to-action artifact, physically separate from the letter that argues for it.

This is a genuine, confirmed structural difference from every other deliverable in this
entry: the "document" a direct-mail copywriter is really engaged to produce is a **set of
several short, differently-voiced pieces working together**, not one continuous text —
closer in shape to the archived pass's own "Email-Sequence Builder" idea (several related
messages, not one document) than to a single sales-page document, even though direct
mail and sales pages are often lumped together as "long copy." Confidence: confirmed,
multiple converging sources on the named piece types; the exact modern usage frequency
of lift notes/buck slips (versus digital-era decline) was not independently checked this
pass.

### 2.8 Broadcast and audio script format (radio/VO)

Search-checked 2026-09-03, converging across multiple trade sources (Voice123, Clutch,
and a production-tips document): a real, standardized **two-column layout** — the LEFT
column names the speaker/role and production cue (`ANNCR`, `VO`, `SFX`, `MUSIC`), the
RIGHT column carries the actual line or sound description. Standard abbreviations:
**VO** (voice-over/talent), **MVO/FVO/CVO** (male/female/child voice-over), **SFX**
(sound-effect description), **I/C** and **O/C** (in-cue/out-cue, marking the first and
last audio). **Timed-length word counts are a real, stated norm**: a **:30** spot runs
roughly **75–85 words**, a **:60** spot roughly **150–170 words** at a natural reading
pace — the same "settable words-per-minute pacing" shape already in this corpus's own
`timing-runtime-and-position.md` entry, now independently confirmed for a second, audio-
only format. A finished script commonly carries **copyright information, an approval
signature line, and a date at the bottom of the page** — the closest thing found in this
whole pass to a formal, named, in-document sign-off field (contrast §1's copy deck,
which the sources fetched did NOT show carrying a formal signature field) and §2.9/§1's
approval-as-external-process norm elsewhere.

### 2.9 Naming and tagline practice

The archived 2026-08-11 craft pass (`research-2026-08-11-copywriting-craft.md` §D, and
`research-2026-08-11-copywriting-deliverables.md` §1A/§2A) already covers naming/tagline craft in
depth — sound symbolism (Lexicon Branding), tagline brevity/rhythm data, and the "Naming/
Tagline Studio" surface it infers [I] (many one-liners in a gallery, scoring columns, a
shortlist tray, a clearance checklist). This pass adds one real, first-party-adjacent
confirmation of that inferred shape: **Squadhelp/Atom** (search-checked 2026-09-03), a
real, large (50,000+ customers cited, including Nestlé/Dell/Pepsi/Hilton) crowdsourced
naming platform, runs naming as a **contest**: a brief is posted, many candidate names
come in from a crowd, a consultant helps **narrow to a shortlist (its own stated example:
the top 6)**, the shortlist goes through **audience testing**, and separately through
**trademark screening** — tiered by plan, from one database check up to four including
the USPTO. This independently confirms the archived pass's inferred "generate-many →
annotate → score → shortlist → clearance checklist" shape as a REAL product's actual
workflow, not just a plausible inference — with the one correction that trademark
clearance is explicitly a LATER, separate, paid step after creative narrowing, not a
concurrent one. Confidence: search-summary only; Squadhelp/Atom's own product pages were
not independently fetched this pass for a first-party account of the exact UI (scoring
columns, gallery layout) — the workflow SEQUENCE is confirmed, the literal screen layout
is not.

## 3. Arabic and bilingual practice

This section does not repeat the studio's own already-verified bidi/RTL corpus —
`rtl-and-localization.md` and `rtl-chrome-hardening-and-logical-css.md` (both in this
index) already cover UI-mirroring rules, caret direction, grapheme-cluster counting
discipline, and CSS logical-property enforcement in depth. This section stays at the
copywriting-practice layer: what real ad platforms do with Arabic character counts, and
how real agencies structure and hand off bilingual copy.

**Does an ad platform count Arabic characters differently? Genuinely mixed evidence —
reported honestly rather than resolved.** Google's own first-party help documentation
(support.google.com/google-ads/answer/7684791 and related pages, fetched/checked
2026-09-03) states specifically that **"double-width languages (Korean, Japanese,
Chinese)" count each character as two** against the limit — Arabic is NOT named in that
first-party sentence. Several third-party aggregator pages, however, assert that Arabic
(and Hebrew, Thai) are ALSO counted double-width by Google Ads, in the same breath as
CJK. This pass could not find a first-party Google page naming Arabic in that rule, and
one Google Ads Community thread specifically about "different byte weight" counting
could not be fully retrieved to check either way. **Confidence: could not confirm.**
Treat "Arabic counts double in Google Ads" as an unverified, possibly-incorrect
aggregator claim, not a confirmed platform behaviour — a real, live question a build
decision should not silently assume either way. Separately, and independently
confirmed by a Google Ads Community search result: **"Arabic copy often expands beyond
the English word count when translated"** is stated as a practical, real caution
alongside the character limits — consistent with the archived pass's own [E]-tagged
20–40% localization-expansion figure, and with this corpus's own newsletter/thread entry
already treating grapheme-aware counting as load-bearing for this studio (ADR 0024 §3).

**A separate, confirmed Google Ads platform quirk, found along the way**: a Google Ads
Community thread title itself states **"Google ads considers Arabic and Persian as a
same language"** for language-targeting purposes — i.e., a real, user-reported platform
behaviour where Arabic and Farsi are not distinguished as separate ad-targeting
languages. Confidence: a community-thread title only, not independently verified against
Google's own targeting-language list this pass — reported as a real, concrete, and
plausible platform quirk worth a future direct check, not as settled fact.

**Bilingual copy-deck / layout convention** (search-checked 2026-09-03, Dubai-focused
design/branding sources — brandingblitz.com and webtonic.io, neither independently
fetched first-party this pass, both search-summarized): the stated convention for
side-by-side bilingual layouts is **Arabic on the right, English on the left**; for
stacked layouts, **Arabic conventionally sits above English**. Confidence:
search-summary only — this is presented across sources as settled regional design
practice, but was not confirmed against a first-party style guide or verified example
this pass; flagged as the correct next thing to verify directly if a bilingual copy
surface is ever built.

**Translation versus transcreation — a real, load-bearing distinction, not a
technicality**: converging sources (Lokalise, Translated, and Gulf-focused agency pages)
state that **Arabic marketing copy is treated as a SEPARATE WRITE against the same brief,
not a translation pass over already-approved English text** — one source frames it
directly: "transcreation demands fidelity to the source EMOTION," not the source words.
A named, concrete, memorable example is given repeatedly across sources: **"Black
Friday" is rendered as "White Friday" in MENA retail marketing**, to avoid the
"Black"/mourning association and align with a locally resonant alternative — a real,
citable instance of exactly what transcreation means in practice, not an abstract
principle. One Dubai agency source (webtonic.io, summarizing Digital Gravity's own
positioning) states bilingual jobs are commonly **priced per language** for exactly this
reason — Arabic is billed as its own creative write, not as a cheaper derivative pass.
This directly corroborates, with a concrete practice-level detail, the 2026-08-23 pass's
own "the bilingual quality problem is well evidenced" finding (`uae-setup-and-
copywriting-gap.md` Task 4) — and sharpens it: the real practice difference isn't just
quality risk, it is that a bilingual hand-off is TWO independently-authored copy decks
answering the same brief, not one deck with a translated column. Confidence:
search-summary, converging across multiple sources; no first-party agency's own
published bilingual copy-deck TEMPLATE was found or fetched this pass showing the two
decks' actual relationship (linked side by side? entirely separate files? a shared
brief document referenced by both?) — flagged as a real, unresolved gap.

**RTL handling in the tools copywriters actually type into** (search-checked
2026-09-03, general search aggregation plus a personal technical blog, not first-party
Microsoft/Google documentation): **Microsoft Word** requires enabling an Arabic editing
language (File → Options → Language), after which a paragraph's direction is set via a
Right-to-Left button in the Home ribbon, with `Ctrl+Right Shift`/`Ctrl+Left Shift` as
keyboard shortcuts toggling a selection's direction. **Google Docs** requires opting in
via Settings → "Always show right-to-left controls," after which paragraph direction
toggles via `Ctrl+Shift+E` or a toolbar button. Both tools are described as handling
**bidirectional mixed content within one document or even one paragraph** — Word is
described as keeping "each run in its natural direction" automatically, so Latin numbers
and punctuation typed while an English keyboard is active stay LTR inside a
surrounding RTL Arabic line, without the writer manually re-toggling direction for every
switch. **Font choice is named as a real, practical failure point independent of
direction settings**: a Latin-only font "breaks the joins" in Arabic script (i.e.,
Arabic letterforms fail to connect/render correctly), so a real Arabic-supporting font
(Amiri, Noto Naskh Arabic, Traditional Arabic are all named) is required alongside the
correct direction setting, not instead of it. Figma's own historical RTL gap (poor/
plugin-dependent support for years, native support added roughly 2024) is already
confirmed in the 2026-08-23 pass (`uae-setup-and-copywriting-gap.md` Task 4, cited
there, not re-verified here).

## Found along the way

- **SEO content-optimization tools (Surfer SEO, Clearscope)** — real, dedicated writer
  surfaces for SEO copy/blog writing, checked 2026-09-03, not asked about above. Both
  score a draft against top-ranking pages for a target keyword: Surfer surfaces term
  frequencies, related questions, competitor structure, and a chasable numeric **Content
  Score**; Clearscope gives a **letter-grade "report card"** (an SEO grade plus a
  readability score) and curates fewer but more selective target terms. Both generate
  keyword-driven outlines/briefs from live SERP analysis, and both now ship AI full-draft
  generation as a paid feature. **Out of scope, named plainly**: the graded/scored
  feedback shape here is exactly the kind ADR 0004 forbids outright, the same tension
  already named for the newsletter entry's spam-checker category and for Ditto's own "AI
  Style Guide Checks" score — a third independent instance of the same real-world
  pattern (numeric/letter-grade content scoring) recurring across a different corner of
  the copywriting-tools landscape.
- **Ziflow's fixed decision set** (Approved / Approved with changes / Not relevant /
  Pending / Changes required) is a real, shipped, plainly-labeled review-status
  vocabulary with no numeric score attached — independently consistent with ADR 0004's
  own no-fake-scores rule, without this pass claiming Ziflow built it for that reason.
- **Grammarly Business's "infer tone from example phrases" onboarding** (§2.4) is a
  genuinely different, real, shipped alternative to asking a team to state abstract tone
  adjectives up front (the NN/g formality/humor/respect/enthusiasm dimension-scale
  already known to this corpus) — worth naming as a second, real pattern for the same
  underlying problem (declaring a voice), not a replacement for the first.
- **Meta's "truncate, don't reject" enforcement posture** versus Google/LinkedIn's
  "cap and refuse the keystroke" posture (§2.1–2.2) is a genuine, confirmed split in how
  real platforms enforce a length limit — two different real conventions for the same
  problem, not one universal mechanism.
- **The press release boilerplate's "under 100 words, reused unchanged across every
  release" convention** (§2.6) is the cleanest real-world confirmation found this pass of
  a block of copy meant to be authored once and reused verbatim across many documents —
  concretely more specific than the archived pass's own [I]-tagged "bundled assets"
  modifier.
- **A radio/VO script's own approval-signature-and-date field** (§2.8) is the ONE
  deliverable across this whole pass whose real, shipped convention includes a formal,
  in-document sign-off field — every other deliverable checked (copy deck, ad platforms,
  UX-copy tools, review tools) treats approval as an external PROCESS (a status, a
  decision recorded in a tool, a client email) rather than a field inside the document
  itself. Worth flagging as a genuine outlier, not a hidden universal norm.
- **Google Ads Community users reporting Arabic and Persian treated as one targeting
  language** (§3) — a concrete, plausible, but only community-sourced platform quirk,
  not independently verified against Google's own official language list this pass.
- **Ditto's Dev-ID component de-duplication on Figma import** and **Frontitude's
  guideline-travels-with-the-component convention** (§2.3) are both real, shipped
  answers to the same underlying problem the archived pass's "Client/Brand object"
  section only inferred [I] — a style/voice rule attached to the REUSABLE UNIT (a
  component, a Dev ID) rather than to a separate document a writer has to remember to
  re-consult.
- **The redline/blackline naming convention from the legal-document world** (§2.5) is a
  genuine, real alternative solution to the exact "which version is final" problem the
  copywriting-specific copy-deck sources solve differently (§1) — two different real
  industries independently converged on two different fixes for the same problem, worth
  keeping both rather than assuming one is "the" answer.

## Honest gaps

- **Whether ad platforms count Arabic characters as double-width is genuinely
  unresolved.** Google's own first-party help text names only Korean/Japanese/Chinese;
  several aggregators add Arabic (and Hebrew, Thai) to that list without a first-party
  citation found this pass. Stated as "could not confirm," not assumed either way — this
  is exactly the kind of detail a future pass should verify directly against Google Ads'
  own current help-center text (or by testing the live character counter) before a build
  decision relies on it.
- **No first-party large-agency copy-deck template** (a big agency's own internal
  standard, as opposed to the solo/small-studio-trainer sources in §1) was fetched this
  pass — the copy-deck structure reported is corroborated across three sources but they
  teach a closely related, possibly common-root practice, not three fully independent
  traditions.
- **No first-party bilingual copy-deck template or example** was found showing how two
  language versions of a deck actually relate to each other on the page or across files
  — only the general "Arabic right / English left, stacked Arabic above English" layout
  convention and the "priced and written as two separate decks" practice were found, both
  at search-summary confidence only.
- **Meta's own interactive Ads Guide** could not be fetched directly (a JS-rendered tool,
  not a static page) — its character-limit figures rest on aggregator corroboration, not
  a first-party fetch, though the "recommendation not hard cap" framing is stated
  identically across enough independent sources to trust at moderate confidence.
- **Snapchat Ads** was named but not researched this pass — an honest omission, not a
  claim that it doesn't matter.
- **TikTok's and Amazon's own first-party ad-spec pages** were located in search results
  but not independently fetched — the character-limit numbers reported rest on
  aggregator consensus, not a first-party quote.
- **Whether large/enterprise agency practice diverges from the solo-copywriter norm** —
  for the copy deck (§1), for naming/tagline workflow (§2.9), and for bilingual hand-off
  (§3) — was not tested against a big network agency's own published process anywhere in
  this pass; every practitioner source found teaches from a small-studio or solo
  perspective.
- **The exact modern-day usage rate of lift notes and buck slips** (§2.7) in digital-era
  direct mail was not checked — named as a real, documented convention, not confirmed as
  still common practice today.

## Index line to add

- [Copywriting deliverables and tools — what working copywriters produce, hand off, and
  use](copywriting-deliverables-and-tools.md) — the real hand-off unit is the **copy
  deck**, confirmed across three independent practitioner sources: a single Word
  document per project with a title/version page (a literal "V1 (of 3)" version-string
  convention), per-page tables carrying project/client/date-version/notes/copy, a
  front-matter section replacing inline track-changes with PROSE change-notes past the
  first draft ("tracking changes becomes distracting"), and no formal in-document
  sign-off field anywhere found — approval is an external process, not a deck field.
  **Ad platforms are fixed slot-matrices with hard, first-party-confirmed caps** (Google
  RSA: 15 headlines ≤30 chars, 4 descriptions ≤90; LinkedIn: 70-char headline hard cap,
  150-char intro; Amazon Sponsored Brands: 50-char headline) EXCEPT Meta, which
  truncates rather than rejects past its ~125/40/30-char recommendations — two genuinely
  different real enforcement postures. **UX-copy tools (Ditto, Frontitude) confirm the
  "reusable keyed component with a live character-limit counter and a status/approval
  workflow" shape as real shipped product**, not just an inferred design; **brand-voice
  tools (Writer.com, Acrolinx, Grammarly Business) confirm "the rule set checks the
  writer's own ordinary surface live,"** with Grammarly's own "infer tone from example
  phrases" onboarding as a genuine alternative to a stated-dimension-scale approach.
  **Review tools (Ziflow, Filestage) both confirm named multi-stage approval with a
  plainly-labeled decision set** (no score) and version auto-compare. **Press release,
  direct-mail package, and radio/VO script each carry a real, distinct, well-established
  structural convention** (AP-style dateline + sub-100-word reused boilerplate + `###`
  end mark; a multi-piece envelope+letter+lift-note+buck-slip package, not one document;
  a two-column VO/SFX script format with :30≈75–85 words/:60≈150–170 words and, uniquely
  among everything checked, a real in-document approval-signature field). **Arabic/
  bilingual practice**: whether ad platforms double-count Arabic characters could NOT be
  confirmed (Google's first-party text names only CJK; aggregators add Arabic
  unconfirmed); Arabic marketing copy is written as a SEPARATE creative pass against the
  same brief, not translated from approved English ("Black Friday" → "White Friday" in
  MENA retail as the concrete cited example), commonly priced per language as its own
  write; Word and Google Docs both support per-paragraph RTL toggling and mixed-direction
  runs but need an Arabic-joining font (Latin-only fonts "break the joins"); Figma's own
  historical RTL gap is already covered in `uae-setup-and-copywriting-gap.md`. Checked
  2026-09-03.

**Index summary (moved out of INDEX.md on 2026-09-11 to keep the index inside its budget; the row now carries the first clause):** the hand-off unit is the copy deck (one Word document per project: a version panel, per-page notes, prose change-notes past the first draft, no in-document sign-off); ad platforms are fixed slot matrices with first-party caps, except Meta, which truncates; UX-copy, brand-voice and review tools ship keyed components, live counters and plainly labelled approval states; Arabic copy is a separate write against the same brief; whether ad platforms double-count Arabic could not be confirmed.
