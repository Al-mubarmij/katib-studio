# Creative brief field names (English & Arabic), and how real products handle document-to-form import

**Provenance:** Claude Sonnet 5 · subagent · 2026-09-04

_A DISCOVERY pass on two open questions: (A) the standard field/section names on a real creative brief, in English and in Arabic, as practitioners actually write them; (B) what real software does with the parts of an imported document that do not map onto a named field. Corpus reused: `INDEX.md` read in full before starting. ADR 0026 already establishes the English trade names for this studio's four brief fields (single-minded proposition / IPA, target audience, call to action / IPA+Google ABCD, angle / Poynter journalism) — this entry does not re-derive those, only widens past them and supplies the Arabic half ADR 0026 explicitly left open ("Brief fields beyond the four... a data change, not a code" — line 209). `docx-import-what-comes-across.md` is the nearest existing precedent for Q2 (foreign-document import) but is about .docx structural fidelity, not document-to-named-field mapping — a different problem, not reused as an answer._

---

## A. Creative brief field names

### Method note on this pass

`WebFetch` was blocked for every single domain tried in this session (Wikipedia,
HubSpot, Smartsheet, AMA, Screendragon, Scribd, ClickUp, and two Arabic agency sites —
all returned `EGRESS_BLOCKED` from the network egress proxy, not a per-site block).
Everything below therefore comes from `WebSearch` result snippets (which run
server-side and were not blocked) rather than full page reads. A search snippet is a
synthesis of the page, not a verbatim quote unless shown in quotation marks — flagged
per finding below. This is a real limitation on precision, stated plainly rather than
worked around.

### English — wider than ADR 0026's four fields, largely confirming and extending it

