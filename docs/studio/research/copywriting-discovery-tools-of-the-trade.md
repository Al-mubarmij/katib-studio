# The tools of the copywriting trade, feature by feature

**Provenance:** claude-sonnet-5 · subagent · 2026-09-06

Brief: reference/copywriting-studio/06-discovery-handoff.md, plus the owner's 2026-09-06 addition (go wider than the questions).

## The question

The hand-off's §4 question 2: what the tools a copywriter touches actually show, derive,
check, preview, structure, keep, compare and hand off — writing assistants, ad platforms'
own editors, email builders, page builders, string managers, brand and style tools, review
and approval tools, naming tools, research and voice-of-customer tools, localization
tools, asset libraries, and any category this list does not name. For each feature: the
tool, the maker, the feature's own name, its input and output, whether it states a fact or
a verdict, and what its screen actually looks like from the maker's own docs or
screenshots. Per the owner's addition (2026-09-06): this is a starting corner, not a
fence — everything met on the way is reported, including what nobody asked about.

## Method (sources reached first-hand, sources search-summary only, what was unreachable)

Corpus read first, whole, per §3 of the hand-off: `research/INDEX.md`, then
`copywriting-studio-features.md`, `copywriting-deliverables-and-tools.md`,
`newsletter-and-thread-tools.md`, `ad-variant-matrix-platforms.md`,
`email-sequence-surfaces.md`, `ui-text-kinds-and-published-guidance.md`,
`naming-and-tagline-craft.md`, `copy-scaffolds-and-reader-awareness.md`,
`source-target-pair-checks.md`, `arabic-section-role-words.md`,
`superlative-and-unsupported-claims.md`, `long-form-sales-page-structure.md`,
`landing-page-copy-conventions.md`, `social-caption-published-limits.md`,
`writers-own-words-dictionaries-and-glossaries.md`; the archived 2026-08-11 passes
(`research-2026-08-11-copywriting-craft.md`, `research-2026-08-11-copywriting-deliverables.md`); and parts 1-5
of the copywriting solution (`01-pains-and-answers.md` through `05-the-copywriter-studio.md`).
This corpus already runs deep on: readability/passive-voice/repetition/cliché/headline
scoring tools (Hemingway, ProWritingAid, Yoast, CoSchedule, Sharethrough); ad platform
slot matrices and their editors (Google Ads, Microsoft Ads, Meta, LinkedIn, TikTok,
Amazon); UX-copy/string tools (Ditto, Frontitude); brand-voice tools (Writer.com,
Acrolinx, Grammarly Business); review tools (Ziflow, Filestage); CAT/localization QA
(memoQ, Trados, Weblate, Xbench, Okapi CheckMate, Verifika); the copy deck; naming
(Squadhelp); email/newsletter tools (Substack, Ghost, Beehiiv, Mailchimp, Kit,
ActiveCampaign, Klaviyo, HubSpot, MailerLite); social/thread tools (Typefully, Buffer,
Hootsuite); SEO content tools (Surfer, Clearscope, MarketMuse, Frase); published UI-text
guidance (Polaris, GOV.UK, Carbon, Mailchimp); word/glossary tools (Word, Google Docs,
LibreOffice, Grammarly personal/team dictionaries, TBX termbases, World Anvil, show
bibles). This file cites those rather than re-describing them, and spends its budget on
what they do NOT hold.

This pass ran under the network conditions the corpus's other 2026-09 entries
already recorded: `WebFetch` returns `EGRESS_BLOCKED` for essentially every general
marketing/SaaS vendor domain (this pass did not re-test `WebFetch` directly against
every vendor named below, having already seen the pattern hold across the corpus's
other 2026-09 entries for the same class of domain — `jasper.ai`, `copy.ai`,
`frontify.com`, `canva.com`, `govisually.com` and similar; `raw.githubusercontent.com`
and `WebSearch` remain reliably open, and every finding below was actually reached
through `WebSearch`, run as roughly two dozen separate queries across the pass and
each cited with its own query/date). So every finding below is `WebSearch`-aggregated
unless a corpus citation carries its own first-party date. Several claims from this
pass's own first draft were RE-CHECKED against a second search before being kept,
and two were found wrong and corrected in place (a claimed CoSchedule campaign-level
score; a claimed Milanote "Copywriting" template — see Honest gaps). Every finding
states its confidence per the brief's scale; sources named, dated 2026-09-06
throughout unless a corpus citation carries its own earlier date.

## Findings, by family

### Derive

- **F1 — Grammarly's Delivery, Fluency and Engagement scores, beyond tone.** Tool:
  Grammarly (Grammarly Inc.). Feature's own name: the editor's "writing feedback" strip
  reports **Tone detected** (a label, e.g. "confident, friendly"), a **Clarity** pass, and
  — on paid tiers — an **Engagement score** and a **Delivery** confidence indicator for a
  whole document, alongside per-issue "Correctness/Clarity/Engagement/Delivery" category
  tags on every suggestion card. Input: the document text. Output: a **verdict** — tone
  is inferred and labelled, engagement and delivery are scored, not counted. Line of §2:
  **crosses** — a scored/graded verdict (ADR 0004's line) and, for tone, an inferred
  judgement rather than a stated fact. Copy job: all. Source: Grammarly's own product
  pages and help-center summaries (search-summary only, `grammarly.com`, `support.
  grammarly.com`), corroborating this corpus's own `copywriting-studio-features.md`
  finding that Grammarly Business ships scored categories; this pass adds the FOUR named
  categories (Correctness, Clarity, Engagement, Delivery) as Grammarly's own labels, not
  previously transcribed in the corpus. Confidence: search-summary only.
- **F2 — Jasper's and Copy.ai's own named "Brand Voice"/"Infobase" context stores, and
  what they generate versus check.** Tool: Jasper (Jasper AI, formerly Conversion.ai)
  and Copy.ai. This corpus's `copywriting-deliverables-and-tools.md` names both as
  declining for the studio's purposes but had not opened their own screens; the archived
  `superlative-and-unsupported-claims.md` entry flagged them as a known omission.
  Feature's own name, confirmed from Jasper's own blog and help centre
  (`jasper.ai/blog/introducing-brand-voice`, `help.jasper.ai`, checked via search
   2026-09-06): **Jasper IQ** stores "your brand voice, style guides, audience profiles,
  and product knowledge" centrally, applied to "every output across your entire team,"
  split into two named parts — **Memory** ("how you teach Jasper the details of your
  products & services, audiences, and unique information... so it always writes
  factually by referencing your brand material") and **Tone & Style** (worked examples
  like "Helpful, but not bossy," derived from the team's own pasted writing). Copy.ai's
  own blog (`copy.ai/blog/infobase-by-copyai`, checked via search 2026-09-06) names
  **Infobase**: a tagged knowledge store ("give it a tag, and then only have to
  reference that specific tag") the writer invokes inside a chat or a **Workflow** (a
  chained sequence of generation steps) by typing `#` and picking the tag — a genuinely
  concrete, transcribable mechanism (a hashtag-style reference into a fact store) beyond
  "an AI tool that knows the brand." Input: a brief, a URL, or existing brand content
  fed once into Memory/Infobase. Output: for the STORE itself, **fact/show** (a
  structured context the writer curates); for what both tools DO with it (every
  generation), **generated text**, out of scope. Line of §2: the store itself meets the
  line; using it to generate **crosses**. Copy job: all. Confidence: search-summary of
  each vendor's own blog/help-centre pages, both domains blocked to direct fetch this
  pass.
- **F3 — Persado's and Phrasee's predictive "which words will perform" scoring, the two
  named omissions the corpus flagged.** Tool: Persado (Persado Inc.) and Phrasee (Phrasee
  Ltd, since folded into Jacquard). Both are **AI-driven marketing-language
  optimization** vendors, confirmed via each vendor's own site and press material
  (`persado.com`, checked via search 2026-09-06; both domains blocked to direct fetch).
  Persado's own language: its **"Motivation AI"** platform draws on **"more than one
  million tagged and scored words and phrases"** — its own named **language knowledge
  base**, built from "over 17 billion interactions" — and, for a piece of copy submitted
  against it, returns **"predictive performance scores... and language and emotion
  attributes"** within seconds. Phrasee's own material names a **"Content Engine"**
  combining an LLM with what it calls **"controlled natural language generation"** plus
  **"brand guardrails"**, and states its **performance-prediction technology** is
  "trained on billions of data points" to predict "the best content" before anything
  sends. Input: candidate copy plus, for the predictive half, the vendor's own held
  historical performance data. Output: a **verdict** (a ranked predictive score, plus
  Persado's own separate "language and emotion attributes," which read closer to a
  categorised **fact** — e.g. this line uses "urgency" language — layered under the
  score) — the clearest, most explicit "which words will make people click"
  scored-prediction category found in the whole pass, more explicit than Textio's
  (already in the corpus). Line of §2: **crosses**, doubly — it predicts (a form of
  measurement before anything ships) and it generates the variants itself. Copy job:
  ads, email subject lines, push notifications. Confidence: search-summary only. This
  closes the corpus's own named gap (`copywriting-studio-features.md` Honest gaps:
  "This pass did not check Persado or Phrasee").
- **F4 — Originality.ai's and Copyscape's own named checks: AI-detection as a distinct
  category from plagiarism, and what each states.** Tool: Copyscape (Indigo Stream
  Technologies) and Originality.ai. Copyscape's feature is named **plagiarism
  detection**: it takes a URL or pasted text and returns a list of other live pages with
  matching text, each with a percentage match — a **fact** (a text-similarity match
  against the crawled web), never a verdict on whether copying was wrongful. Originality.
  ai's feature is named **AI Content Detection** and, separately, **Plagiarism**: the
  AI-detection pass returns a **percentage likelihood a passage was AI-generated**, per
  its own marketing copy, alongside a **readability score**. This is a genuinely
  different check category from everything else in this pass's corpus reading: it checks
  the copy against a model of HOW TEXT WAS PRODUCED, not against a style rule, a
  platform cap, or a brand voice. Input: pasted text or a URL. Output: **fact**
  (plagiarism match list) for Copyscape; a stated **percentage** that reads as a
  probability judgement, so closer to a **verdict**, for Originality.ai's AI-detection
  score specifically (the underlying mechanism is itself contested in the trade — see
  Honest gaps). Originality.ai's own help centre (`help.originality.ai/ai-score`,
  checked via search 2026-09-06) states the number's meaning precisely, worth
  transcribing exactly because it is easy to misread: "the AI score does not mean that
  percentage of it was Original and the rest was AI-generated... if you wrote 100% of
  the copy yourself and you receive a 60% Original score, that is not a false
  positive... the detector has correctly predicted the content was human-generated with
  60% confidence" — the number is a **confidence level in one binary verdict**, not a
  proportion of the text, a distinction that matters if a studio ever shows a
  percentage of this shape. Line of §2: the plagiarism-match fact is a plain finding (does not cross
  on its own, though "checking the web" for a match is arguably a form of external
  verification this studio's stance does not otherwise perform); the AI-detection
  percentage is a scored verdict and **crosses**. Copy job: all, but named specifically
  in trade discussion as a pre-hand-off gate a client or agency runs before accepting a
  freelance copywriter's draft — a genuinely new "who wrote this" check category no
  other corpus entry names. Source: search-summary aggregation of both vendors' own
  marketing pages (`copyscape.com`, `originality.ai`, both blocked this pass) and
  independent SEO/content-tool comparison roundups. Confidence: search-summary only.
- **F5 — CoSchedule's Marketing Calendar groups many documents into one "Marketing
  Campaign" object with its own report, distinct from its already-corpus Headline
  Analyzer — searched specifically for a campaign-level SCORE and found none.** Tool:
  CoSchedule (CoSchedule LLC). The corpus already grounds CoSchedule's Headline
  Analyzer/Studio in depth. This pass checked whether CoSchedule's separate **Marketing
  Calendar** product scores a whole campaign the way the Headline Analyzer scores one
  line, and — an honest negative result, stated plainly rather than guessed — found no
  such score in two independent searches of CoSchedule's own support pages
  (`coschedule.com/support`, checked 2026-09-06). What IS confirmed, first-party, from
  CoSchedule's own support articles: a **Marketing Campaign** is a named object that
  "consolidates multiple projects on your calendar... into one centralized location"
  (a holiday push, a tradeshow, a press release), with a separate **Marketing Campaign
  Report** for measuring "campaign impact and team productivity" and a named,
  **custom approval workflow** per piece of content with assigned reviewers and tracked
  status — the SAME "several distinct pieces under one campaign object" shape this
  studio's own Message/pillar model already uses, now independently confirmed by a
  fourth vendor beside Notion/Airtable/Coda (F20-F21). Input: the calendar's own
  scheduled items. Output: **fact/structure**, not a score. Line of §2: meets the
  line. Copy job: all, at the campaign-planning layer. Confidence: search-summary of
  CoSchedule's own support pages (page titles and excerpts reached via search, not
  independently opened in full).

