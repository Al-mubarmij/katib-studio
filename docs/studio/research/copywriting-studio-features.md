# What a studio for copywriters DOES — the whole feature landscape

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Date checked: 2026-09-03.** Discovery research (WebSearch/WebFetch, dated as checked).
**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** Checked 2026-09-03

This is a DISCOVERY pass: it goes wide on what real copywriting-adjacent tools and real
trade practice DO — not a proposal, not a mapping onto this studio's own code, not a
project-type design. That mapping is the orchestrator's job, done after this file. Per
the discovery-research rule (CLAUDE.md, Working rules, owner directive 2026-08-23), this
file was not briefed with an expected answer list — it reports the landscape whole,
including features nobody asked about, and says plainly what it could not confirm.

## The question

What does a studio for copywriters DO — everything a copywriter's working environment
can derive from the copy itself, show beside it, check it against, preview it inside,
structure it with, keep for reuse, compare, and hand off — across ads, landing/web
pages, emails and sequences, product/UX copy, social, press, direct response, naming and
taglines, brand-voice work, and whatever else the trade makes, in English, in Arabic, and
bilingually.

## Method note

Corpus-first: read `docs/studio/research/copywriting-deliverables-and-tools.md` (checked
2026-09-03) and `docs/studio/research/newsletter-and-thread-tools.md` (checked
2026-08-28) in full before searching, and this file cites rather than repeats them — it
goes from their fields/limits/deliverable shapes to FEATURES: what a working environment
actually DOES with the copy. Also read the archived 2026-08-11 pass (craft-schools
research, deliverables/taxonomy research, and their synthesis) as evidence, not
authority — its surfaces are inferred [I], never seen in a shipped product; each claim
below is checked, corrected, or extended against real tools and real practice, not
assumed. `docs/studio/research/INDEX.md` was skimmed for adjacent entries (readability/
rhythm, packaging preview, register, transliteration, translator's notes) so as not to
re-search what is already verified there.

Every feature below states: what it does for the writer; which deliverables it serves;
the real tool or trade practice that does it today, named and dated where possible, or
whether the trade still does it by hand; what it needs as input; and whether it produces
a plain fact or a judgement — AI generation and scored/graded judgements are marked
plainly, not dropped, because a stance against them (`docs/studio/NOW.md` §1: no scores,
craft aids pull-only and post-hoc) is not a reason to omit what the trade actually ships.

## Scope boundary

The studio this research grounds is pre-production: it ends at hand off. Sending,
publishing, ad bidding, analytics, A/B measurement, fact-checking and design layout are
out of scope for a build — named in one line wherever a real tool's feature is one of
these, then set aside. A feature at the edge (a send-preview, a variant labelled for a
test that happens elsewhere, a localization-expansion warning) is reported in full,
because the studio's own hand-off packet already touches that edge for video (ADR 0086,
ADR 0103).

---

## Derive — plain facts and judgements pulled from the copy itself, with no other input

These features read the text alone (no brief, no brand rules, no platform data) and
produce either a count/list (a fact) or a score/grade (a judgement). They are the most
commodity-like family — nearly every general writing tool ships some subset — but the
family itself is real and load-bearing.

- **Readability grade level.** Computes a school-grade reading-difficulty score from
  sentence length and word/syllable complexity (Flesch-Kincaid and relatives). Serves
  any prose deliverable (sales page, email, web copy, press release). Real tools: the
  **Hemingway Editor** states a US grade level for the whole document (search-summary,
  hemingway app's own marketing + several independent reviews, checked 2026-09-03,
  confirmed at moderate confidence — not independently fetched from Hemingway's own
  site); **Yoast SEO's readability analysis** (yoast.com, fetched 2026-09-03, first-party)
  computes **Flesch Reading Ease** specifically and states it is **English-only**, "since
  it relies on English-specific language data" — a genuinely useful boundary fact for a
  bilingual studio: an English-language readability formula does not travel to Arabic
  by simply running the same formula (see Arabic section below for what does). Input:
  the copy text alone. Output: a **judgement** (a grade/score), though the underlying
  count (words per sentence, syllables per word) is a plain fact the score is built from.
- **Sentence-length and rhythm visualization** — already in this corpus at
  `sentence-rhythm-visualization.md` (ProWritingAid's Sentence Length Report, confirmed
  2026-08-23); not re-researched here, cited so it is not re-bought.
- **Passive-voice and weak-verb/adverb detection.** Highlights passive constructions and
  adverbs in place. Real tools: **Hemingway** (green = passive voice, blue = adverbs,
  search-summary, checked 2026-09-03) and **Yoast** (flags passive-voice percentage, caps
  the "good" band at **10% of sentences**, fetched 2026-09-03, first-party). Input: copy
  text alone. Output: a **plain fact** (a highlighted span, a percentage) that some tools
  (Yoast) then wrap in a **judgement** (green/orange/red).
- **Repetition and overused-word reports.** Flags words/phrases (up to ~4 words) repeated
  across a document, separate from "overused" (words used so often they read as a
  writing tic). Real tool: **ProWritingAid's All Repeats and Overused Words reports**
  (prowritingaid.com help center, search-summary, checked 2026-09-03) — the Overused
  Words report additionally **compares usage against a corpus of published writing**, a
  benchmarked judgement, not a bare count. Input: copy text alone (Overused Words also
  draws on an external reference corpus). Output: **plain fact** (a list of repeats) plus
  a **judgement** (over/under a published-writing benchmark).
- **"Sticky sentence" / glue-word density.** Flags sentences with a high proportion of
  low-information "glue" words (is, of, that, which…) and reports a document-level **glue
  index percentage** against a stated target (ProWritingAid states **40%** as the
  published-writing target, checked 2026-09-03). Input: copy text alone. Output: a
  **judgement** (a percentage measured against a stated target).