ADR 0026 already grounds this studio's four brief fields against named trade sources
(IPA "single-minded proposition", target audience, IPA/Google-ABCD call to action,
Poynter's journalism "angle") — not re-derived here. Widening the search past those
four, real templates and agency how-tos converge on a longer, fairly stable list.
Sources are marketing/SaaS how-to content (Business-in-a-Box, AMA, HubSpot, Adobe
Business Blog, Smartsheet, Screendragon "agency-tested", Simple.io, Workamajig,
Asana, monday.com, Bynder, Amsive, Ohio State's *Writing for Strategic Communication
Industries* textbook chapter) plus agency-specific format names (Ogilvy, JWT, Saatchi &
Saatchi — see ADR 0026 for Saatchi's SMP). None of these could be read in full (see
method note); the field list below is the WebSearch-synthesized composite, cross-checked
across multiple independent queries so the same names kept recurring rather than coming
from one source:

- **Project/client details** — project name, client, brand, requestor
- **Background / context** — why the project exists, category and commercial context
- **Objective(s)** — the business or communication goal, often stated as measurable
- **Target audience** — who it's for, sometimes with a persona or audience insight
- **Insight** — described by one source as living "one level deeper" than the surface
  problem, not "trivia"
  ("advertising problem")
- **Competitive context** — competitor strengths/weaknesses, category landscape
- **Single-minded proposition / key message / the promise** — the one idea (ADR 0026)
- **Reason to believe / support** — the proof points that make the promise credible
  (Ogilvy-lineage term, found repeatedly but not traced to one single first-party
  Ogilvy document — the WebFetch block prevented reading the Scribd "Ogilvy DO Brief
  template" and Strategy Cube's hosted Ogilvy-style template directly)
- **Tone of voice / tone and style** — e.g. "serious, light-hearted, humorous"
- **Call to action** — the behavioural ask (ADR 0026)
- **Mandatories** — required fixed elements: logo, legal lines, brand guidelines,
  client contact info
- **Deliverables** — the specific assets and their specs
- **Media / channels / distribution** — where the work will run
- **Timing / timeline / milestones** — including a final deadline
- **Budget**
- **Success criteria / measurement / KPIs** — "what success looks like"
- **Approval / sign-off** — who approves the work, named stakeholders and roles

This is wider than ADR 0026's four and confirms the ADR's list is a real, standard
subset rather than an invented one — but it is a composite across many sources, not one
canonical 15-field template; individual templates use different subsets and different
groupings of the same ideas (e.g. some fold "insight" into "background", some split
"reason to believe" out from "proposition", some never name "insight" at all).

**Not verified in this pass, flagged rather than asserted:** which single named agency
(Ogilvy vs. JWT's T-Plan vs. Saatchi & Saatchi) originated "reason to believe" as a
distinct field name — search snippets attribute it to "Ogilvy-lineage" practice without
a directly readable first-party document confirming the exact wording.

### Arabic — the open half, findings below

**Overall finding first, because it shapes every term below:** Arabic-language
marketing/advertising practice runs on the *transliterated loanword* **`بريف`**
(brief) at least as often as, and by several signals more often than, the translated
term **`الموجز الإبداعي`** (creative brief, lit. "the creative summary") or
**`الموجز التسويقي`** (marketing brief). Source: *الرجل* magazine's article title itself
— "كيف تكتب الموجز التسويقي 'brief' بشكل مثالي؟" ("How to write the marketing
brief — 'brief' — perfectly?") — prints the English word in Latin script right next to
its own Arabic translation, and a Saudi creative agency (Sakhr, sakhr-sa.co) sells a
service literally named **"بريف تصميم بوستات سوشال ميديا"** (a social-media-post-design
*bareef*) with no Arabic-only term used at all. (arrajol.com, sakhr-sa.co; both found via
WebSearch 2026-09-04; page bodies could not be fetched — see method note.) **This means a
studio surface built only around `الموجز الإبداعي` would miss how the trade actually
writes and says it**, and any Arabic label for this feature should very plausibly carry
`(بريف)` alongside the fuller term, the way the source itself does — flagged as a design
implication, not confirmed as the one right answer.

Per-field findings, each with its confidence and its actual source:

- **Objective — `الهدف`.** CONFIRMED, appears as the objective heading independently
  across multiple unrelated Arabic marketing sources (qtoof.academy's Creative-Brief
  guide, a generic Arabic advertising-elements article, a marketing-brief explainer).
  No second competing term found for this one.

- **Target audience — `الجمهور المستهدف`.** CONFIRMED, and strongly — this is the single
  most consistent term found in the whole pass, appearing in Amazon Ads' own Arabic
  help center (advertising.amazon.com/ar-ae, first-party, checked 2026-09-04), in
  Harvard Business Review Arabic's own glossary (hbrarabic.com, first-party
  translation-of-record publication, checked 2026-09-04), and in every generic Arabic
  marketing article surveyed. **Two competing/synonymous forms also found and in real
  use, not interchangeable by chance but genuinely two different common phrasings:**
  `الشريحة المستهدفة` ("the targeted segment") and `الفئة المستهدفة` ("the targeted
  category") — both appear in real Arabic marketing-education content
  (tech-wd.com, an Algerian university's Moodle course page) as synonyms for the same
  concept, not as a distinct field. `الجمهور المستهدف` is the dominant/default form;
  the other two are real alternates, not the primary answer.

- **Call to action — `الدعوة لاتخاذ إجراء`.** CONFIRMED from first-party sources: Harvard
  Business Review Arabic's own glossary entry is titled exactly **"دعوة لاتخاذ إجراء
  (Call To Action, CTA)"** (hbrarabic.com, checked 2026-09-04) and TikTok Ads Manager's
  own Arabic help center uses the identical phrase (ads.tiktok.com/help, `lang=ar`,
  first-party, checked 2026-09-04). Amazon Ads' Arabic guide independently uses the same
  phrase for the same concept. This is the strongest-confirmed Arabic term found in the
  whole pass — three independent first-party sources, word-for-word identical.

- **Key message / single-minded proposition.** MIXED, two forms found, no way to prefer
  one from this pass: **`الرسالة الرئيسية`** ("the main message") and
  **`الرسالة الأساسية`** ("the foundational/basic message") both appear in real Arabic
  marketing content for the same concept (qtoof.academy vs. Amazon Ads' Arabic display-ad
  guide respectively). **Could not confirm any Arabic rendering of "single-minded
  proposition" as a distinct trade term** — searches for a literal translation
  ("الاقتراح وحيد التركيز", "الفكرة المحورية") returned no real marketing source using
  either as an SMP equivalent; "الفكرة المحورية" ("the pivotal idea") surfaced only in an
  unrelated Montessori-education context. **Verdict: no confirmed Arabic term for SMP
  specifically — only for the broader "key message" it sits under. Do not invent one.**

- **Tone of voice — `نبرة الصوت`.** CONFIRMED, appears independently in two unrelated
  Arabic marketing sources (qtoof.academy, mediastaa.com) with the identical phrase,
  literally "the tone of the voice" — a direct calque of the English term, not a
  separately-coined Arabic idiom. No competing form found.

- **Reason to believe.** **NOT CONFIRMED.** Searched directly (`سبب التصديق`, `سبب
  للتصديق`) and found no marketing usage at all — the only hits were an unrelated
  Google Ads policy page and Saudi digital-certification services (`خدمة التصديق
  الرقمي`, a false-positive on the root ص-د-ق). **No Arabic term for this field is given
  here.** This is exactly the gap the task asked to be honest about rather than filling.

- **Mandatories.** **NOT CONFIRMED as a named field.** No Arabic source found using
  `الإلزاميات` or `الممنوعات` (or any other candidate) specifically as a creative-brief
  section heading — searches for both returned unrelated results (a logo-design
  questionnaire on Scribd that could not be read in full; generic print-design rules).
  A real Arabic logo-brief document (Scribd, "بريف لتصميم الشعارات") almost certainly
  contains a mandatories-equivalent field, but the fetch was blocked and the search
  snippet did not surface its exact wording. **Flagged as an open gap, not filled.**

- **Background.** **NOT CONFIRMED as a distinct field heading.** `الخلفية` is the
  literal, obvious translation and is standard Arabic for "background" generally, but
  no source in this pass was found using it specifically as a creative-brief section
  name (as opposed to plain prose describing what background information a brief should
  contain). Treat as plausible-but-unverified, not as a confirmed trade heading.

- **Deliverables, timeline, budget.** **NOT CONFIRMED as brief-specific headings**,
  though the general-business Arabic vocabulary is unambiguous and was seen used in
  brief-adjacent contexts (arrajol.com's marketing-brief how-to describes needing a
  "الموعد النهائي" / final deadline and a dedicated budget section — "الميزانية جزء مهم
  جداً يستحق فقرة خاصة به", "the budget is a very important part that deserves its own
  paragraph" — without printing a single fixed section-label word for it). Candidate
  terms seen in the wider Arabic business/PM literature: `التسليمات` or `المخرجات`
  (deliverables), `الجدول الزمني` or `التوقيتات` (timeline), `الميزانية` (budget, the one
  completely unambiguous term of the three). None of these is confirmed as the specific
  word a real creative-brief document prints as its section header — only as the general
  Arabic business term for the concept.

### What this leaves for the studio

Solid, multi-source-confirmed Arabic terms exist for four of the studio's core fields:
objective (`الهدف`), target audience (`الجمهور المستهدف`, with `الشريحة/الفئة المستهدفة`
as real alternates), call to action (`الدعوة لاتخاذ إجراء`), and tone of voice
(`نبرة الصوت`). Key message has two confirmed near-synonyms
(`الرسالة الرئيسية`/`الرسالة الأساسية`) but no confirmed Arabic rendering of "single-minded
proposition" specifically. Mandatories, reason-to-believe, and background have **no
confirmed Arabic trade heading found in this pass** — genuine gaps, not filled with
invented terms, per the task's explicit instruction. Deliverables/timeline/budget have
plausible general-business Arabic words but no confirmed brief-specific heading.

---

## B. What happens to unmapped content when a real product imports a document into named fields

Surveyed categories: ATS/resume parsing (Zoho Recruit, Greenhouse, Bullhorn), CRM/CSV
import (HubSpot, Salesforce Data Import Wizard, Microsoft Dynamics 365, Jetpack CRM,
HighLevel), document-extraction/IDP platforms (Docparser, Rossum, Nanonets, Google
Document AI Form Parser), doc-to-form converters (Google's own AI Form Builder,
Automagical Forms, Form to Doc), spreadsheet/no-code table import (Airtable, Coda),
email parsing (Mailparser, Parseur), and AI contract review (Ironclad, LinkSquares).
Same WebFetch limitation as Part A — all findings are WebSearch snippet synthesis, not
verified full-page reads; flagged per item. **The products disagree with each other,
sometimes sharply, and that disagreement is itself the finding — no single
recommendation converges out of this survey.**

**1. Preview-and-confirm before commit is close to universal wherever the destination
has a fixed schema.** Every CRM/CSV importer found puts a mapping-review screen between
"file selected" and "records created": HubSpot shows unmapped columns for manual
dropdown assignment; Microsoft Dynamics 365 marks an unmapped column with a red
exclamation point and forces the user to pick a target field; Salesforce's Data Import
Wizard gates which fields are even offered by page-layout/field-level security first.
Zoho Recruit names this step explicitly — a "Parsing Review" setting that shows every
parsed resume field on a review screen before it becomes a record, recommended
specifically so mis-extraction is caught before it's permanent. Google's own AI Form
Builder (Google Docs → Google Forms) does the same at a different layer: a sidebar
lists every detected question so the person can deselect or fix ones it got wrong before
the form is generated.

**2. What happens to content that never gets mapped splits three ways, and products
pick different defaults:**

- **Silently dropped.** HubSpot's own help content is explicit: unmapped columns are
  skipped and not imported at all — the documented fix is to create the missing custom
  property *before* importing, i.e. the burden is on the user to have a field ready, not
  on the product to preserve the orphaned data.
- **Held for the user to place.** Dynamics 365 and HubSpot's dropdown-per-column model
  don't destroy the unmapped column immediately — they hold it in the mapping UI, unresolved,
  until the person either maps it or explicitly leaves it unmapped (at which point HubSpot's
  own path is #1, drop it).
- **Flagged for a human, not the software, to decide** — this is the IDP/document-AI
  tier's answer and it's structurally different from CRM import: Rossum routes
  low-confidence extractions into what it calls "confidence-driven exception queues";
  Nanonets pairs a confidence score per field with human-in-the-loop review "tied to
  versioned model runs so corrections can be compared over time" — i.e. the correction
  itself becomes data the model can learn from, not just a one-off fix. Ironclad and
  LinkSquares apply the same idea to contracts: LinkSquares grades a contract A–C-or-below
  and only the low grades get routed to a human; Ironclad's AI Assist does clause
  extraction *and* risk flagging together, so the flag is attached to the extracted
  clause itself, not reported separately.

**3. The "attached original" pattern is real and specifically motivated by
auditability, not just convenience.** In ATS software the parsed/structured resume record
and the original resume *file* are kept side by side deliberately, precisely so a
recruiter can open the source document when an extracted value looks wrong — extracted
fields with no source document attached are, in the framing found, "impossible to audit
later." This is a distinct mechanism from a mapping-review screen: it is not a step in
the import flow but a permanent, standing link from the structured record back to the
one true original, kept indefinitely. (Consistent with, and a second independent
confirmation of, this corpus's own `docx-import-what-comes-across.md`, which found
OOXML's own structural information — track changes, `w:bidi` run-level direction — gets
silently flattened by naive importers unless the original is kept recoverable.)

**4. No confirmed "catch-all field" pattern, despite it being a very findable
hypothesis.** Two separate searches specifically for Mailparser/Parseur's handling of
unmatched email content did not surface a named catch-all/fallback field feature in
either product's own documentation reachable via search snippet — Parseur's only
"catch-all" hit was about catch-all *mailboxes* (an unrelated email-routing concept, a
false positive on the same word). **This is a genuine gap in the pass, not a confirmed
absence** — the feature may well exist and simply wasn't surfaced by these two queries;
it is reported honestly as unconfirmed rather than asserted either way.

**5. A no-code/AI-field layer (Airtable, Google Document AI Form Parser) increasingly
handles "doesn't fit a named field" by not forcing a fixed schema at extraction time at
all** — Airtable's AI field can reference an attachment and extract into whatever the
field is defined to hold, PDF by default, images needing a plan-gated Labs flag; Google's
Form Parser extracts "generic entities" (names, addresses, prices) into a table
structure without requiring the target schema to be named in advance. This is a
structurally different answer from the CRM tier's fixed-schema mapping: **push the
schema question later, into how the extracted table is used, rather than resolving it at
import time.**

**What would most change how this studio's import is built, ranked:**
- The split between "silently drop" (HubSpot's stated default) and "hold for a human
  to place" (Dynamics 365, Zoho Recruit's Parsing Review, Google's AI Form Builder
  sidebar) is a real, live disagreement between well-regarded products — not a solved
  question with one right answer, so this studio's own choice is a design decision, not
  a lookup.
- The "attached original, kept permanently, not just during import" pattern (ATS) is
  structurally different from "review screen during import, then it's over" (CRM/CSV) —
  they solve different failure modes (audit-after-the-fact vs. catch-before-commit) and
  a document-import feature for a writing studio plausibly wants both, not one instead of
  the other.
- Confidence-scored, queued-for-a-human review (Rossum/Nanonets/LinkSquares) is a third,
  heavier-weight shape again — it assumes per-field probabilistic extraction, not
  keyword/heading matching, and correction is treated as an input to future accuracy,
  not just a fix. Whether that shape is warranted depends on how the studio's own
  matching works, which is outside this pass's scope.

## Out of scope / not looked at

Product tools for form-builder-native "import" (Typeform, JotForm) beyond the one
Google Forms search; the actual UI copy any of these products show a user (only
search-snippet paraphrase was available, not verified page screenshots — the WebFetch
block prevented reading any of these pages directly); Arabic-language document-import
products specifically (this pass's Part B sources are all English-language products);
whether any product's mapping UI differs for RTL/bidi source documents; pricing or plan
gating beyond the one Airtable Labs note; and any product not named above (this is not
an exhaustive market survey).

## Found along the way

- HBR Arabic (hbrarabic.com) runs a first-party bilingual marketing-terminology glossary
  as a standing content series ("دليل مصطلحات هارفارد بزنس ريفيو") — worth knowing as a
  reusable source for future Arabic marketing-vocabulary questions beyond this entry.
- TikTok Ads Manager's Arabic help center (ads.tiktok.com/help, `?lang=ar`) is a live,
  first-party, dated Arabic UI-string source in the same family as the Amazon Ads
  Arabic help center already used elsewhere in this corpus — both confirm CTA-adjacent
  terms independently.
- Real Arabic marketing practice appears to use `بريف`/`البريف` (the transliterated
  loanword) at least as commonly as any fully-Arabic translation for "brief" itself —
  a finding about the container word, not just its fields, that could matter for any
  future Arabic-facing label on this studio's own brief feature.
- Zoho Recruit's "Parsing Review" setting is a named, real precedent for "review
  parsed data before it becomes a permanent record" as a literal, user-facing toggle,
  not just an implicit UX step.
- python-docx / mammoth's silent-truncation trap for unaccepted track changes (already
  in `docx-import-what-comes-across.md`) is directly relevant to Part B's "silent loss"
  category and should be read alongside this entry rather than re-derived.

## Confidence summary

- Q1 English field list: **confirmed as a real, wider composite**, cross-checked across
  many independent sources; not traced to one single canonical template because none
  exists in the trade.
- Q1 Arabic: **four terms strongly confirmed** (objective, target audience, CTA, tone of
  voice — CTA the strongest, three independent first-party sources verbatim-identical);
  **one term mixed** (key message, two synonymous forms); **three explicit gaps**
  (single-minded proposition, mandatories, reason-to-believe) reported as unfilled, per
  the task's own instruction that an invented term is worse than a gap; **background,
  deliverables, timeline, budget** have plausible-but-brief-unconfirmed general-Arabic
  words.
- Q2: **the three-way split (drop / hold-for-mapping / confidence-queue-for-human) is
  confirmed and real**, sourced to named first-party product documentation for each
  branch; the "attached original" pattern is confirmed with a stated rationale; the
  catch-all-field hypothesis is explicitly unconfirmed, not refuted.