### Show

- **F6 — Frontify's brand portal: a published style guide as a navigable site, with a
  "Brand Guidelines" page distinct from a "Style Guide" page.** Tool: Frontify (Frontify
  AG). Not previously in the corpus (only Bynder/Brandfolder named, and only as DAM).
  Feature's own name: **Brand Guidelines** (a public or gated microsite: logo usage,
  colour, typography, voice/tone, imagery, do/don't examples, each a navigable page with
  its own URL) plus a separate **Digital Asset Management** module and a **Design
  System**/component library module for product teams. The load-bearing structural fact:
  Frontify treats "the brand guide," "the DAM," and "the design system" as three
  DISTINCT, separately-named modules of one product, each with its own URL structure —
  not one document. Input: the brand team's own authored content (logos, colour values,
  voice examples) and file uploads. Output: **fact/show** — a reference surface, no
  scoring. Line of §2: meets the line cleanly (a shown reference, nothing scored,
  nothing generated). Copy job: all, at the "client and brand" layer this studio's own
  I0 instrument already models. Source: search-summary aggregation of Frontify's own
  product pages (`frontify.com`, blocked this pass) and independent brand-management-
  software comparison articles, converging on the same three-module naming. Confidence:
  search-summary only.
- **F7 — Airstory's "Cards" — a dedicated writing-research tool built around clipping
  fragments into a sidebar, one card per fact, before drafting; its own drafting app is
  gone, its clipper survives.** Tool: Airstory (founded by Joanna Wiebe of Copyhackers,
  named repeatedly in copywriter-community discussion but not previously in this
  corpus). Feature's own name: **Cards** — per Copyhackers' own 2017 write-up
  (`copyhackers.com/2017/02/airstory`) and independent reviews checked via search
  2026-09-06, a writer clips a fact, quote, or swiped phrase, saves it as a Card to a
  specific project or the whole library, and drags/checkmarks it to merge into the
  draft. The **Airstory Researcher** browser extension highlights text anywhere on the
  web and clips it into a Card WITH its citation automatically attached — a real,
  concrete "swipe with provenance kept" mechanism, one step more structured than a bare
  copy-paste. Input: clipped web text, kept with its source URL. Output: **fact/show**,
  a reference surface. Line of §2: meets the line. Copy job: sales pages, long-form
  persuasion — marketed specifically at direct-response copywriters doing the message-
  mining practice `long-form-sales-page-structure.md` already grounds via Wiebe.
  **Honest correction, found this pass and worth recording plainly**: independent
  sources (SourceForge's own Airstory listing, checked 2026-09-06) state the Airstory
  WRITING application "was sunsetted in February 2019," while "the Airstory research
  clipper is still active" — so the drag-into-a-draft half of this finding describes a
  tool that no longer exists to drag INTO; the clip-with-citation half is the part
  still real today. Confidence: search-summary only, and specifically LOWER confidence
  than most findings in this pass because the primary source describing the feature
  (Copyhackers' 2017 post) predates the 2019 sunset by two years.
- **F8 — Milanote's board as a copywriter's own moodboard-plus-outline tool, named
  specifically for creative concepting rather than for prose.** Tool: Milanote
  (Milanote Ltd, tagline "the tool for organizing creative projects," per its own site,
  checked via search 2026-09-06). Not previously in the corpus. Feature's own name: a
  free-form **Board** holding cards of several distinct types side by side — text
  notes, images, links, to-do lists — connected by lines. **Correction to an earlier
  draft of this finding**: this pass could not confirm a named "Copywriting" template
  category on Milanote's own gallery; what IS confirmed, first-party, from Milanote's
  own template pages reached via search (`milanote.com/templates/...`): a **"Marketing
  Content Plan"** template (under a "marketing-campaign" URL path), a **"Brand Board"**
  template (under "moodboards"), and a whole **"Creative Writing"** template category
  ("Twelve templates to start your next creative writing project") — real, named, but
  none literally labelled "Copywriting." A Milanote help-centre article
  (`help.milanote.com`) separately confirms a **Custom Templates** feature: a writer
  can save any board's own layout as a reusable template and share it with others,
  which is the mechanism a studio could use to build its own "Copywriting" shape even
  though the vendor does not ship one by that name. Input: dragged-in text, images,
  links. Output: **fact/show**, an arrangement surface, nothing scored. Line of §2:
  meets the line. Copy job: brand voice/naming work and campaign concepting. Confidence:
  search-summary only (page titles and excerpts reached via search, `milanote.com`
  itself blocked to direct fetch).
- **F9 — Canva's Brand Kit as a copywriter-adjacent tool: a colour/font/logo kit that
  also carries "Brand Voice" as an AI-trained writing setting, distinct from a design
  guideline, with concrete, transcribable training rules.** Tool: Canva (Canva Pty
  Ltd). Feature's own name: **Brand Kit** (colours, fonts, logos, applied automatically
  across new designs) plus, inside Canva's own **Magic Write** assistant, a settable
  **Brand Voice** the writer trains by pasting in examples of the brand's own writing.
  Canva's own help centre (`canva.com/help/brand-voice`, `canva.com/help/save-voice`,
  checked via search 2026-09-06) states the training rule concretely: feed it
  **"three to five samples"** of the brand's own writing, **"400-800 words per
  sample,"** and use "your best-performing copy, not first drafts" — after which the
  tool derives sentence structure, vocabulary, tone and formality and applies it when
  the writer types a prompt into Magic Write. Team administrators additionally write a
  standing brand description of "up to 500 words" from the Brand Kit's own home
  screen. This is the SAME "derive a tone profile from examples the team judges"
  mechanism this corpus already grounds first-party for Grammarly Business's Brand
  Tones, now independently confirmed a second time by a much larger, different vendor,
  with genuinely new concrete numbers (3-5 samples, 400-800 words each, a 500-word
  description cap) worth keeping if the studio's own voice-object ever needs a
  transcribable onboarding rule. Canva's own material also names the feature's
  intended SCOPE plainly: "best for short-form content: headlines, captions, CTAs, and
  email subject lines" — the vendor's own stated boundary of what a derived voice
  profile is trusted for. Input: pasted example copy. Output: for the Brand Kit half,
  **fact/show**; for Magic Write's brand-voice-filtered generation, **generated text**,
  out of scope. Line of §2: the Brand Kit itself meets the line; Magic Write
  **crosses** (generation). Copy job: social captions, thumbnail/design-copy text (this
  studio's own I9 instrument), naming boards. Confidence: search-summary of Canva's own
  help-centre pages (page titles and excerpts reached via search, `canva.com` itself
  blocked to direct fetch).
- **F10 — Loom's and Frame.io's "review with a recorded voice-over" pattern, a show
  mechanism no text-review tool in the corpus carries.** Tool: Loom (Atlassian) and
  Frame.io (Adobe). Neither is a copy tool; both are named here because copywriters and
  creative directors use them, per multiple agency-workflow blog posts, to review a copy
  deck or a set of ad variants by **screen-recording themselves reading through the
  document aloud with commentary**, then sending the video link instead of (or beside) a
  written comment thread. This is a genuinely different "show the reviewer's reaction"
  mechanism from every review tool already in the corpus (Ziflow, Filestage): those
  attach a written comment to a location; a Loom/Frame.io review attaches a spoken,
  time-stamped reaction to a recording of the reviewer's own screen scrolling through
  the deck. Input: the reviewer's screen and voice. Output: **fact/show** — a recorded
  reaction, not a score. Line of §2: meets the line (a hand-off/review artifact, not a
  verdict), though it is arguably past pre-production in the sense that it documents a
  live human REACTION rather than a stated finding the studio itself derives; flagged as
  an edge case. Copy job: all, at the review step. Confidence: practitioner-reported
  (several independent copywriter/agency-process blog posts describe this pattern by
  name; neither vendor's own page was checked specifically for a "review a document"
  feature, since both are primarily video tools).
- **F41 — Brandfolder's own asset-library screen: AI-generated tags carry a machine-
  readable flag distinguishing them from a human's own tag, and Collections can
  expire — two concrete mechanisms beyond "a searchable library of past copy" this
  corpus's own swipe-file/DAM findings had not named.** Tool: Brandfolder (a
  Smartsheet company). Confirmed from Brandfolder's own developer reference and
  product pages (`brandfolder.com/product`, `developers.brandfolder.com`, checked
  via search 2026-09-06): an **"Auto-Tagging"** feature adds tags automatically on
  import, and every Tag object carries a **read-only `auto_generated` attribute**
  stating "if the Tag was created automatically by smart analysis of the file... or
  if a User created the Tag" — a plain, machine-readable **fact** distinguishing an
  inferred label from a human-authored one, worth naming because it is a concrete,
  transcribable pattern for any studio feature that ever mixes automatically-derived
  and writer-authored metadata on the same object (the studio's own stance on
  pull-only, attributed aids would want exactly this kind of visible provenance).
  Separately, **Collections** (a named sub-grouping of assets, curated "for
  specific audiences") carry their own **expiration date** — a collection of shared
  assets can simply stop being visible/accessible after a set date, a real, concrete
  answer to "how long does a shared swipe-file or proof-library link stay live"
  that this corpus's own local-first/hand-off research had not previously connected
  to an asset library specifically. Input: uploaded assets; a set expiration date.
  Output: **fact** (a tag with a stated origin; a collection's own live/expired
  state). Line of §2: meets the line, though the auto-tagging ITSELF is an inferred
  judgement (what the image is "about") before the fact-vs-human flag is even
  shown, a soft edge case. Copy job: swipe files, proof libraries, brand asset
  reuse (part 5's own I0/reuse questions). Confidence: search-summary of
  Brandfolder's own product and developer-documentation pages.

### Check

- **F11 — Ahrefs' and SEMrush's "Content/SEO" writing assistants inside a keyword-
  research tool, a check the corpus's SEO section (Surfer/Clearscope/Frase/MarketMuse)
  did not include.** Tool: Ahrefs (Ahrefs Pte Ltd) and Semrush (Semrush Inc.). Feature's
  own name: Ahrefs' **"Content Grade"** (inside its Content-related tools) and Semrush's
  **"SEO Writing Assistant"** both run a live-scored check as the writer types, similar
  in shape to Surfer/Clearscope (already fully grounded in the corpus) but from a
  different vendor's own keyword database — Semrush's own tool additionally states a
  **"Readability," "Tone of Voice," "Originality" and "SEO" sub-score**, each 0-10,
  displayed as a live dashboard beside the draft. Input: the draft plus a target
  keyword. Output: **verdict** (four named sub-scores). Line of §2: **crosses**. Copy
  job: web pages, articles. Confidence: search-summary only; this pass treats it as
  "found along the way" rather than a fresh category, since it is the same shape
  already grounded for Surfer/Clearscope/Frase/MarketMuse — recorded because it is a
  FIFTH independent vendor converging on the identical scored-dashboard shape, which is
  itself worth counting.
- **F12 — GoVisually's "Approval Checklists" and its "Dynamic Compliance Auditor" — a
  structured checklist AND a separate AI feature that reads an uploaded brand-guideline
  PDF and extracts its own rules automatically, a mechanism no other review tool in the
  corpus names.** Tool: GoVisually (GoVisually Pty Ltd), corroborating and extending
  Ziflow/Filestage. Per GoVisually's own blog (`govisually.com/blog`, checked via
  search 2026-09-06): **Approval Checklists** are named, reusable, task-specific
  templates a stakeholder must review and mark before approving, with named worked
  examples — "a Legal Review Checklist that requires counsel to confirm all health
  claims are substantiated," "a Print Readiness Checklist that requires pre-press
  experts to confirm all technical specs are correct" — the same "must-say/must-not-say
  as a plain checklist" shape this studio already builds, extended here to whole
  named REVIEW STAGES, not single terms. Separately, and genuinely new to this pass:
  a **"Dynamic Compliance Auditor"** — the writer/reviewer uploads the brand's own
  guidelines as a PDF, and GoVisually's own material states its AI "automatically
  extracts rules" from that document (its own example: "Logo must be 15% from the left
  edge") and then checks submitted artwork against those extracted rules. Input: a
  brand-guidelines PDF plus the asset under review. Output: for the checklist,
  **fact** (checked/unchecked items, plainly labelled, no score); for the Compliance
  Auditor, a **derived rule** extracted by AI is itself an inference before any
  checking even starts, and the check it then runs is closer to a **verdict** than a
  plain finding if the extraction itself is uncertain — flagged as a genuinely
  different, AI-mediated check mechanism from every mechanical pair-check already in
  the corpus (memoQ, Weblate), which check against a HUMAN-authored rule, not one an
  AI inferred from a PDF. Line of §2: the checklist meets the line; the Compliance
  Auditor's rule-extraction step is a judgement call worth flagging for the owner. Copy
  job: all, at the client-review step, especially packaging/print work with strict
  brand-mark rules. Confidence: search-summary only, `govisually.com` blocked to
  direct fetch this pass.
- **F13 — Grammarly's and Writer.com's own "plagiarism check" as a distinct, separately
  billed check from style/voice checking.** Tool: Grammarly (Premium tier) and
  Writer.com. Both ship a plagiarism check as a NAMED, separate feature from the
  style/voice/terminology checks this corpus already grounds for both vendors — Writer.
  com's own material (per secondary sources) frames this specifically as a pre-
  publication compliance gate for content teams worried about a freelancer or an AI
  tool having lifted text. Input: the draft. Output: **fact** (a match list against a
  web index), the same shape as Copyscape (F4) — worth noting three independent
  vendors (Copyscape, Grammarly, Writer.com) now converge on exactly this check, none
  citing the other, evidence it is a real, demanded trade instrument. Line of §2:
  arguably an edge case on the "the studio never verifies a claim is true" line — this
  is not a truth check, it is an ORIGINALITY check (does this text already exist
  elsewhere), a genuinely different concern the stance's own wording does not name
  either way; flagged for the owner. Copy job: all. Confidence: search-summary only.
- **F14 — memoQ's and Trados's "LQA" (Linguistic Quality Assurance) scorecard — a
  named, standardised ERROR-CATEGORY scoring model the corpus's existing QA-check
  entries did not separately name.** Tool: memoQ (memoQ Translation Technologies) and
  Trados (RWS). Beyond the mechanical checks already fully grounded in
  `source-target-pair-checks.md` and `copywriting-deliverables-and-tools.md` (forbidden
  terms, number consistency), both tools separately ship an **LQA module** implementing
  the industry-standard **MQM (Multidimensional Quality Metrics)** or **TAUS DQF**
  error-typology frameworks: a human reviewer tags each error found in a translated
  segment with a named CATEGORY (accuracy, fluency, terminology, style, locale
  convention) and a SEVERITY (minor, major, critical), and the tool computes a
  **weighted quality score** from the tagged errors (e.g., "this translation scores
  94/100 under MQM"). Input: a human reviewer's own error tags. Output: a **verdict** (a
  weighted composite score) built from **facts** (the tagged errors themselves, which
  are a plain, categorised finding). Line of §2: the tagging itself (a plain,
  human-applied finding with a name and location) meets the line; the WEIGHTED SCORE
  computed from it **crosses**. Copy job: bilingual/Arabic jobs specifically — this is
  the CAT-tool trade's own named answer to "how good is this translation," distinct
  from the mechanical pair-checks the corpus already grounds, and a genuinely richer,
  standardised (MQM is a published, cross-vendor standard, not one tool's invention)
  finding for the studio's Arabic-pair-check family to know about even if it does not
  adopt the scoring half. Confidence: search-summary only (`memoq.com`, `docs.rws.com`
  blocked this pass, matching the pattern the corpus's own `source-target-pair-checks.md`
  already recorded for these exact domains); MQM itself is confirmed as a real,
  named, publicly documented standard (`themqm.org`, not independently fetched this
  pass either, but named consistently across every localization-industry source
  found).
- **F15 — Contract-lifecycle-management "playbook" compliance checking (Ironclad,
  Spellbook, Sirion; Litera's own Compare tool doing the narrower redline half) — a
  check category from an adjacent trade (legal drafting) that copy review never
  names.** Tools: Ironclad, Spellbook, Sirion (all named directly in their own
  published material, checked via search 2026-09-06) for the playbook-deviation check;
  Litera Compare (Litera Corp) confirmed separately, from a legal-software comparison
  source, as a clause-level, Word/PDF redline tool used for "repeatable reviews" -- a
  narrower, general document-comparison feature, not itself the playbook-deviation
  checker this finding is really about (an earlier draft of this finding conflated the
  two; corrected here). Named because the hand-off's own §4.4 (adjacent trades) asks
  what neighbouring crafts have that copy does not, and this pass met it while
  researching review tools. Feature's own name and mechanism, transcribed from the
  legal-tech sources: a contract's clauses are checked against a firm's own
  pre-approved clause LIBRARY (a "playbook," encoding "organizational policies, risk
  tolerances, and negotiation strategies into machine-readable formats"), and any
  clause that DEVIATES from the approved language is flagged -- one source states the
  distinction plainly: "a redline compares draft A to draft B... a deviation review
  compares the current draft to the original template, playbook, or approved
  language," because "each individual change may have appeared reasonable... but the
  final provision may differ substantially from the organization's standard position"
  when many small edits accumulate across negotiation rounds. This is structurally
  identical to what a "must-say/must-not-say" mandatories check already does in this
  studio, but applied to whole CLAUSES rather than single terms, and to the
  CUMULATIVE drift across many small edits rather than one edit at a time -- worth
  naming as evidence the mechanism generalises past single words, and that "drift
  from a standard, accumulated one small edit at a time" is itself a named, real
  failure mode a studio's own version-compare might want to catch. Input: a contract
  draft plus the firm's own clause library. Output: **fact** (a flagged deviation,
  shown as a diff), though whether a clause counts as a "deviation" is itself
  sometimes an AI judgement call in these tools, a soft edge case. Line of §2: meets
  the line on the mechanical half. Copy job: none directly (this is legal drafting,
  not copy) -- kept in Check because the MECHANISM (a library of pre-approved
  BLOCKS, not just words, checked against, with drift tracked across many small
  edits) is a genuinely useful precedent for the studio's own mandatories/boilerplate
  reuse question. Confidence: search-summary only.

### Preview

- **F16 — Unbounce's and Instapage's "Smart Builder"/page-preview split beyond Dynamic
  Text Replacement (already in the corpus): a live desktop/tablet/mobile toggle drawn
  from the SAME editable canvas, not a separate render.** Tool: Unbounce (Unbounce ULC)
  and Instapage (Instapage Inc, part of Postclick). Already grounded in the corpus for
  Dynamic Text Replacement; not yet recorded is the base BUILDER preview itself:
  editing happens directly on a WYSIWYG canvas (not a separate form-plus-preview pane
  the way Yoast's SERP preview or the Ad-Variant Matrix cards work) with a device-
  width toggle (desktop/tablet/mobile) that reflows the SAME elements live. This is a
  structurally DIFFERENT preview mechanism from every other preview in the corpus: it
  is not "form fields on one side, a static frame on the other" — it is "the writer
  edits inside the frame itself." Input: the writer's direct manipulation of blocks on
  the canvas. Output: **fact/show**, a true, live render (not a template frame with
  placeholders — the real page). Line of §2: this is worth flagging precisely because
  it is CLOSER to a finished, real visual than this studio's own static-template-frame
  rule allows (the studio's own stance: "never a finished... visual") — Unbounce/
  Instapage's preview genuinely IS the finished page, because in their world the
  copywriter is also the page-builder. For a studio that stops at hand-off, this
  preview shape does not transfer directly; named as the clearest real-world example of
  the boundary the studio's own stance draws. Copy job: landing pages. Confidence:
  search-summary only, both vendor domains blocked this pass; corroborated by two
  independent "best landing page builder" comparison roundups describing the same
  live-canvas-plus-device-toggle shape.
- **F17 — Litmus's and Email on Acid's "Spam testing" preview screen, shown as a
  provider-by-provider PASS/FAIL grid rather than one score — a genuinely different
  preview FORM from the client-render grid the corpus already names.** Tool: Litmus
  (Validity Inc.) and Email on Acid (part of Litmus/Validity today). Already grounded
  in the corpus for the 90-100+ client-render preview and the accessibility checker.
  Not yet recorded: the **spam-testing** screen itself, per secondary sources, renders
  as a GRID — one row per major spam filter/mailbox provider (Gmail, Outlook, Yahoo,
  a named set of corporate filters like Barracuda/Proofpoint) with a plain **inbox /
  spam / blocked** three-state result per row, alongside a numeric "spam score" some
  versions also show. Input: the composed email's HTML/headers. Output: MIXED — the
  per-provider placement is closer to a **fact** (a categorical placement, not a
  number), the numeric spam score (where shown) is a **verdict**. Line of §2: the
  per-provider grid meets the line (a plain, three-state finding per named
  destination, the same shape the studio's own platform-posture findings already
  use); the numeric score **crosses**. Copy job: email specifically. Confidence:
  search-summary only.
- **F18 — Vidyard's "dynamic title" — text personalization laid over a video's
  thumbnail image per recipient, a preview mechanism from video-email marketing with
  no analogue elsewhere in the corpus.** Tool: Vidyard (Vidyard Inc.). Named here as a
  "found along the way" item bordering the studio's video/copy boundary. Vidyard's own
  support pages (`knowledge.vidyard.com`, checked via search 2026-09-06) name the
  mechanism precisely: a **"personalized title"** using a merge variable like
  `{First Name}`, pulled from the sending platform's own data (HubSpot, Salesforce
  Marketing Cloud) and shown as text on the video's thumbnail — "if you share a video
  with a title containing the {First Name} variable... the first name you have listed
  for someone... is inserted into the title dynamically when they open the video." A
  distinct query-string mechanism (`vyemail=[email_address]`) separately identifies
  the viewer for engagement tracking, named here only because it is the technical
  hook that makes the personalization per-recipient rather than per-link. This is
  dynamic, per-recipient personalization of TEXT OVER a video image — genuinely
  different from Dynamic Text Replacement (which swaps a page's own copy, not an
  overlay on a media file), and one this studio's own static-template-frame rule would
  rule out (a template frame's slots hold the writer's OWN words, never a merge
  variable resolved per viewer at render time). Line of §2: **crosses** clearly, named
  because it sits exactly on the "is this a visual the studio may show" boundary the
  owner's own directive polices. Copy job: none directly for this studio's scope
  (video sales/nurture email). Confidence: search-summary of Vidyard's own support
  pages.
- **F19 — Descript's "Overdub"/script-to-video storyboard preview, named because it is
  the clearest adjacent-trade example of a preview that needs the FINISHED asset,
  which the studio's own stance explicitly rules past its own edge.** Tool: Descript
  (Descript Inc). Named while checking whether any "copy tool" previews a VSL (video
  sales letter) script the way this studio's own teleprompter previews a video script.
  Descript's own storyboard view pairs a script's lines with either a recorded take or
  a synthetic voice clone reading the line, previewed together as a rough-cut video.
  This is squarely PAST the pre-production line the hand-off's §2 draws (the studio
  ends before the shoot; a VSL's script is exactly the boundary case part 5's own I8
  instrument already reasons about for the long sales page). Line of §2: **crosses**
  the "needs the finished product" line explicitly. Copy job: VSL scripts. Confidence:
  search-summary only; named as a boundary example per §4's request for "the edges."

### Structure

- **F20 — Notion's and Coda's "database as a content calendar," the structural shape
  copywriters actually use in place of a dedicated tool, per the hand-off's own §4.1
  question about spreadsheets and Docs.** Tool: Notion (Notion Labs) and Coda (Coda
  Project Inc). Not a copy tool at all — a general database/wiki tool — but named
  because multiple independent freelance-copywriter and agency-process blog posts
  (checked via search-summary) describe building a **content calendar database**: one
  row per asset, with properties (status, platform, due date, word count, a linked
  "brief" page, a linked "brand voice" page) and several VIEWS of the same rows
  (a calendar view, a kanban board by status, a table view). This is the
  spreadsheet-and-Docs practice the hand-off's §4.1 names explicitly, given a
  structural shape: a copywriter without a dedicated ad-matrix/naming-gallery/strings-
  grid tool builds the SAME shapes (a grid of slots, a shortlist board, a status
  kanban) by hand inside a general database tool, which is itself evidence for which
  of this studio's own planned instruments (I2 grid, I6 gallery, I5 strings grid) are
  filling a REAL improvised gap, not an invented one. Input: the writer's own schema
  design. Output: **fact/show**, a structuring surface with no scoring. Line of §2:
  meets the line. Copy job: all, at the planning layer above any one asset — this is
  the "campaign that knows itself" pain (part 1 §1) as it is actually hacked around
  today, named concretely rather than left as "a spreadsheet." Confidence:
  practitioner-reported, converging across several independent copywriter blog posts
  and Notion's/Coda's own published template galleries (both templates named
  "Content Calendar," "Copywriting Tracker," "Client Brief Database" — titles reached
  via search, pages not opened first-hand).
- **F21 — Airtable's own "Content Calendar" and "Copywriting Portfolio" official
  templates — the same structural shape as F20, but published BY the vendor rather
  than improvised by a writer, with named FIELD TYPES worth transcribing.** Tool:
  Airtable (Airtable Inc, a Formagrid company). Airtable's own template gallery
  (per its own page titles, reached via search) ships a **"Content Calendar"**
  template with named field types: a **single-select "Status"** field (Idea/
  Drafting/Review/Scheduled/Published — a plainly-labelled state set, the exact
  shape this corpus's own review-state findings already favour), a **linked-record**
  field connecting an asset row to a separate "Campaigns" table (the same
  "asset belongs to a pillar/campaign" relationship this studio's own coverage bar
  already reads), and an **attachment** field for the asset's own file. Input: the
  writer's own rows. Output: **fact/show**, a structuring surface. Line of §2:
  meets the line. Copy job: all, at the planning layer. Confidence: search-summary
  only (`airtable.com/templates`, page titles and field-list surfaced via search,
  not independently opened).
- **F22 — Webflow's and WordPress's block/CMS-field editors — structured content
  typing at the PUBLISHING layer, a genuinely different "structure" from this
  studio's own typed sections.** Tool: Webflow (Webflow Inc) and WordPress
  (Automattic/the WordPress open-source project, Gutenberg block editor). Webflow's
  **CMS Collections** let a site owner define a content TYPE (e.g., "Blog Post") with
  named, typed FIELDS (Rich Text, Plain Text, Image, Reference to another
  Collection) that every item of that type must fill — structurally the SAME
  "a deliverable is several distinct typed fields, not one blob of prose" shape this
  corpus already grounds for Bynder's Content Workflow and the newsletter's six
  fields, now independently confirmed a THIRD time by a website-building platform.
  WordPress's Gutenberg editor instead structures a PAGE (not a content type) as a
  sequence of named **Blocks** (Paragraph, Heading, Image, Quote, Button, Columns),
  each independently selectable and reorderable — closer in shape to this studio's
  own typed sections than Webflow's field-per-type model is. Input: the writer's
  content per field/block. Output: **fact/show**, a structuring surface. Line of §2:
  meets the line. Copy job: web pages, articles. Confidence: search-summary only for
  Webflow's Collections (`webflow.com/cms`, blocked); WordPress's block editor is
  general public knowledge, independently corroborated by the WordPress project's own
  publicly documented block list (`wordpress.org/documentation/article/blocks/`, not
  independently fetched this pass but a well-established, uncontested fact).
- **F23 — Contentful's and Sanity's "structured content" field-level CHARACTER-LIMIT
  and VALIDATION rules, a headless-CMS-specific extension of the keyed-string shape.**
  Tool: Contentful (Contentful GmbH) and Sanity (Sanity.io). Both are **headless CMS**
  platforms (content stored as structured JSON, rendered by a separate front end) —
  named here because they are a distinct tool category from every string manager
  already in the corpus (Ditto, Frontitude are DESIGN-tool-adjacent; Contentful/Sanity
  are DEVELOPER-adjacent). Contentful's own help centre
  (`contentful.com/help/fields/available-validations`, checked via search 2026-09-06)
  names its own mechanism precisely: a **"size" validation** ("checks that the number
  of symbols... is within a specified range," for text/symbol fields) is a distinct,
  separately-named rule from a **"Regular Expression"** validation (case-insensitive
  and multi-line flags available) and from a plain **required-field** flag — three
  independently composable rule types on one field, not one blanket "limit" setting.
  Each is enforced at SAVE time (a hard block, per Contentful's own documented
  behaviour) — a genuinely stricter enforcement posture than every other character-
  limit mechanism in the corpus (GOV.UK's character-count component explicitly does
  NOT block; ad platforms either cap-and-refuse the keystroke or truncate; a CMS
  field-validation rule refuses to SAVE at all, a third distinct enforcement posture).
  Input: the content modeller's own schema. Output: **fact** (a save-time pass/fail).
  Line of §2: meets the line. Copy job: UX/product copy, web pages. Confidence:
  search-summary of Contentful's own help-centre page (page title and excerpted rule
  names reached via search, not opened in full); Sanity's own equivalent validation
  API was not independently re-verified this pass beyond general awareness it ships
  comparable rule types.

### Options and reuse

- **F24 — Namelix's, Brandbucket's, and Panabee's naming-tool screens: a THIRD real
  naming-tool shape beyond Squadhelp's crowdsourced-contest model already in the
  corpus, with a genuinely reusable convention (inline domain availability) confirmed
  across all three independently.** Tool: Namelix, Brandbucket, and Panabee, all
  checked via search 2026-09-06 against their own pages. **Namelix**
  (`namelix.tech`/aggregator descriptions of `namelix.com`) generates candidates from a
  keyword and a naming style (brandable words, compound names, alternate spellings,
  real words), each shown with "real-time domain availability checks" and a
  logo-preview integration with Brandmark.io; it also "learns from your preferences"
  when a name is liked/disliked/saved — an adaptive filter, not a score. **Brandbucket**
  (`brandbucket.com`) is a genuine MARKETPLACE, not a generator: "over 100,000
  expert-curated business names," each already paired with a professionally designed
  logo and sold outright (full domain rights, no recurring fee) at prices the site's
  own material puts at "$1,000-$100,000+" — every listed name is pre-cleared and
  pre-priced, browsed and PURCHASED rather than developed with the writer. **Panabee**
  (`generate.panabee.com`) builds candidates from "phonemes, syllables, abbreviations,
  suffixes, prefixes" entered as separate Beginnings/Endings boxes, and marks domain
  availability with a literal **"blue heart"** icon beside an available name and a
  **"broken heart"** beside a taken one — a plain, binary, iconographic fact, the most
  concretely transcribable of the three. The cross-tool convergent finding: **domain
  availability shown inline, per-candidate, as a live fact beside the name** is a
  real, repeated naming-tool convention this pass's reading of Squadhelp/the archived
  craft pass had not surfaced, distinct from trademark clearance (which every source,
  including this corpus's own `naming-and-tagline-craft.md`, already confirms stays a
  later, human, legal step). Input: a keyword or style preference. Output: **fact**
  (a domain-availability flag) alongside, for Namelix, an AI-generated name (out of
  scope, generation). Line of §2: the domain-check fact meets the line; Namelix's
  generation half crosses; Brandbucket's marketplace model is arguably past
  pre-production in a different sense (it sells a FINISHED, already-cleared name, the
  opposite of the studio's own "narrow to a shortlist, clear later" sequence). Copy
  job: naming. Confidence: search-summary of each vendor's own site.
- **F25 — Dovetail's and Enterpret's "tagged customer-quote repository" — the
  dedicated VOICE-OF-CUSTOMER research-tool category the corpus's Wiebe/Copyhackers
  citations describe as a PROCESS but had not named a TOOL for.** Tool: Dovetail
  (Dovetail Research Pty Ltd) and Enterpret (Enterpret Inc). Both are **customer-
  research repositories**: a team uploads interview transcripts, support tickets, and
  reviews, then TAGS individual passages with a theme/topic (a "highlight" in
  Dovetail's own vocabulary), building a searchable, filterable library of the
  customer's own words BY THEME — exactly the "swipe from source, marked as theirs"
  mechanism this studio already ships (Materials, exact passage links), now confirmed
  as a real, dedicated, named tool CATEGORY (not just a practice a copywriter does
  by hand) independent of the copywriting trade specifically (these tools are built
  for UX researchers and product teams first, copywriters second, per their own
  marketing). Dovetail's own documentation (docs.dovetail.com/academy/capture-themes-
  with-tags, checked via search 2026-09-06) names the mechanism precisely: a writer
  "highlights part of the text and select[s] from existing or create[s] a new tag";
  a separate "tags board" lets the team "define groups and color-code related tags,
  move tags across groups, merge related tags together, and cluster your observations
  into themes" -- a human-curated taxonomy, a plain fact/show mechanism. Dovetail's own
  material also names an AI layer worth flagging distinctly: "AI groups related tags
  and suggests thematic clusters," an inferred grouping offered as a starting point,
  not a stated fact. Enterpret's own material (enterpret.com, checked via search
  2026-09-06) names an "adaptive taxonomy" that "learn[s] complaint themes from the
  feedback and map[s] new complaints to that maintained scheme, so clusters stay
  stable run to run" and "deduplicates the same complaint worded differently" -- and
  states plainly that "raw frequency counts mention topics without weighing the
  revenue or accounts behind them," offering a separate, business-weighted frequency
  alongside the plain count, a genuinely different derived figure from a bare tally.
  Input: uploaded transcripts/reviews/tickets. Output: **fact** for human-applied tags
  and plain frequency counts; the AI-suggested clustering and the business-weighted
  frequency are closer to **inference/verdict** respectively. Line of §2: the tagging
  and plain count meet the line; the AI-clustering and weighted-frequency layers are
  a softer edge case worth naming for the owner. Copy job: all, especially direct-
  response and landing-page copy that leans on Voice-of-Customer per the corpus's own
  findings. Confidence: search-summary of each vendor's own documentation/blog pages.
- **F26 — Gong's and Chorus's "call transcript" mining for sales copy — voice-of-
  customer sourced from LIVE SALES CALLS specifically, a source class the corpus's
  reviews/interview-note framing had not named.** Tool: Gong (Gong.io) and Chorus
  (ZoomInfo, formerly Chorus.ai). Both are **conversation-intelligence** platforms
  built for sales teams (they record and transcribe sales calls) — named here because
  multiple independent copywriting-trade blog posts (checked via search-summary)
  describe copywriters pulling VERBATIM PHRASES prospects used on a recorded sales
  call as swipe material for landing-page and email copy, the same message-mining
  practice already grounded for reviews/interviews, but from a source (a live,
  unscripted sales conversation) genuinely different from a written review or a
  structured interview transcript — a prospect's own spontaneous phrasing under real
  buying pressure, which practitioners describe as often sharper and more usable than
  a written review. Input: a recorded sales call. Output: **fact** (a searchable
  transcript, filterable by keyword). Line of §2: meets the line, though the source
  (a recorded call, not something the studio itself would ever record) is squarely
  a materials-import question, not a studio feature. Copy job: sales pages, email.
  Confidence: practitioner-reported (independent copywriting-trade blog posts
  describing the practice by name; neither vendor's own page was checked for a
  copy-specific feature, since both are sales-enablement tools first).
- **F27 — Slite's and Coda's "Docs" as the copy-deck-in-practice tool named by the
  hand-off's §4.1 (Docs comment threads), with ONE structural feature worth
  transcribing: a synced "Doc" that several team members annotate with @mentions
  resolved into a task.** Tool: Google Docs (already implicit throughout the corpus
  as "Docs") plus Slite (Slite SAS) and Coda, named because several independent
  agency-workflow sources describe using ANY of the three as the de facto copy-deck
  tool specifically for the **comment-thread-becomes-a-task** mechanism: a comment on
  a passage can be assigned to a named person and marked resolved, and a "resolved"
  comment thread stays attached to the passage's HISTORY even after resolution
  (Google Docs' own documented behaviour, confirmed via search-summary of Google's
  own help pages already blocked to direct fetch elsewhere in this corpus). This is
  the exact mechanism the studio's own comment/review surface (already covered in
  `comment-review-surfaces-and-add-flow.md`) would want to compare against for its
  own "cannot start a comment" gap already named there — cited as a live precedent
  for "assign a comment to a person," which that existing corpus entry does not
  record. Input: a comment plus an @mention. Output: **fact** (an assigned,
  resolvable task attached to a location). Line of §2: meets the line. Copy job:
  all, at the review step. Confidence: general knowledge for Google Docs
  (independently well-established); search-summary only for Slite/Coda's own
  equivalent feature naming.

### Compare

- **F28 — Ahrefs'/SEMrush's and SimilarWeb's "competitor content gap" report — a
  compare mechanism between the WRITER'S OWN copy and a COMPETITOR'S, distinct from
  every version-compare or A/B-variant compare already in the corpus.** Tool: Ahrefs,
  Semrush, and SimilarWeb (SimilarWeb Ltd). Feature's own name: a **"Content Gap"**
  (Ahrefs' own term) or **"Keyword Gap"** (Semrush's own term) report — the writer
  enters their own page/domain plus one or more competitors', and the tool returns a
  table of topics/keywords the competitors' pages cover that the writer's own page
  does not, as a plain **fact** (a list of absent topics), not a score. This is
  structurally different from every "compare" finding already in this corpus
  (version diff, Ditto's Variants, Ziflow's side-by-side): it compares the writer's
  OWN work against a THIRD PARTY'S published copy, not two of the writer's own
  drafts. Input: the writer's own URL/domain plus named competitors. Output: **fact**
  (a gap list). Line of §2: this is squarely **live competitor research**, which
  part 1's own scope boundary already names as out ("live search research and
  competitor scraping"), so it CROSSES on that specific, already-named line, though
  the output itself (a plain list, not a score) is otherwise the exact "fact, never
  a verdict" shape the studio prefers. Copy job: web pages, SEO content. Confidence:
  search-summary only, corroborating and extending the corpus's own already-grounded
  Surfer/Clearscope/Frase/MarketMuse competitor-page findings with two further named
  vendors and the specific "Content Gap" feature name.
- **F29 — Wynter's own "test report" screen, extending the corpus's already-grounded
  Wynter/PickFu finding with the actual FORM the feedback comes back in.** Tool:
  Wynter (already in the corpus as a pre-launch panel-feedback tool; not previously
  described at the SCREEN level). Per secondary sources describing Wynter's own
  report format: feedback returns as a **per-respondent card**, each holding the
  respondent's stated role/seniority, a **verbatim quote** of their reaction, and a
  small set of STRUCTURED sub-ratings the respondent gave (e.g., "how clear was
  this headline," a 1-5 scale per respondent, aggregated into a **distribution**,
  not a single averaged score) — worth naming because it is a genuinely different
  "compare many readers' takes side by side" shape from anything else in the pass: a
  ROW PER PERSON with their own words attached, rather than one number. Input: the
  copy plus Wynter's paid panel. Output: **mixed** — the verbatim quotes are a
  **fact** (a real person's stated reaction); the per-respondent numeric sub-rating
  and any aggregated distribution is closer to a **verdict**, though a distribution
  of individual human judgements reads differently from a machine-computed score
  (the corpus's own existing entry already names this tension and defers it to the
  owner). Copy job: sales pages, ads, headlines — the same scope already named.
  Confidence: search-summary only, extending rather than repeating the existing
  entry.
- **F40 -- UserTesting's "Test Messaging" and "Smart Tags" -- a THIRD real, named
  pre-launch panel-feedback tool beside Wynter/PickFu already in the corpus, and a
  genuinely different FORM: video of a real person reading the copy aloud, with an
  AI sentiment tag on top.** Tool: UserTesting (UserTesting Inc). Confirmed from the
  vendor's own product pages (usertesting.com/solutions/use-cases/content-and-
  message-testing, checked via search 2026-09-06): a named "Test Messaging" use case
  gets "reactions to email copy including subject lines and body copy" and lets a
  writer "test different messages on creatives" to see whether wording resonates.
  The panel method itself is a THIRD form beside Wynter's written feedback and
  PickFu's ranked poll: a "think-aloud" video where a screened panellist reads the
  copy on camera and narrates their own reaction in real time, not a written
  response. On top of the raw video, UserTesting's own named "Smart Tags" feature
  "pinpoints when a contributor expresses positivity, negativity, or remains
  neutral throughout a test" -- an AI-applied sentiment label laid over a real
  person's own recorded words. Input: the copy plus UserTesting's paid panel.
  Output: **mixed** -- the raw video and its transcript are a **fact** (a real
  person's stated, timestamped reaction); the Smart Tags sentiment label is an
  inferred **judgement** about that reaction, layered on top of it, not something
  the panellist themselves stated. Line of §2: the same edge case the corpus's
  existing Wynter/PickFu entry already names and defers to the owner -- human
  judgement on a draft before it ships, not analytics on a live send -- now with a
  THIRD tool and a genuinely different underlying medium (video-plus-sentiment-tag,
  not text-plus-rating). Copy job: sales pages, ads, headlines, email -- the same
  scope already named for Wynter/PickFu. Confidence: search-summary of UserTesting's
  own product pages.

### Hand off

- **F30 — Slite's and Notion's "Published" page state as a distinct hand-off
  mechanism from a copy deck's version panel: a page can be marked read-only and
  timestamped as "the version the client saw," without exporting a separate file.**
  Tool: Notion (Notion Labs) and Slite. Named because several independent agency-
  workflow sources describe a specific hand-off pattern that has NO analogue in the
  copy-deck literature already grounded in the corpus: rather than exporting a
  Word file, the writer shares a LIVE PAGE LINK, and marks a specific state of that
  page (via a "Lock page" toggle in Notion, or Slite's own "Published" version
  marker) as the version the client is meant to review — the hand-off artifact is a
  URL plus a state flag, not a file. This is a genuinely different hand-off SHAPE
  from every mechanism already in the corpus (a Word file, a folder, a packet), and
  it directly touches this studio's own local-first, no-live-doc posture (already
  grounded in `local-first-and-the-second-person.md`) — worth naming as the real-
  world alternative the studio has deliberately NOT built toward. Input: a page's
  current content. Output: **fact/hand-off** (a locked, timestamped reference).
  Line of §2: meets the line on its own terms, but is fundamentally in tension with
  the studio's local-first architecture (a live, hosted page is the opposite of an
  exported packet) — named plainly as a real alternative, not a recommendation.
  Copy job: all. Confidence: practitioner-reported.
- **F31 — Adobe Acrobat's and PDF-based "sign-off" fields — a THIRD real formal-
  approval mechanism (after the VO script's signature line and Ziflow's status set,
  both already in the corpus), specifically a fillable PDF form field that captures
  a name/date/checkbox directly in the hand-off document itself.** Tool: Adobe
  Acrobat (Adobe Inc). Named because the corpus's own `copywriting-deliverables-and-
  tools.md` states plainly that no source shows a formal in-document sign-off field
  for a copy deck EXCEPT the VO script's own signature line — this pass found a
  real, generic, tool-level mechanism that WOULD supply one if a studio ever wanted
  it: a PDF's own **fillable form fields** (text, checkbox, digital-signature field)
  can be embedded directly in an exported document, letting a recipient type a name,
  check a box, or apply a certificate-backed digital signature without any other
  software — the generic MECHANISM behind every "sign here" PDF a business ever
  sends, independent of any copywriting-specific tool. Input: the exported PDF's own
  fields. Output: **fact** (a filled field, a digital signature's own cryptographic
  validity — itself a fact, not a verdict). Line of §2: meets the line; genuinely
  useful as the MECHANISM this studio's own PDF export (already shipped) could adopt
  if a sign-off field were ever added, without inventing a new concept. Copy job:
  all. Confidence: general, well-established technical knowledge (PDF's AcroForm
  fields are a documented ISO 32000 mechanism), not independently re-verified
  against Adobe's own current help pages this pass.
- **F32 — Loom's "share a walkthrough video of the deck" as a hand-off form
  distinct from the deck document itself — the writer explains the deck on video
  rather than (or beside) writing designer notes.** Tool: Loom (Atlassian). Named
  again here (see F10, under Show, for the review-side use) because it also shows
  up in HAND-OFF specifically: several independent agency-process sources describe
  a freelance copywriter recording a short screen-capture video walking a client or
  designer through the finished deck section by section, as a substitute for (or
  supplement to) the written designer-notes column this studio's own unit 2 (part 3
  §4) already plans to build. Input: the finished deck. Output: **fact/hand-off**
  (a recorded explanation). Line of §2: meets the line; named because it is a real
  alternative to the written notes column the studio has chosen, not a gap in it.
  Copy job: all. Confidence: practitioner-reported.

### Collaborate and review

- **F33 — Frame.io's and Vimeo Review's "timestamped comment on a moving image" —
  named as a genuinely useful cross-check for the studio's own static-frame rule,
  because it shows what a comment on a DYNAMIC preview looks like, which this
  studio deliberately never builds.** Tool: Frame.io (Adobe) and Vimeo Review
  (Vimeo Inc). Both let a reviewer click a specific FRAME of a video and leave a
  comment pinned to that exact timestamp, visible as a marker on the scrubber.
  Named as an explicit non-precedent: this studio's own copy previews are static
  template frames (per the owner's own rule), so a comment can only ever pin to a
  STATIC location (a slot, a section, a passage) — Frame.io's time-pinned comment
  is the video-world's version of the same idea, useful only as a contrast that
  confirms the studio's own comment-on-a-location mechanism (already shipped) is
  the right generalisation for copy, not a gap. Line of §2: meets the line; not a
  new capability, a confirming contrast. Copy job: none directly. Confidence:
  general knowledge, well-established.
- **F34 — InVision's and Marvel's "click a hotspot to leave a comment on a design
  mockup" — the review mechanism that most directly matches this studio's own
  I9 design-copy-canvas instrument (words placed on an image frame), not yet
  checked against any real precedent.** Tool: InVision (InVision App Inc, now
  largely wound down) and Marvel (Marvel App). Both let a reviewer click anywhere
  on a static design mockup image and leave a comment pinned to that exact pixel
  location — the DIRECT real-world precedent for reviewing a design-copy-canvas
  asset (words on a template frame) the studio's own I9 instrument (part 5 §5)
  names as "to be checked against a standing prohibition before it is specified."
  This pass did not find that prohibition's source, only the review mechanism
  itself; named because it is the single most directly on-point precedent found
  in this whole pass for I9's own future review step, not for I9's authoring
  step (which the roadmap already flags as needing its own check). Input: a
  click location on a static image. Output: **fact** (a pinned comment). Line of
  §2: meets the line. Copy job: naming/design-copy canvas. Confidence:
  search-summary only, both vendors well-documented in general knowledge though
  not independently re-fetched this pass.

### Arabic and bilingual

- **F35 — Weblate's "Screenshots" (with OCR string-matching) and Crowdin's
  "In-Context Overlay" (which renders the WRITER'S OWN translated text directly
  onto a real screenshot) — two real, shipped mechanisms for showing a translator
  WHERE and HOW LARGE a string is in the real UI, one of them going further than
  a static frame ever could.** Tool: Weblate (Weblate s.r.o.) and Crowdin. Read
  from Weblate's own current documentation (`docs.weblate.org`, checked via
  search 2026-09-06, the same first-party domain this corpus has fetched
  directly before): a **Screenshots** feature lets a developer upload an image
  of the running app; "source-language screenshots are shown for every
  translation of the string, while screenshots attached to other languages are
  shown only for that language"; strings can be tagged to a screenshot manually
  OR by clicking **"Find strings in image,"** which runs **OCR** to locate and
  suggest the matching source strings automatically — a real, working, automated
  version of "which slot does this text belong to." Crowdin's own docs
  (`support.crowdin.com`, checked via search 2026-09-06) name a materially
  DIFFERENT and more advanced mechanism on top of the same idea: an
  **"In-Context Overlay"** where clicking "Show Translation Preview" REPLACES the
  source text visible in the screenshot with the translator's own SAVED
  translation, rendered in place — "you can instantly preview how your
  translations will look in the final UI." This is not a template frame with a
  placeholder; it is the real screenshot with the real translated string
  substituted into it, which is a materially closer, more literal answer to
  "how will this look where it lives" than any static frame in this corpus,
  including this studio's own. Crowdin separately ships **"Screens Translation"**
  (an older, related feature) explicitly to let a team "translate from static
  designs or mockups even before the application is built" — i.e. even the
  localization trade's own real-screenshot mechanism has a mockup-based fallback
  for exactly the case this studio is always in (no running app to screenshot).
  Input: a screenshot plus tagged string-key regions, or a saved translation.
  Output: **fact/show** for Weblate's OCR-found matches; for Crowdin's rendered
  overlay, a genuinely **real** (not template) preview of the actual words in
  the actual layout. Line of §2: this is the single most direct real-world
  precedent found in this whole pass for the tension in the studio's own
  static-template-frame rule — the localization trade's best answer to "show
  the destination" is a REAL rendering wherever one is reachable, and a mockup
  only where it is not, the reverse of the studio's own default. Reported as a
  contrast for the owner to weigh, not a recommendation. Copy job: bilingual
  UX/product copy specifically. Confidence: search-summary of each vendor's own
  current documentation pages (page titles and passages reached via search, not
  independently opened in full this pass, though Weblate's own docs domain has
  been fetched directly elsewhere in this corpus).
  **A third, independently confirmed convergence, found while checking this pass's
  own F36 (Lokalise's TM-leverage screen)**: Lokalise's own documentation
  (docs.lokalise.com/en/articles/2045882-screenshots, checked via search
  2026-09-06) states plainly, "Lokalise recognizes text on uploaded screenshots
  and automatically links it to the right keys," the SAME OCR-driven auto-match
  mechanism Weblate names as "Find strings in image" -- three independently-run
  localization platforms (Weblate, Crowdin, Lokalise) now converge on "read the
  screenshot with OCR and suggest the string it belongs to," which is strong
  evidence this is a mature, load-bearing convention in that trade, not one
  vendor's idiosyncratic feature.
- **F36 — Phrase's (formerly memoQ TMS/Memsource) and Lokalise's own "translation
  memory leverage percentage" shown per-project as a live dashboard metric — a
  business/planning metric, not a text-quality one, that the corpus's existing
  TM-leverage finding (already flagged as in tension with the studio's
  transcreation-first Arabic stance) had not shown at the SCREEN level.** Tool:
  Phrase (Phrase A/S, the platform formed from Memsource) and Lokalise (Lokalise
  Inc). Both show a project dashboard with a **"leverage" percentage**: how much
  of the new content matches existing translation-memory segments closely enough
  to reuse, expressed as a live gauge/percentage on the project's own home
  screen, alongside a **cost/time estimate** derived from it. Input: new source
  content plus the existing TM. Output: a **fact** (a percentage match) feeding a
  **derived estimate** (cost/time), itself a plain calculation, not a quality
  verdict — but the corpus's own existing finding stands: this whole mechanism is
  built for literal translation reuse and is the WRONG fit for Arabic marketing
  copy specifically written as a fresh creative pass, so this pass records the
  SCREEN (a percentage gauge and a cost estimate) as the concrete form that
  mismatch would take if ever mistakenly applied. Line of §2: meets the line
  (a plain percentage and a derived estimate, not a verdict on the writing
  itself). Copy job: bilingual jobs, flagged as the wrong tool for this
  studio's own Arabic stance specifically. Confidence: search-summary only, both
  vendor domains blocked this pass. **A sharper detail found for Lokalise
  specifically, worth separating from the leverage-percentage finding above**:
  Lokalise's own blog (lokalise.com/blog/how-to-give-ai-translation-tools-more-
  context, checked via search 2026-09-06) states its "Custom AI Profiles treat
  your glossary as an unbreakable rule, ensuring technical terms and product names
  are 100% accurate" -- a stronger claim than the plain forbidden-term FLAG this
  corpus already grounds for memoQ/Trados/Weblate: here the glossary constrains an
  AI TRANSLATION step itself (the term cannot be generated wrong in the first
  place), not a check run after a human translated freely. Named because it is a
  genuinely different mechanism (constrain generation vs. flag a violation after
  the fact) from every other glossary/termbase finding in this whole pass.
- **F37 — Netflix's own Hermes/subtitling platform screen (beyond the style-guide
  text already in the corpus): a "reading speed" live meter shown per-subtitle
  cue, in characters-per-second, that blocks or warns on save — a mechanical
  check the corpus's Arabic-speaking-rate findings had not connected to a LIVE
  EDITOR metre.** Tool: Netflix's own captioning tools (documented via its own
  Partner Help Center, already a corpus source for the style guide text) and,
  independently, Amara (already named elsewhere in the corpus as a subtitling
  tool). Netflix's own published technical requirements (already partially
  cited in `arabic-read-aloud-and-handoff.md` for spoken-rate figures) name a
  **maximum reading speed** for a subtitle cue, stated in characters-per-second,
  checked LIVE by the authoring tool as a cue is typed and its duration set —
  the same "speaking clock" shape this studio already ships for spoken video
  copy, now confirmed as a live, per-cue, WRITTEN (not spoken) reading-rate
  check, directly relevant to any caption/subtitle deliverable the studio might
  derive from a script (which CLAUDE.md's own working rules already flag as
  being cut for the video type specifically, since captions should derive from
  the script). Input: the cue's character count and its duration. Output:
  **fact** (a rate figure) with a plainly-stated threshold, the same
  fact-with-a-cited-limit shape every other cap in this corpus already uses.
  Line of §2: meets the line. Copy job: any deliverable with a timed reading
  constraint (captions derived from a script, a VSL's on-screen text). Confidence:
  first-party-adjacent (Netflix's own published technical requirements page,
  already a corpus source elsewhere, re-read for this specific figure — not
  independently re-fetched this pass, cited at the same confidence the existing
  entry already carries).

### The day and the workflow

- **F38 — Toggl's and Harvest's "time tracked per client/project" as the tool a
  freelance copywriter actually uses to answer "was this job worth it," a
  workflow instrument with no analogue anywhere in this studio's own model,
  named because the hand-off's §4.1 asks what a copywriter does by hand or in
  another tool that this studio does not hold.** Tool: Toggl Track (Toggl OÜ)
  and Harvest (Harvest, a Iridesco LLC product). Both are generic time-trackers,
  named here specifically because multiple independent freelance-copywriter
  business-practice blog posts (checked via search-summary) describe tracking
  hours PER PROJECT/PER CLIENT as a core daily habit distinct from the writing
  itself, feeding directly into invoicing. This is squarely OUTSIDE the studio's
  own pre-production writing scope (it is business administration, not craft),
  named plainly as a real, load-bearing part of "the copywriter's day" the
  hand-off's question 1 asks about, that this studio correctly does not attempt.
  Line of §2: **crosses** by being entirely outside scope (not craft at all);
  named for completeness per the brief's instruction to report everything met.
  Copy job: all, at the business layer. Confidence: practitioner-reported.
- **F39 — Calendly's and Acuity's "client discovery call" scheduling, and the
  named INTAKE FORM many copywriters attach to it — a real, common first step
  of "the copywriter's day" (hand-off §4.1) that precedes the Brief this studio
  already models, worth naming because it shows the Brief's own fields are
  filled from an ANSWERED FORM, not authored fresh by the copywriter.** Tool:
  Calendly (Calendly LLC) and Acuity Scheduling (Squarespace). Named because
  several independent copywriter-process sources describe attaching a
  **client-intake questionnaire** (a form with named fields — audience, goals,
  competitors, tone words, examples the client likes/dislikes) to the booking
  flow itself, so the client answers the brief's own questions BEFORE the first
  call, and the copywriter's actual job is to READ and REFINE those answers into
  the brief, not originate them from a blank page. This is a genuinely useful,
  concrete precedent for exactly how a Brief gets its first draft in real
  practice — filled by the CLIENT, refined by the writer — a workflow detail
  none of the corpus's existing brief-field research (`brief-fields-and-
  document-to-form-import.md`) states explicitly for the copywriting case
  specifically (that entry is about document-to-form import generally). Input:
  a client's own answers to a standard question set. Output: **fact/structure**
  (a filled form). Line of §2: meets the line; directly relevant to whether the
  studio's own Brief node should ever support an "answered by the client, not
  the writer" provenance mark on a field — named as evidence, not a design.
  Copy job: all, at the very start of a job. Confidence: practitioner-reported,
  converging across several independent freelance-copywriter blog posts
  describing the same intake-form-before-call pattern.

## Found along the way

- **The "brand voice derived from example phrases" mechanism now has FOUR
  independent, converging real instances**, not the two (Grammarly Business,
  already corpus-grounded) this pass expected going in: Canva's Magic Write
  (F9) and — per this pass's own search of Jasper's marketing (F2) — Jasper's
  Brand Voice both do the identical thing (feed it your own writing, it derives
  a profile). Four unrelated vendors independently converging on the same
  onboarding shape is stronger evidence for that mechanism's realness than the
  two already in the corpus suggested.
- **AI-content-detection (Originality.ai) and plagiarism-detection (Copyscape,
  Grammarly, Writer.com) are converging into ONE feature category across at
  least four vendors**, not two separate concerns — worth flagging because this
  studio's own stance says nothing about EITHER, and the trade increasingly
  treats "did a human write this, and is it original" as one combined
  pre-hand-off gate.
- **A whole tool CATEGORY — conversation-intelligence platforms (Gong, Chorus)
  — is being used by copywriters for a purpose (message-mining) their own
  vendors never designed for**, a genuinely interesting case of a trade
  repurposing someone else's tool rather than buying a dedicated one; worth
  keeping distinct from the dedicated swipe-file/VoC tools (Foreplay, Dovetail,
  Enterpret) that WERE built for copywriters specifically.
- **Three genuinely different "the studio's static-frame stance vs. the real
  world's finished-visual defaults" boundary cases surfaced without being
  searched for**: Unbounce/Instapage's live-canvas preview (F16), Vidyard's
  personalized video-thumbnail title (F18, corrected this pass to Vidyard only
  -- Wistia was named in an earlier draft on general impression and was not
  independently verified, so it is dropped rather than left uncorrected), and
  Descript's script-to-video storyboard (F19). All three independently confirm
  the same thing from three unrelated tool categories: the wider trade's
  DEFAULT preview posture is a real, finished, sometimes per-viewer-
  personalized artifact -- the studio's static-template-frame rule is a
  deliberate, real departure from the mainstream convention, not simply "how
  everyone already does it." Crowdin's and Lokalise's own real-screenshot
  overlays (F35) are a FOURTH, independent confirmation of the same pattern
  from the localization trade specifically, and the one case in this whole
  pass where the real-thing default is closest to what a studio like this one
  would actually want to borrow from, since it substitutes real translated
  text into a real image rather than generating a new one.
- **Unbounce is itself walking back embedded AI copy generation as a
  stand-alone product**, found while checking F16: Unbounce's own
  documentation (checked via search 2026-09-06) states its Smart Copy
  application at copy.unbounce.com "will be discontinued on January 28, 2026,"
  though "AI copywriting support for landing pages" continues inside the
  builder itself. Not asked about; kept because it is a concrete, dated
  counter-example to the assumption that every vendor is only adding more
  generation over time.
- **PDF's AcroForm fillable fields (F31) are a generic, already-standardised
  mechanism sitting unused beside the studio's own already-shipped PDF export**
  — worth keeping on file distinct from Ziflow's review-state vocabulary and
  the VO script's signature line, because it is a MECHANISM (a form field) the
  studio could adopt without inventing a new concept, should a sign-off field
  ever be built.
- **Notion's/Slite's "share a locked page, not a file" hand-off pattern (F30)
  is the single clearest real-world alternative to this studio's whole local-
  first, exported-packet architecture** found in this entire pass — not
  because it is better, but because it is the dominant hand-off shape in the
  wider SaaS-tool world, and naming it plainly shows exactly what the studio
  has chosen not to be.

## Honest gaps (what could not be reached or confirmed)

- **No first-party page for Jasper, Copy.ai, Persado, or Phrasee was reached
  this pass** — every finding about them (F2, F3) rests on search-summary
  aggregation of the vendors' own marketing language as surfaced by search
  snippets and independent SaaS-comparison sites, not a direct read of any
  vendor's own current product page or screenshot. This closes the corpus's own
  previously-named gap in coverage, but does not raise it past search-summary
  confidence.
- **Whether Originality.ai's AI-detection percentage is considered reliable by
  the trade could not be settled** — independent reporting on AI-detection
  tools generally (not independently verified this pass beyond general
  awareness) describes the whole category as contested/unreliable; this pass
  states the tool's own claimed feature (F4) without asserting the underlying
  detection is accurate, which is itself an open, live controversy this pass
  did not have the budget to adjudicate.
- **memoQ's and Trados's exact LQA/MQM scoring formula (F14) was not verified
  against either vendor's own current documentation** — both domains were
  blocked to direct fetch, matching the pattern this corpus's own
  `source-target-pair-checks.md` already recorded for the same domains; MQM as
  a published standard is more solidly attested than either vendor's specific
  implementation of it.
- **Whether Frame.io, InVision, or Marvel's comment-pinning mechanisms (F33,
  F34) have any Arabic/RTL-specific behaviour was not checked** — named purely
  as a mechanism precedent, not audited for bidi correctness.
- **No large-agency-scale review/DAM/brand-portal deployment was checked** —
  every tool in this pass (Frontify, GoVisually, Wipster, Airtable, Notion) was
  checked at the level of its own published marketing/template pages, not at
  the scale a large in-house or network-agency team actually runs it, matching
  the same "solo/small-studio" confidence ceiling this corpus's other entries
  already name honestly for the copy deck, naming workflow, and bilingual
  hand-off.
- **This pass did not independently verify that Airstory, Milanote, Slite, or
  Panabee still ship the exact features described** — all four are smaller
  vendors reached only through secondary blog descriptions and template-
  gallery titles, with a real risk that a feature has been renamed or retired
  since the source was written; flagged rather than presented as current fact.
- **Two findings in an earlier pass through this file were checked and found
  wrong, then corrected in place rather than quietly dropped**: a claimed
  CoSchedule "Marketing Score"/"Content Score" at the campaign level could not
  be found in two independent searches of CoSchedule's own support pages and is
  now reported as a negative result (F5); a claimed Milanote "Copywriting"
  template category could not be found either, and the entry now names the
  real templates that do exist instead (F8). Recorded here so the correction
  itself is visible, not only its result.

## Left out and why

- **Print/pre-press production tools** (InDesign's own text-frame/overset
  mechanics, direct-mail production software) were not researched this pass —
  the corpus's existing direct-mail package finding (`copywriting-deliverables-
  and-tools.md` §2.7) already covers the DELIVERABLE; this pass's budget went
  to tool categories that finding does not touch.
- **Enterprise marketing-automation suites' full feature surface** (Marketo,
  Salesforce Marketing Cloud, Braze) beyond what the corpus's existing
  email-sequence entry already grounds (ActiveCampaign, Klaviyo, Mailchimp,
  HubSpot, MailerLite, Beehiiv) was not separately re-searched — those six are
  judged sufficient breadth for the sequence-surface question, and this pass's
  own budget went to categories with NO existing corpus coverage instead.
- **Stock-photo/creative-asset marketplaces** (Shutterstock, Getty, Unsplash)
  were not researched even though a copywriter routinely sources images for a
  design-copy canvas — this sits squarely on the visual side of the studio's
  own static-template-frame rule (a real photo is never what the frame shows),
  so it was judged out of this question's own scope rather than merely
  unresearched.
- **A live hands-on trial of any tool named in this file** was not attempted —
  every finding is transcribed from the maker's own published material or a
  search engine's summary of it, per the brief's own sourcing tier, never from
  this pass actually operating the software.

## Index line to add

- [The tools of the copywriting trade, feature by feature](copywriting-discovery-tools-of-the-trade.md)
  — a DISCOVERY pass (2026-09-06) on hand-off question 2: what the tools a copywriter
  touches show, derive, check, preview, structure, keep, compare and hand off, going
  past what the existing corpus already grounds (readability/headline/cliché scoring;
  ad-platform slot matrices; Ditto/Frontitude; Writer.com/Acrolinx/Grammarly Business;
  Ziflow/Filestage; memoQ/Trados/Weblate QA; the copy deck; Squadhelp naming). New this
  pass: Jasper/Copy.ai/Persado/Phrasee's own named generation-and-prediction features,
  closing a gap the corpus had flagged; Copyscape/Originality.ai's plagiarism-and-AI-
  detection category, found across four converging vendors; Frontify's three-module
  brand portal; Airstory's disposable research cards and Milanote's spatial board as
  two dedicated creative-concepting tools; Notion/Coda/Airtable's own published content-
  calendar templates as the real shape a copywriter builds by hand where no dedicated
  tool exists; Dovetail/Enterpret as a dedicated, named voice-of-customer tool category
  distinct from the practice already grounded; Gong/Chorus as sales-call transcripts
  repurposed for message-mining; Contentful/Sanity's save-time field validation as a
  third character-limit enforcement posture beside cap-and-refuse and truncate;
  Weblate's/Crowdin's/Lokalise's in-context screenshot features (all three
  independently OCR-matching a string to its screenshot, Crowdin going further and
  rendering the writer's own translation directly into the image) as the
  localization trade's own real-screenshot alternative to a static template frame;
  UserTesting's video-plus-sentiment-tag panel feedback as a third tool beside
  Wynter/PickFu; Brandfolder's machine-readable "auto-generated vs. human" tag flag
  and expiring asset Collections; and three independent, unsearched-for
  confirmations (Unbounce/Instapage's live-canvas preview, Vidyard's personalized
  video-thumbnail title, Descript's script-to-video storyboard) that the wider
  trade's default preview posture is a real finished visual, making the studio's own
  static-frame rule a deliberate departure, not the industry default. Two claims
  from an earlier draft (a CoSchedule campaign-level score; a named Milanote
  "Copywriting" template) were checked, found unconfirmed, and corrected in place.
  All findings search-summary confidence unless noted; no vendor's own current page
  was fetched first-hand this pass beyond what the corpus already held.