- **Cliché / overused-phrase detection.** Scans text against a curated list of common
  clichés and corporate/marketing stock phrases, flags each match, and (in several tools)
  suggests a fresher alternative. Real tools, all checked 2026-09-03, search-summary:
  **ProWritingAid's Cliché Finder** (part of its report suite), and several independent
  single-purpose tools (Word.Studio, CitationEasy ~80 phrases, SerpGem ~60+, Hearth
  100+, Layman SEO ~200 phrases with severity ratings) — enough independent tools exist
  that "cliché detection over a curated phrase list" is a genuine, real, recurring
  feature category, not one vendor's idiosyncratic idea, though the exact phrase lists
  are each tool's own and none was independently verified against a published standard
  list. Input: copy text alone (plus each tool's own phrase-list data). Output: **plain
  fact** (a flagged match); "severity rating" tools add a **judgement**.
- **Headline scoring.** Scores a single headline/title across several sub-metrics at
  once. Real, first-party-confirmed tools: **CoSchedule's Headline Analyzer/Studio**
  (coschedule.com, fetched 2026-09-03, first-party) reports **word count, character
  count, word balance** (mix of common/uncommon/emotional/power words), **headline
  type** (question, how-to, listicle…), **reading grade level, sentiment, clarity,
  skimmability**, a **0–100 headline score**, and a separate **SEO score** with a
  **keyword finder** and a **thesaurus** of synonyms. **Sharethrough's Headline
  Analyzer** (headlines.sharethrough.com, search-summary, checked 2026-09-03) reports a
  **1–100 quality score** plus separate **engagement** and **impression** sub-scores from
  a stated "multivariate linguistic algorithm," lets the writer pick the **destination
  environment** (digital ad / social / blog / email / press release) so the scoring
  context changes per surface, and flags **passive language** among its factors. Both are
  a clean instance of the graded/scored-verdict shape `docs/studio/NOW.md` §1 rules out
  — named plainly as a **judgement**, not a fact, and not dropped for that reason. Input:
  the headline text alone; Sharethrough additionally takes a declared destination
  surface. Output: **judgement** (a composite numeric score), built from several
  **plain-fact** sub-signals (word count, word-type mix).
- **Reading-time estimate.** Computes an estimated read time from word count and an
  assumed words-per-minute rate. Confirmed as a real, common **blog** convention
  (Medium's "X min read" is the best-known instance, general knowledge, not
  independently fetched this pass) but the newsletter-and-thread corpus entry already
  found this is **not confirmed as a standard newsletter-editor feature** in Substack/
  Ghost/Beehiiv/Mailchimp (`newsletter-and-thread-tools.md`, checked 2026-08-28) — a
  genuine format-by-format difference, not a universal. This is the same
  words-per-minute-pacing shape this corpus's own `timing-runtime-and-position.md`
  entry already confirms for spoken/broadcast formats (script timers, VO :30/:60 word
  counts) — reading-time is that same mechanism applied to silent reading instead of
  speech. Input: copy text alone (plus a chosen or assumed WPM constant). Output: a
  **plain fact**.
- **Framework/beat "coverage" checking (AIDA, PAS, awareness-stage presence).** The
  archived 2026-08-11 opportunity map's item 9 proposed an **[I]nferred** "awareness-
  stage / framework coverage meter" that would deterministically detect which beats
  (Attention/Interest/Desire/Action, or which of Schwartz's five awareness stages) are
  present in a draft. **This pass could not find a real, shipped tool that does this.**
  Multiple searches (checked 2026-09-03) surfaced only educational content *about* AIDA/
  PAS/FAB as frameworks a copywriter applies by hand while drafting or reviewing — no
  product that labels spans of an existing draft against a framework schema and reports
  coverage/gaps. This corrects the archived pass: treat the coverage-meter idea as
  **still unconfirmed against real product**, not as an established convention — an
  honest, load-bearing negative result, not a silent gap.

## Show — context surfaced beside the writing, read from something other than the copy

- **Live counters against a declared limit**, shown as the writer types, not after
  submit. Real tools already in this corpus: Mailchimp's Subject Line Helper
  (word/character/emoji/punctuation, `copywriting-deliverables-and-tools.md` §2's
  newsletter entry), Frontitude's live character-limit counter bound to a design
  component, Ditto's per-component character limits (`copywriting-deliverables-and-tools.md`
  §2.3). Input: the copy plus a declared limit (a platform spec or a component's own
  rule). Output: **plain fact** (a live count), sometimes paired with a **judgement**
  (a colour change or a blocking state) once the count crosses the limit.
- **Terminology/term-bank lookup beside the draft.** A searchable, structured list of a
  brand's approved terms — not prose guidance, a database. Real tool: **Writer.com's
  Terms Block** (search-summary, checked 2026-09-03, already logged in
  `copywriting-deliverables-and-tools.md` §2.4) — each entry carries type, part of
  speech, description, and a usage example, filterable and alphabetical, viewable
  without a paid seat "explicitly so contractors/freelancers/agencies… can reference
  it." Input: a brand's authored term list. Output: **plain fact** (a lookup).
- **Do/Don't paired examples**, a named, real convention (Writer.com, same source) for
  teaching a style rule by contrasting a correct and an incorrect example side by side,
  rather than stating the rule alone.
- **Guidance that travels with the reusable unit, not a separate document.**
  Frontitude's guideline auto-loads "whenever a teammate rewrites text tied to a
  specific Figma component" (`copywriting-deliverables-and-tools.md` §2.3) — the rule
  is attached to the component instance, not a PDF the writer has to remember to open.
  A genuinely different show-mechanism from a static style-guide document.
- **Brand-voice tone profile, derived from example phrases the writer judges** rather
  than from abstract adjective sliders — **Grammarly Business's Brand Tones** (already
  confirmed first-party in `copywriting-deliverables-and-tools.md` §2.4): a team picks
  sample phrases closest to its desired tone and the tool derives a recommended profile
  from that selection, which the team then edits. Distinct real alternative to the NN/g
  formality/humor/respect/enthusiasm dimension-scale the archived pass's Client/Brand
  object proposed. Input: sample phrases (a judgement call by the team) plus, if this
  derivation step itself is automated, a model — flagged as the one instance in this
  whole "show" family that leans on automated inference rather than a plain lookup.
- **Reference material and a copyholder-style split view** — this studio's own corpus
  already treats "keep the source material visible beside the draft" as a grounded,
  general writing-tool convention (`research-materials-and-reference-readers.md`,
  Scrivener's Copyholder, Notion, Obsidian, Ulysses, Zotero) — cited, not re-researched;
  directly applicable to a copywriter working from a brief and reference material.

## Check — the copy tested against a rule, a limit, or an audience, before hand-off

- **Character/word limits, enforced two different ways.** Already established in
  `copywriting-deliverables-and-tools.md` §2.1–2.2: some platforms **cap and refuse the
  keystroke** (Google Ads, LinkedIn), Meta **truncates rather than rejects**. Both are
  real, confirmed, different enforcement postures a checking feature has to model as two
  different behaviours, not one.
- **A live subject-line helper** — Mailchimp's own, already confirmed in
  `copywriting-deliverables-and-tools.md`'s newsletter entry — giving live word/
  character/emoji/punctuation feedback as a subject line is typed. **Plain fact.**
- **Spam-trigger-word / deliverability scoring**, a real THIRD-PARTY tool category for
  email (Truelist, Benchmark Email, InboxAlly, Enrichley, Smartlead —
  `copywriting-deliverables-and-tools.md` §2's newsletter entry, checked 2026-09-03):
  scans subject line (sometimes body) against a list of known trigger words, penalizes
  ALL CAPS/exclamation marks/long subject lines, and returns a **letter grade or numeric
  score**. A confirmed **judgement**, and the exact scored-verdict shape ADR 0004 rules
  out.
- **SEO/content-optimization scoring against live competitor pages.** **Surfer SEO**
  gives a chasable numeric **Content Score**; **Clearscope** gives a **letter-grade
  "report card"** (an SEO grade plus a readability score) — both confirmed first-party-
  adjacent in `copywriting-deliverables-and-tools.md` §"Found along the way", checked
  2026-09-03, both now also ship **AI full-draft generation** as a paid feature (named,
  out of scope). A third, independently found instance of the same pattern: **MarketMuse**
  builds a **domain-wide topical-authority map** before a word is written, and its
  **Content Brief** (marketmuse.com, search-summary, checked 2026-09-03) has three parts
  — an executive summary, an outline brief, and an "Optimize" section with settable
  **Point of View, Expertise, Personal Experience, Style/Tone/Voice** inputs. **Frase**
  (frase.io, search-summary, checked 2026-09-03) generates a brief from live SERP data —
  related questions, top-20 topics, competitor H2/H3 outline structure — scored by a
  real-time **SEO score** and a newer **"GEO" (AI-citability) score**. All three need a
  target keyword and live competitor pages as input, not just the copy; all three
  produce a **judgement** (a score/grade), and Frase/MarketMuse both now also generate
  full drafts by AI (named, out of scope). **Out of scope for a pre-production writing
  tool in one further respect**: these tools are keyword/SERP-research tools first,
  writing tools second — the brief-generation step depends on live search data the
  studio does not have access to and that sits outside "derive from the copy."
- **Brand-voice/style-guide conformance, checked live wherever the writer already
  works.** **Acrolinx** (rebranded Markup AI, search-summary, checked 2026-09-03)
  combines voice/tone/terminology/structure/style as independently configurable
  dimensions per content type and surfaces checks as **in-app suggestions inside Word,
  Google Docs, CMSs, and doc-code tools** — the check travels to the writer, not the
  other way. Acrolinx explicitly also does **scored content-quality analytics and LLM-
  content evaluation** — named as a real feature of the category, not adopted. **Ditto's
  "AI Style Guide Checks"** (dittowords.com, first-party pricing page, already confirmed
  in `copywriting-deliverables-and-tools.md` §2.3) is a named, tiered, paid feature that
  checks copy against a team's declared rules — an **AI-driven** check, marked plainly.
- **Inclusive-language and bias detection with a predictive engagement score.**
  **Textio** (search-summary, checked 2026-09-03) — built for job postings and people-
  management writing, not marketing copy specifically, but the mechanism generalizes —
  scans text in real time, flags gendered/age-coded/biased language, suggests neutral
  alternatives, and produces **a single predictive metric, the "Textio Score,"** plus
  benchmarking over time. A clear, named instance of **AI-driven scoring** and of
  **predictive/performance judgement** (predicting how content will perform before it is
  sent) — both explicitly the kinds of feature this studio's own stance sets aside
  (analytics, scored verdicts), reported here because the trade genuinely ships it, not
  as a recommendation.
- **Plain-language checklist**, a real, public, non-scored standard: the **US federal
  Plain Language Guidelines** (plainlanguage.gov / digital.gov, search-summary, checked
  2026-09-03) give a **checklist**, not a score — organize for the reader's needs, use
  "you," active voice, short sentences, avoid nominalizations ("hidden verbs"), use
  concrete words, use lists/tables for complex material. A genuine precedent for a
  **plain fact/checklist** shape (each item present or absent) doing the same job a
  scored readability tool does, without the score — directly relevant to a studio whose
  own stance (`docs/studio/NOW.md` §1) rules out scores.
- **Email-client rendering, spam-filter, and accessibility pre-flight checks**, as a
  dedicated, real tool category distinct from the send platform itself: **Litmus** and
  **Email on Acid** (both search-summary, checked 2026-09-03) render a composed email
  across 90–100+ real client/device combinations, run **spam-filter tests**, validate
  unsupported HTML/CSS, and — a genuinely relevant confirmed feature — run an
  **accessibility checker**: colour contrast, missing alt text, heading structure, and
  screen-reader compatibility. Litmus also ships a **Subject Line Checker** with a
  real-time preview across 15+ clients. Input: the composed email (HTML/copy). Output:
  mostly **plain fact** (a rendering, a broken-link list, a missing-alt-text flag);
  spam-filter results are typically a pass/fail or score depending on the check.
  **Edge-of-scope note**: rendering-across-real-inboxes and spam-filter testing are
  send-adjacent infrastructure checks, arguably past pre-production — named in full
  because the accessibility and alt-text checks inside the same tools are squarely
  pre-production writing concerns.
- **Terminology/QA checks in bilingual and translation workflows** — **memoQ**'s QA
  module (memoq.com/docs, first-party, checked 2026-09-03) runs "over a hundred
  different types of checks": **forbidden-term flags** (a term marked "do not use," with
  a warning icon when it appears), **number consistency** (numbers present in the source
  must appear in the target), and **term consistency** against the project's own
  termbase and translation memory. **Trados** (search-summary, checked 2026-09-03) adds
  checks for forbidden characters, repeated words, and inconsistent translations. These
  are **plain-fact, mechanical** checks (a number is/isn't present, a forbidden term
  is/isn't used) — a genuinely different, non-scored shape from the brand-voice/
  deliverability checkers above, and directly relevant to this studio's own bilingual
  Arabic practice (§ below).
- **Legal/compliance disclosure requirements**, already grounded in this corpus at
  `sourcing-disclosure-and-material-facts.md` (FTC endorsement/sponsorship disclosure,
  16 CFR 255.5) — cited, not re-researched; a real, non-scored, plain **must-disclose**
  fact directly relevant to sponsored/affiliate copy, a deliverable this pass's own
  corpus base (`copywriting-deliverables-and-tools.md`) does not separately name.
- **Legal opt-out/unsubscribe requirements** — already established in
  `newsletter-and-thread-tools.md`: CAN-SPAM's 10-business-day floor plus Gmail/Yahoo's
  2024 one-click technical requirement (RFC 8058) for high-volume senders. A plain legal
  fact, not a judgement — cited, not re-researched.

## Preview — showing how the copy will actually appear, in the surrounding chrome

This studio's own stance (`docs/studio/NOW.md` §1, and the owner's static-template-frame
rule in CLAUDE.md) is that a preview is a **static template frame following the real
destination's look**, never a finished or dynamic render. Every preview convention found
this pass fits that shape already — real tools preview the SURROUNDING CHROME (an ad
card, a SERP row, an inbox row), not a finished artwork.

- **SERP/search-snippet preview** — already grounded in this corpus at
  `packaging-metadata-editor-preview.md` (Yoast SEO's snippet preview, confirmed
  2026-08-22): a live preview pane beside the title/slug/meta-description fields, showing
  how the page will render in a Google result row, desktop and mobile variants, editable
  inline from the preview itself. Cited, not re-researched.
- **Ad-platform recombination preview.** Google Ads' own preview (support.google.com,
  first-party, already confirmed in `copywriting-deliverables-and-tools.md` §2.1) shows
  rendered headline/description **combinations** across device surfaces but explicitly
  states it does **not show every possible combination**, and that "some shortening may
  occur… even a within-limit headline can be truncated at render time." A genuinely
  incomplete preview by the platform's own admission — a real, honest limit worth naming
  for a studio deciding how far its own preview can promise to be accurate.
- **Inbox-row preview.** Mailchimp's Email Info panel groups From name/address, subject,
  and preview text as literally the three fields shown in an inbox row
  (`copywriting-deliverables-and-tools.md`'s newsletter entry) — the newsletter world's
  version of a rendered destination chrome, not a finished visual.
- **Full email-client rendering across real clients**, already covered under Check above
  (Litmus/Email on Acid, 90–100+ real client/device renders) — the newsletter format's
  most literal "preview the real destination" instrument, at the edge of pre-production
  scope because it renders the sent artifact, not a template frame.
- **Social/link-share card preview (Open Graph / Twitter Card).** Each major platform
  ships its own **first-party debugger**: **Facebook's Sharing Debugger**
  (developers.facebook.com/tools/debug), **X/Twitter's Card Validator**, and
  **LinkedIn's Post Inspector** (search-summary aggregation of multiple sources, checked
  2026-09-03) — each renders exactly how a shared link's card (title, description,
  image) will look on that platform, reading the page's own Open Graph/Twitter Card meta
  tags, and each is also the mechanism to force-refresh a stale cached card (LinkedIn
  caches up to 7 days). Several independent third-party tools (Microlink, GigAI,
  ChatDB, Axiolo, UseClick) replicate the same multi-platform card preview in one page,
  confirming this as a real, recurring, standard preview category, not one platform's
  idiosyncratic tool. Input: the page's declared OG/Twitter-Card metadata (title,
  description, image) — the exact "bundled metadata, previewed as a card" shape this
  studio's own YouTube Packaging surface already ships for a different platform (ADR
  0024). Output: **plain fact** (a rendered card).
- **Thread/post composer split-view preview**, already confirmed first-party-adjacent in
  `newsletter-and-thread-tools.md` (Typefully's raw-composer-beside-rendered-preview
  split view, live per post, drag-to-reorder) — cited, not re-researched.
- **Landing-page dynamic-text-replacement preview.** **Unbounce**'s Dynamic Text
  Replacement (unbounce.com, first-party, checked 2026-09-03) swaps landing-page
  headline/subhead/button copy to match the exact search query or ad the visitor came
  from, explicitly framed as raising ad-to-page **relevance** (and, Unbounce states, paid
  **Quality Score**). **Instapage**'s equivalent goes further, swapping any page element
  (images, copy, CTAs) by UTM parameter, audience segment, or referral source. This is a
  real, confirmed feature of the LANDING-PAGE deliverable specifically — copy that is not
  fixed at write-time but keyed to match an external variable — genuinely different from
  every other preview in this pass, which shows one fixed rendering. **Edge-of-scope
  note**: the matching mechanism itself (reading a live query/UTM parameter) is a
  publish-time/live-traffic feature, past pre-production; the WRITING side — authoring
  the several keyed copy variants a page will swap between — is squarely in scope and is
  a real, confirmed instance of "one slot, several interchangeable candidate values,"
  the same shape ad platforms and thread numbering already use elsewhere in this pass.

## Structure — scaffolds, templates and slot systems the writer drafts into or against

- **Craft frameworks as fill-in scaffolds (AIDA, PAS, BAB, FAB, the 4 U's/4 C's,
  Schwartz's awareness and sophistication ladders).** The archived 2026-08-11 craft pass
  (`research-2026-08-11-copywriting-craft.md`) already did the deep, sourced, IP-flagged work here
  — dozens of named schools/masters, each framework's copyright status (public domain vs.
  in-copyright idea vs. trademarked name), and an inferred [I] tool shape per framework.
  This pass's own searching (checked 2026-09-03) did **not find a real shipped product**
  that turns these frameworks into an interactive structuring surface (a scaffold the
  writer drafts into, a span-labeling lens over an existing draft) — every source found
  teaches the frameworks as something a copywriter **applies by hand** while drafting or
  revising, confirming the archived pass's own tool shapes were genuinely inferred [I],
  not observed. The frameworks themselves (the sequences, not any one author's book text)
  remain real, well-documented, and IP-safe to encode per the archived pass's own
  guardrails — this pass adds no correction there, only confirms no shipped precedent
  exists for the interactive-scaffold FORM.
- **Fixed-slot matrices with hard or soft caps** (ad headlines/descriptions, thread
  posts) — already fully grounded in `copywriting-deliverables-and-tools.md` §2.1–2.2 and
  `newsletter-and-thread-tools.md`; the single clearest real, shipped "structure" for any
  deliverable in this whole landscape. Cited, not re-researched.
- **Structured-content templates with per-field rules**, a real, shipped, general
  content-design pattern beyond the UX-copy tools already logged: **Bynder's Content
  Workflow** (formerly GatherContent, bynder.com, search-summary, checked 2026-09-03) —
  a template declares which **fields** an item has, and each field can carry its own
  **word/character limit and content-type rule**, enforced "at the point of creation," so
  an author sees the requirement while writing, not after submission. The same "a
  deliverable is several distinct fields, not one blob of prose" shape this pass's own
  corpus base already found for the newsletter (subject/preview/from/slug/social image/
  SEO — six distinct fields) and the copy deck (per-page table columns) — now confirmed
  as a general, named, cross-deliverable content-design convention, not specific to any
  one deliverable.
- **Multi-message timelines** (email sequences, direct-mail packages) — already grounded:
  the archived pass's own "Email-Sequence Builder" idea (a horizontal shelf of message
  nodes with cadence spacing) is independently, structurally confirmed by
  `copywriting-deliverables-and-tools.md` §2.7's real direct-mail package finding (outer
  envelope, letter, brochure, lift note, buck slip, reply vehicle — several distinct,
  separately-voiced pieces mailed as one unit) — two real deliverables that are
  genuinely a SET of related pieces, not one document, corroborating the "message
  timeline, not a single surface" structural need from two independent trade practices.
- **Content briefs generated from live external research**, a real, shipped category
  distinct from a static template: **Frase**, **MarketMuse**, **Surfer** (all covered
  under Check above) generate an **outline** (headers, related questions, topic
  coverage) from live competitor/SERP data before a word is written. Named here again
  under Structure because the OUTPUT (an outline/brief the writer then drafts into) is a
  structuring artifact, distinct from the SCORING these same tools also do. **Out of
  scope**: the live-SERP-research step itself.

## Reuse — copy authored once, kept, and pulled into later work

- **Swipe files, as real trade practice done by hand and as a dedicated tool category.**
  Confirmed as a genuine, long-standing, hand-practiced convention independent of any
  tool (Wikipedia's own "Swipe file" entry; multiple curated public swipe-file sites —
  Swipefile.com, Swiped.co — checked 2026-09-03): copywriters have historically kept
  literal folders of proven ads and sales letters, tagged by type (headline, CTA, proof,
  storytelling, offer, framework) for fast retrieval, used to **study patterns and write
  an original version in one's own voice, not to copy verbatim** — an explicit, stated
  ethical norm in the trade's own advice. The tool-shaped version of the same practice:
  **Foreplay.co** (foreplay.co, search-summary, checked 2026-09-03) — a **Chrome
  extension** saves an ad directly from Meta Ad Library, TikTok Creative Center,
  Instagram, or LinkedIn into a tagged, searchable board, pulling the ad's copy AND its
  landing page in one action; saved ads are shareable across a team, and a **brief
  builder** lets a strategist select saved ads as reference examples when writing a
  brief for a copywriter. This is a genuine, real, dedicated "swipe file" PRODUCT, not
  an inference — confirming (and giving a concrete, current, first-party-adjacent name
  to) the archived pass's implicit assumption that reference material matters, while
  extending it: the real tool's core unit is a **saved competitor ad**, not the writer's
  own past work. Input: examples pulled from public ad libraries (an external source,
  not the studio's own project). Output: a **plain fact** (a saved, tagged reference),
  never scored.
- **Reusable keyed text components with a stable ID**, already fully confirmed in
  `copywriting-deliverables-and-tools.md` §2.3: Ditto's Dev IDs, component
  de-duplication on import, and settable per-component character limits. Cited, not
  re-researched.
- **Terminology databases and reusable snippet libraries as named, distinct block
  types** inside a published style guide — Writer.com's Terms Block and Snippets Block
  (already confirmed, §"Show" above and `copywriting-deliverables-and-tools.md` §2.4).
  Cited, not re-researched.
- **Boilerplate written once, reused unchanged.** The press release's sub-100-word "about
  the company" paragraph (`copywriting-deliverables-and-tools.md` §2.6) is the cleanest
  real-world confirmation found across this whole research base of a block of copy
  genuinely meant to be authored once and reused verbatim across many separate
  documents — more concrete and more specific than the archived pass's own [I]-tagged
  "bundled assets" modifier.
- **A brand asset/content library beyond a single project.** **Bynder** and
  **Brandfolder** (both search-summary, checked 2026-09-03) are dedicated **digital
  asset management (DAM)** platforms; Bynder's own material states it helps teams "find,
  update, and reuse content you already have" and both position content reuse as a
  first-class capability, not just file storage. **Out of scope in the general case**
  (a DAM is an enterprise asset-library product, mostly for images/video/documents at a
  scale well past a single writer's project) but the underlying idea — a searchable,
  reusable library of past copy blocks, spanning projects rather than confined to one —
  is a real, named capability worth recording as a boundary case, distinct from a single
  project's own swipe file or term bank.
- **Translation-memory leverage and fuzzy matching**, a real, load-bearing CAT-tool
  mechanism (rws.com/glossary, Smartling, TM-Town, search-summary, checked 2026-09-03):
  when new source text closely but not exactly matches a previously translated segment,
  the tool surfaces the **closest existing translation with the differences
  highlighted**, so a translator edits rather than starts from zero — cited sources give
  a **10–60% translator productivity gain** and up to **~40% cost saving** on fuzzy-
  matched content. **Directly relevant and in tension with this studio's own already-
  confirmed Arabic-practice finding** (`copywriting-deliverables-and-tools.md` §3):
  Arabic marketing copy is written as a **separate creative pass against the brief, not
  a translation of approved English** — so segment-level TM leverage, built for literal
  translation work, is the wrong reuse mechanism for transcreated Arabic copy
  specifically, even though it is the real, standard reuse mechanism the wider
  translation trade ships. Recorded as a genuine tension for a later decision, not
  resolved here.

## Compare — two or more versions of the same copy set against each other

- **Structured variant/version stacks with rationale notes**, not a live A/B test — the
  archived pass's own "Variant testing WITHOUT analytics" opportunity (its item 6) is
  independently, concretely confirmed as a real shipped capability by **Ditto's Variants**
  feature (a first-class, countable, tiered product feature — 2 on Individual, 5 on Pro,
  unlimited on Enterprise, `copywriting-deliverables-and-tools.md` §2.3) — keeping
  several labelled candidate versions of one string as a real, metered product
  capability, not an inferred need.
- **Auto-compare between document versions**, highlighting exactly what was added or
  removed without a reviewer manually diffing — **Filestage**'s confirmed, named,
  load-bearing feature (`copywriting-deliverables-and-tools.md` §2.5) and **Ziflow**'s
  own version-control side-by-side comparison. Both real, shipped, cited already.
- **Redline vs. blackline/clean-copy**, the generic legal/business-document world's own
  two-artifact-state convention for "which version is the one that's agreed" — already
  confirmed and contrasted against the copy deck's own different solution
  (`copywriting-deliverables-and-tools.md` §2.5). Cited, not re-researched.
- **Pre-launch audience feedback on copy — a real, distinct, pre-production research
  category, not analytics.** Two named, real, current tools do this, both checked
  2026-09-03: **Wynter** (wynter.com, search-summary) lets a writer upload a landing
  page, ad, deck slide, or paragraph of copy and get **written, qualitative feedback**
  from a panel of 80,000+ verified professionals, filtered by role/industry/seniority,
  explicitly positioned to "validate copy before launch." **PickFu** (pickfu.com,
  search-summary) runs a **poll** — two or more copy variants shown to a demographic-
  targeted panel, returning **ranked results with written comments**, often within
  minutes, at roughly $1 per response, used for ad copy, headlines, subject lines, and
  product descriptions. **Scope judgement, stated plainly**: this is genuinely different
  from the analytics/A-B-measurement this studio's own scope boundary excludes — it is
  not measuring a real send's performance, it is **soliciting a panel's read on a draft
  before anything ships**, structurally closer to the copy deck's own "guidance
  questions for client feedback" companion practice
  (`copywriting-deliverables-and-tools.md` §1) than to a live experiment. Recorded as a
  genuine edge case for a later scoping decision, not resolved here. Input: the copy
  plus, in both tools, a paid external panel (not something the studio itself can
  supply). Output: **plain fact** (ranked results, written comments) — neither tool
  computes an automated score of the copy itself; the panel's own judgement is the
  output, not a machine's.
- **A/B subject-line testing**, already confirmed real and shipped (Substack,
  `newsletter-and-thread-tools.md`) — send two variants to a sample, the stronger
  performer goes to the rest. **Out of scope**: this is a live-send measurement
  mechanism, named for completeness, not proposed.

## Hand off — the package the next person receives

- **The copy deck**, this pass's own corpus base's single most load-bearing finding —
  the real hand-off artifact for nearly every deliverable in this landscape: one Word
  document, a title/version page, a front-matter section carrying brief recap and prose
  revision notes (replacing track-changes past the first draft), per-page/per-asset
  tables, a de-duplicated common-elements section, minimal on layout by design, no
  formal in-document sign-off field. Fully detailed in
  `copywriting-deliverables-and-tools.md` §1 — cited, not repeated.
- **Per-recipient hand-off packages from one underlying set of copy** — this studio's
  own corpus already grounds the general version of this for film/TV turnover
  (`film-post-production-turnover-packages.md`, ADR 0103): one finished cut, a different
  named subset per department. The copy deck's own "one deck serves both the client
  (approval) and the designer/developer (implementation) at once" finding
  (`copywriting-deliverables-and-tools.md` §1) is a genuine, confirmed COUNTER-EXAMPLE
  worth naming explicitly: copywriting's real practice is ONE shared document for both
  audiences, not per-recipient splitting — a real, deliberate difference from the video
  world's own turnover convention, not an oversight.
- **Developer/engineering hand-off via a stable key**, already confirmed: Ditto's Dev
  IDs with configurable casing rules and bulk-editable IDs, plus API/CLI export
  (`copywriting-deliverables-and-tools.md` §2.3). The direct microcopy/UX-copy analogue
  of a copy deck for a different recipient (an engineer, not a client or designer).
- **A formal in-document approval signature**, the one deliverable across this entire
  research base whose real convention includes it: the radio/VO script's own
  copyright-line + approval-signature + date field at the bottom of the page
  (`copywriting-deliverables-and-tools.md` §2.8) — a genuine, confirmed outlier against
  every other deliverable checked, where approval is an external process (a status in a
  review tool, a client email) rather than a document field.
- **A fixed, plainly-labelled review-decision vocabulary**, not a score: Ziflow's
  Approved / Approved with changes / Not relevant / Pending / Changes required
  (`copywriting-deliverables-and-tools.md` §2.5) — cited, not repeated; independently
  consistent with this studio's own no-score stance without either side intending the
  connection.
- **Package manifest and multilingual-document conventions**, already grounded in this
  corpus generally (`archival-package-manifests-and-multilingual-html.md`, BagIt,
  RO-Crate, W3C `lang`/`dir`) — directly applicable to a bilingual copy hand-off packet
  that must carry both an English and an Arabic deck, though no first-party bilingual
  COPY-deck template specifically was found this pass (see Honest gaps).

## Arabic and bilingual features specifically

This section does not repeat the studio's own already-verified bidi/RTL UI corpus
(`rtl-and-localization.md`, `rtl-chrome-hardening-and-logical-css.md`) or the practice-
layer findings `copywriting-deliverables-and-tools.md` §3 already confirmed (Arabic as a
separate creative write against the brief, the "Black Friday" → "White Friday"
transcreation example, per-language pricing, Word/Docs RTL toggling, the Arabic-joining-
font failure mode, the unresolved double-width-counting question). It adds what this
pass found specifically about FEATURES — tools and mechanisms — for Arabic copy.

- **An Arabic readability metric exists, and it is not the same computation as
  English's.** **OSMAN** ("Open Source Metric for Measuring Arabic Narratives," El-Haj
  and Rayson, ACL Anthology, first-party academic paper, fetched 2026-09-03) is a
  published, peer-reviewed, open-source Arabic readability formula — a modified Flesch/
  Fog approach that counts **short, long, and stress syllables** in Arabic specifically
  (a different unit than English syllable-counting), works **with and without
  diacritics**, and adds a factor the authors call **"Faseeh"** for script features
  informal Arabic writing usually drops. Validated by the authors against 73,000
  parallel English/Arabic UN-document sentences using Spearman's correlation. This
  directly corroborates and sharpens Yoast's own first-party statement (§Derive above)
  that Flesch Reading Ease is "English-only" — Arabic readability is not absent from the
  field, it is a **structurally different, separately published metric**, not a gap to
  route around by reusing the English formula. Confidence: confirmed, first-party
  academic source; **not confirmed** whether OSMAN or an equivalent is shipped inside
  any commercial writing tool — it exists as a published, open-source metric and
  research tool, not (per this pass's search) a consumer product feature.
- **A real, shipped Arabic grammar/style-checking product exists.** **Qalam.ai**
  (qalam.ai, plus its Chrome extension and Microsoft/Google add-in listings,
  search-summary, checked 2026-09-03) is a commercial Arabic writing assistant: it
  checks spelling and grammar, suggests wording improvements, and offers **automatic
  diacritization** (adding tashkeel marks) — with a stated, deliberate **colour code**
  (red = spelling, blue = grammar, yellow = style/wording improvement) that is the same
  underlying "different judgement types get different colours" idiom English tools use
  (Hemingway's own green/blue), now confirmed shipped for Arabic specifically, not
  invented for it. Confirms that "a live grammar/style checker" is not an English-only
  category the studio would have to leave dark for Arabic — a real, current, dedicated
  Arabic-language product exists, though it is AI/NLP-based (named plainly) and was not
  independently verified beyond its own marketing and app-store listings this pass.
- **Automatic diacritization (tashkeel) is its own real feature category, separate from
  spelling/grammar.** Beyond Qalam's bundled version, dedicated open-source
  diacritization systems exist and are actively researched: **Mishkal** (built on the
  Qalsadi morphology analyzer, Tashaphyne stemmer, and Qutrub conjugator — PyPI,
  checked 2026-09-03), **Farasa**, and neural systems like **Shakkala** (academic
  sources, checked 2026-09-03) — the field is explicitly split between older rule-based
  systems (Mishkal, Harakat) and newer neural ones that outperform them. Diacritization
  matters because unvocalized Arabic script is genuinely ambiguous to read aloud —
  directly relevant to any deliverable meant to be spoken (radio/VO script, VSL) or
  where a reader's correct pronunciation matters, the same underlying need this
  corpus's own `pronunciation-guides.md` and `transliteration-and-romanization.md`
  entries already ground for English/foreign names. Input: Arabic text alone. Output: a
  **plain fact** (marks added to the text), though automated diacritization is itself an
  algorithmic judgement call in genuinely ambiguous cases (several valid readings), a
  caveat the academic sources themselves discuss as unsolved.
- **Terminology and consistency QA tools are language-agnostic infrastructure, already
  built for bilingual work.** memoQ's and Trados's forbidden-term, number-consistency,
  and term-consistency checks (§Check above) operate on the SOURCE/TARGET segment pair
  regardless of script or direction — they are real, existing infrastructure for exactly
  the "does the Arabic say what the brief requires, consistently" problem, though built
  for literal translation work, which §Reuse above already flags as in tension with this
  studio's own confirmed "Arabic is a separate creative write" finding.
- **No Arabic-specific headline-scoring, cliché-detection, or brand-voice-derivation
  tool was found this pass.** Every scored/derived judgement tool found (CoSchedule,
  Sharethrough, the cliché finders, Grammarly Business's Brand Tones, Textio) is English-
  only by construction (English word lists, English sentiment lexicons) — this pass
  found no Arabic equivalent of any of them. Stated as an honest, confirmed absence, not
  a claim that none could exist.
- **Bidirectional/mixed-script handling inside a document** — already established
  first-party-adjacent in `copywriting-deliverables-and-tools.md` §3 (Word/Google Docs
  keep numbers and Latin runs LTR inside a surrounding RTL Arabic paragraph without
  manual re-toggling) — cited, not re-researched, but directly relevant to every
  "derive/check" feature above the moment it runs over bilingual or mixed-script copy:
  a naive word/character counter, cliché scanner, or readability formula built only
  against Latin-script assumptions would misfire on a mixed-direction line, the same
  correctness class this corpus's own grapheme-cluster-counting findings
  (`newsletter-and-thread-tools.md`, ADR 0024 §3) already had to fix once.

## Found along the way

- **Yoast SEO's readability analysis is a real, first-party, fully-scored (traffic-
  light) instrument** — green/orange/red per check, an overall bullet colour — not
  independently asked about (this pass went looking for the SERP-preview feature the
  corpus already had; the readability analysis sits on the same product). A clean,
  additional, confirmed instance of the graded-verdict shape this whole research base
  keeps surfacing across unrelated tool categories (spam checkers, SEO scorers, Ditto's
  AI Style Guide Checks, Textio) — six independent tool families, all converging on the
  same "package a judgement as a score or a colour" convention this studio's own ADR
  0004 stance sets aside.
- **Cliché-detection is a genuinely crowded real tool category** — at least six
  independently-run tools were found (ProWritingAid, Word.Studio, CitationEasy,
  SerpGem, Hearth, Layman SEO), none affiliated with each other, all doing the same
  "scan against a curated phrase list" mechanism with different list sizes (60–200+
  phrases) — evidence this is a genuinely recurring, demanded feature, not a fringe
  idea, though no two tools' phrase lists were found to be identical or drawn from one
  shared published standard.
- **Dynamic Text Replacement (Unbounce/Instapage)** was not asked about — found while
  checking landing-page tools generally — and is the one feature in this whole pass
  where the copy itself is not fixed at write time but is authored as several candidate
  values keyed to an external variable (a search query, a UTM parameter). Worth keeping
  distinct from an ordinary "variant" (Ditto's Variants, Ziflow's version compare) —
  those are alternate candidates a HUMAN chooses between; DTR's swap happens
  automatically at render time against live traffic, which is why it is flagged
  edge-of-scope rather than squarely in.
- **Wynter and PickFu** were not asked about — found while checking whether a real
  "test copy before it ships" instrument exists that is NOT the analytics/A-B
  measurement this studio's scope excludes. Both are genuinely pre-launch, genuinely
  panel/human-judgement-based (not a machine score), and structurally close to the copy
  deck's own already-confirmed "guidance questions for client feedback" practice — worth
  a deliberate later look rather than folding into or excluding from scope by default.
- **The direct-mail package (§Structure/§Hand off above) and the film/TV turnover
  package (already in this corpus) are two independently-confirmed real precedents for
  "one underlying work, several distinctly-purposed, separately-handled physical or
  document outputs"** — found in two completely unrelated trades (direct-response
  copywriting and film post-production), a genuine convergent pattern worth naming
  because it recurred without being searched for twice.
- **memoQ's and Trados's QA-check catalogs ("over a hundred different types of
  checks")** were found while chasing a bilingual angle and turned out to be a real,
  large, mature, entirely mechanical (non-AI, non-scored) check category this pass had
  not anticipated — number consistency, forbidden terms, tag consistency, segment-length
  checks — worth keeping as a citable precedent for "a check can be entirely mechanical
  and still be genuinely useful," independent of whether translation-memory leverage
  itself (the reuse mechanism) fits this studio's transcreation-first Arabic practice.

## Honest gaps

- **No real, shipped tool that deterministically labels/scores a draft's coverage of a
  persuasion framework (AIDA/PAS/awareness stages) was found.** This corrects the
  archived 2026-08-11 pass's opportunity-map item 9, which proposed this as a plausible
  [I]nferred feature — treat it as genuinely unconfirmed against real product, not
  merely un-researched.
- **Whether any commercial writing tool ships the OSMAN Arabic readability formula (or
  an equivalent) as a live, in-editor feature — as opposed to existing as a published
  academic metric/research tool — could not be confirmed this pass.**
- **Qalam.ai's exact mechanism (rule-based vs. LLM-based) and its accuracy were not
  independently verified** — this pass relied on the vendor's own marketing/app-store
  copy and aggregator summaries, not a first-party technical page or a hands-on test.
- **No first-party bilingual copy-deck template** — the same gap
  `copywriting-deliverables-and-tools.md` already named, not newly resolved here.
- **CoSchedule's and Sharethrough's exact scoring algorithms are proprietary** — both
  state the FACTORS they weigh (word balance, sentiment, passive language, headline
  type) but neither publishes the underlying formula; the composite score itself is
  therefore un-auditable by a writer, a real, confirmed limitation of the
  scored-headline-tool category generally, not specific to either vendor.
- **Whether Bynder Content Workflow's per-field word/character limits are enforced as a
  hard block or a soft warning was not confirmed** — the search summary states limits
  are attached to fields and guide authors "at the point of creation" but does not
  specify the enforcement mechanism.
- **This pass did not check Persado or Phrasee** — two real, named AI-driven marketing-
  language-optimization vendors known to exist in this space (subject-line/ad-copy
  generation and testing) — named here as a known omission, out of this pass's depth
  budget, not silently dropped from the landscape.
- **Snapchat Ads and TikTok Ads' own first-party spec pages** remain unfetched, per
  `copywriting-deliverables-and-tools.md`'s own already-stated gap — not re-attempted
  this pass.
- **Whether large/enterprise agency practice for hand-off, review, or bilingual work
  diverges from the solo/small-studio and SaaS-tool norm sampled throughout this whole
  research base (this file and its two predecessors) remains untested** — every source
  across all three passes teaches from a small-studio, solo-practitioner, or SaaS-vendor
  perspective; no first-party large network agency's internal process was found or
  fetched.

## Index line to add

- [What a studio for copywriters DOES — the whole feature landscape](copywriting-studio-features.md)
  — a DISCOVERY pass mapping the copywriting feature landscape by family (derive · show
  · check · preview · structure · reuse · compare · hand off), extending
  `copywriting-deliverables-and-tools.md` and `newsletter-and-thread-tools.md` from
  fields/limits to FEATURES. Load-bearing finds: readability/passive-voice/repetition/
  cliché/headline scoring are all real, shipped, and mostly **graded-verdict** tools
  (Hemingway, ProWritingAid, Yoast — English-only by the vendor's own admission,
  CoSchedule, Sharethrough) — the ADR-0004-conflicting shape recurs across at least six
  independent tool families; **no real tool was found that deterministically scores a
  draft's AIDA/PAS/awareness-stage coverage**, correcting the archived 2026-08-11 pass's
  own inferred opportunity #9. Real, confirmed swipe-file tooling exists
  (**Foreplay.co**: Chrome-extension ad capture from Meta/TikTok/LinkedIn ad libraries,
  tagged boards, a brief builder) alongside the trade's own long-standing hand-kept
  swipe-file practice. Social/link-share preview is a real, standard, multi-tool
  category (Facebook Sharing Debugger, X Card Validator, LinkedIn Post Inspector, plus
  third-party aggregators) reading Open-Graph/Twitter-Card metadata, the same "bundled
  metadata previewed as a destination card" shape already known from ADR 0024.
  Landing-page **Dynamic Text Replacement** (Unbounce, Instapage) is the one deliverable
  whose copy is authored as several candidate values keyed to a live external variable,
  not fixed at write time. **Wynter/PickFu** are real, confirmed pre-launch
  panel-feedback tools genuinely distinct from the excluded analytics/A-B category —
  human judgement on a draft before it ships, flagged for a deliberate later scoping
  call. **Arabic**: OSMAN is a published, peer-reviewed, structurally different Arabic
  readability metric (syllable/Faseeh-based, not a Flesch reuse) with no confirmed
  commercial in-editor shipment; **Qalam.ai** is a real shipped Arabic
  spelling/grammar/style checker with automatic diacritization and Hemingway-style
  colour-coded flags; dedicated open-source Arabic diacritization systems (Mishkal,
  Farasa, Shakkala) exist as their own feature category, relevant to any spoken
  deliverable; no Arabic equivalent of any English scored/derived tool (headline scorer,
  cliché detector, brand-tone deriver) was found. Checked 2026-09-03.

---

## Addendum, 2026-09-04 — labeling alternate versions, and a generic headline-kind vocabulary

**Provenance:** claude-sonnet-5 · subagent · 2026-09-04

**Method note.** This pass tried `curl` first, per instructions. Every general-web
domain it attempted (duckduckgo.com, bing.com, google.com, coschedule.com,
en.wikipedia.org, hubspot.com, aclanthology.org, example.com) returned a proxy-level
`403`/`connect_rejected` — "the egress proxy denied the CONNECT (organization policy)."
Only code-hosting domains (`api.github.com`, `raw.githubusercontent.com`) passed. This is
a blanket organization-policy block on general web egress for this session, not a
per-domain refusal, so it was not retried per the proxy's own README ("do not retry
organization policy denials"). The pass fell back to the `WebSearch` tool (distinct from
the forbidden `WebFetch`) and every finding below is therefore **search-aggregated**
(summarized from search snippets, not fetched first-party pages) unless marked otherwise
— a real, load-bearing confidence ceiling, not a formality.

### 1. Do real tools let a writer LABEL alternate versions, and how?

Checked, across ad/experimentation, UX-copy, and design tooling: the converged real
answer is **free text, not a closed taxonomy of "kinds."** No tool found lets a writer
tag an alternate with a semantic type (e.g. "this one is the curiosity headline"); every
tool that names alternates at all uses either a plain incrementing letter/number the
writer can optionally rename, or a fully free-text field.

- **Ditto's Variants** (help.dittowords.com/en/articles/11502612-variants,
  search-aggregated, checked 2026-09-04) — the base text is labeled **"Base"**; each
  added variant is created with its own text and, per Ditto's own developer docs
  (`developer.dittowords.com/concepts`), exported JSON carries two meta keys per variant:
  **`variant_name`** and **`variant_description`** — both writer-authored free text, no
  closed list. Stated use cases: localization (one variant per language) and
  A/B-experimentation copy ideas "in context." This directly extends and sharpens this
  file's own already-confirmed Ditto Variants entry (§Compare above) with the actual
  field names.
- **Optimizely Experimentation** (help.optimizely.com and Optiverse community post,
  search-aggregated, checked 2026-09-04) — variations default to **"Variation 1,"
  "Variation 2"** etc.; a "Rename Variation" action lets the experimenter overwrite this
  with a free-text name, constrained only to alphanumeric-starts-with-a-letter in some
  product tiers (an integration constraint, not a taxonomy). Downstream analytics strings
  carry whatever free text was chosen.
- **Mailchimp's A/B testing** (mailchimp.com/help/about-ab-tests, search-aggregated,
  checked 2026-09-04) — each test variant is called a **"Combination"**, labeled plainly
  **"Combination A," "Combination B"** (up to 3), a fixed alphabetic label with no
  free-text rename found — the plainest possible closed label, letter-only, carrying no
  semantic content about what kind of variant it is.
- **Google Ads' Ad variations** (support.google.com/google-ads/answer/7438541 and
  /7439892, search-aggregated, checked 2026-09-04) — this feature does not label
  alternates at all in the sense asked; it is a find-and-replace/pin/reorder tool applied
  across many live ads at once, with no per-variant name field surfaced in the search
  results.
- **Figma component variants** (help.figma.com/hc/en-us/articles/360056440594,
  search-aggregated, checked 2026-09-04) — extends this corpus's own
  `alternate-versions-and-takes-across-tools.md` finding (a per-property dropdown, not a
  stepper). The naming layer beneath that dropdown is a **property=value pair** the
  designer writes free text for both halves (e.g. `State=Hover`, `Size=Large`) — again
  free text, structured as an axis/value pair rather than a single closed "kind" label.
  Figma's own guidance: keep property names and their values written consistently within
  one component set, and property names should "describe the axis" (State, Size, Type).
- **VWO** — could not confirm a per-variation rename UI from search results (its own help
  center pages returned only campaign-level, not variation-level, renaming); **not
  confirmed** either way.
- **CoSchedule Headline Studio** — its own support pages confirm the tool lets a writer
  **save and revisit multiple headline versions** ("keep them at the top of your list"),
  but search results did not surface a specific label/name field for a saved headline;
  **not confirmed** whether a saved headline gets a free-text name, a type tag, or only
  its own text as its label.

**Verdict on Q1:** every real, confirmed instance is a **name, not a category** — either
a plain letter/number the writer may rename (Optimizely, and implicitly Mailchimp's fixed
A/B/C), or a writer-authored free-text field (Ditto's `variant_name`, Figma's
property=value text). This corroborates rather than contradicts this corpus's own
`alternate-versions-and-takes-across-tools.md` (Scrivener: timestamp + optional
free-text title; Final Draft: ordinal "x of y," no label at all) — across every family
checked (writing-tool version history, ad/CRO experimentation, UX-copy variants, design
variants), **no tool was found that offers a closed list of "kinds" to tag an alternate
with.** A closed-list "kind" tag for Takes would be an invented control with no found
precedent in any family.

### 2. Is there a documented, generic, non-proprietary vocabulary of HEADLINE KINDS?

The in-repo lead (archived `research-2026-08-11-copywriting-craft.md` §A2) names an 8-item list —
News · How-To · Question · Direct-Benefit · Curiosity/Reveal · Testimonial · Command ·
List/Number — and states plainly, in its own text, that this is **not Caples' own
numbered canon**: "the widely circulated '35 headline formulas' lists are third-party
derivations... attribute to Caples the *approach*, not a copied list." This pass checked
that caveat directly and confirms it independently.

- **Caples' own classification, per multiple independent summaries** (Goodreads,
  Wickedfire, Medium/"The 3 Classes of Successful Headlines," search-aggregated, checked
  2026-09-04, no single source fetched first-party) is **three classes**: **Self-Interest,
  News, Curiosity** — not the 8-item list. The book (*Tested Advertising Methods*, 1932
  and later revised editions) separately contains "31 ways to write headlines" per most
  summaries (one summary said "31," search results for a "35" count trace instead to a
  named third party, Lars Lofgren's own blog compilation, "The 35 Headline Formulas of
  John Caples" — **a derivative work under an individual's own byline, not Caples'
  chapter**, corroborating the archived note's caveat exactly). **The archived note's
  8-item list itself could not be traced to Caples, or to any single named primary
  source, in this pass** — treat it as the archived pass's own inference, not as Caples'
  own canon, consistent with the archived note's own honest flag.
- **A separate, convergent, and more genuinely generic vocabulary does exist**, taught as
  journalism/content-writing pedagogy rather than credited to one author: **Declarative,
  Question (interrogative), Command (imperative), List/Number, How-To** — found
  independently across a journalism-course glossary (Fiveable's "Headline formats: Honors
  Journalism Study Guide" and "Types of Headlines to Know for Intro to Journalism,"
  journalism.university's "Diverse Headline Formats," and Indeed.com's career-advice "19
  Types of Headlines" — all search-aggregated, checked 2026-09-04). These sources
  converge on the same five or so basic types **without citing Caples or any single
  named author** — this is the closest thing found to a genuinely generic, uncredited,
  non-proprietary vocabulary, though it traces to no one identifiable primary source
  either; it reads as folk/pedagogical convention, accreted across journalism and
  content-marketing teaching rather than authored once.
- **One named attribution was found for one specific type-word**: Copyblogger's own
  headline-formula article states the term **"command headline"** comes from **Bob Bly's
  *The Copywriter's Handbook*** — a real, citable, single-author source for that one word
  (not the whole taxonomy).
- **CoSchedule's "17 Types of Headlines"** (coschedule.com/headlines/types-of-headlines,
  search-aggregated, checked 2026-09-04) is CoSchedule's own authored, numbered list
  (confirmed distinct from Caples' 3-class canon and overlapping partially with the
  journalism-pedagogy list above: Question, Command, Testimonial, List-post among its
  17) — a **vendor's own content asset**, not a generic or academic source; usable as
  evidence that "headline type" as a category is real and widely taught, not safe to cite
  as itself a non-proprietary primary source (it is CoSchedule's own copyrighted article).

**Verdict on Q2:** the archived note's own caveat is **confirmed independently** — the
8-item list is not Caples' canon and this pass could not trace it to any single named
primary source either. **What IS independently confirmable**: (a) Caples' own real,
citable 3-class taxonomy (Self-Interest / News / Curiosity) — safe to cite as Caples',
generic-idea, public-domain-adjacent per the archived note's own IP framing; (b) a
five-ish-item vocabulary (Declarative, Question, Command, List, How-To) that recurs
across journalism-education and content-marketing sources with no single credited author
— the closest real candidate for a "generic, non-proprietary" headline-kind list, but
its primary source is diffuse pedagogy, not one citable document, so it should be
described honestly as **convergent trade convention**, not attributed to a named
originator the way Caples' 3-class list can be.

### 3. Does a label or rationale travel into what the writer hands the client?

**Confirmed, with a real, directly on-point source.** Belinda Weaver, a named working
copywriter (copywritematters.com, "A smart copywriter's guide to copy decks:
presenting your copywriting," search-aggregated, checked 2026-09-04 — this extends the
copy-deck finding already in this corpus's `copywriting-deliverables-and-tools.md` §1),
explicitly recommends, when a deck presents more than one headline or CTA option, the
format:

> Option A: [copy] — [rationale]
> Option B: [copy] — [rationale]

i.e. a plain alphabetic label (the same "A/B" convention found in Mailchimp/Optimizely
above, now confirmed independently in the hand-off document itself, not just the testing
tool) paired with a short prose rationale for why that option was written, stated
directly in the deliverable so "the client understands not just what the headline says,
but why it was chosen." This is a genuine, named, first-hand practitioner source stating
that rationale travels into the delivered document — not merely into an internal
strategy deck. It corroborates and sharpens this corpus's own already-confirmed finding
that the copy deck carries "prose change-notes past the first draft" — this pass adds
that **per-option rationale notes at first draft, not only revision notes later,** are
also real, named trade practice.

### Found along the way

- **Mailchimp's "Combination" terminology** is the correct generic name for what its
  own UI calls a variant when more than one dimension (subject + from-name + content) is
  tested at once — worth remembering distinctly from "variant"/"variation," which most
  other tools use for a single-dimension alternate.
- **VWO ships an AI-powered variation generator** ("Editor Copilot") per its own help
  article title surfaced in search — not asked about, named for completeness as another
  instance of the AI-generation trend this corpus already flags elsewhere (Frase,
  MarketMuse, Surfer) as out of this studio's stated scope.
- **Optimizely also ships an "AI variation summary"** and an "AI variation generator for
  text-based elements" per its own support-article titles — the same AI-generation
  pattern, found while searching for the plain rename mechanism, not sought.
- **Figma's toggle-naming convention** ("Show + [Layer/Element Name]") is a specific,
  documented micro-convention for one property type (boolean visibility toggles) inside
  the variant system — narrower than the general property=value finding above but a real,
  citable detail if the studio ever builds a Figma-adjacent property picker.

### Honest gaps

- **VWO's and Litmus/Email on Acid's exact variant-naming UI could not be confirmed**
  either way — search results did not surface a specific help page describing a
  per-variation rename control for either product.
- **CoSchedule Headline Studio's saved-headline label field was not confirmed** — its
  support pages confirm headlines can be saved/revisited but not what, if anything, a
  saved headline is labeled with beyond its own text.
- **No first-party page for any finding in this addendum was actually fetched** — the
  org-policy block on general web egress (see Method note) means every citation above is
  search-snippet evidence, one confidence step below the corpus's usual first-party
  standard; a future pass with working egress should re-verify the load-bearing ones
  (Ditto's `variant_name` field, Caples' actual 3-class canon, Belinda Weaver's Option
  A/B — rationale format) against the sources' own pages directly.
- **Whether any tool anywhere DOES offer a closed "kind" taxonomy for alternates was not
  exhaustively ruled out** — this pass checked the tool families most likely to have one
  (ad/CRO experimentation, UX-copy, design) and found none; a screenwriting- or
  fiction-specific tool beyond Final Draft (already covered by this corpus) was not
  separately searched this pass.

**Index summary (moved out of INDEX.md on 2026-09-11 to keep the index inside its budget; the row now carries the first clause):** by family (derive, show, check, preview, structure, reuse, compare, hand off): readability, passive-voice, repetition, cliché and headline tools are real and mostly scored verdicts (Hemingway, ProWritingAid, Yoast, CoSchedule, Sharethrough); no real tool scores a draft's framework coverage (corrects the archived 2026-08-11 idea); swipe-file tooling (Foreplay), share-card previews (Facebook, X, LinkedIn debuggers), dynamic text replacement (Unbounce), pre-launch panel feedback (Wynter, PickFu); Arabic has its own readability metric (OSMAN), a shipped checker (Qalam) and diacritization tools, and no Arabic scorer of any kind.
