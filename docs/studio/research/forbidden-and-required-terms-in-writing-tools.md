# Forbidden and required terms in writing/translation tools, and creative-brief mandatories

**Provenance:** claude-sonnet-5 · subagent · 2026-09-04

**Index summary** (moved here verbatim from `INDEX.md` on 2026-09-05, the index's own one-line-per-entry rule, ADR 0154: the row had grown to a paragraph and the index has a byte budget it was about to fail): IMPLEMENTATION GROUNDING for the copy checks: memoQ, Trados, Xbench and Verifika all ship a forbidden-term pass SEPARATE from any required-term pass (two tests, not one bidirectional rule), matching literally rather than by stem; Grammarly Business's Style rules is the closest precedent for how a term list is entered; the trade's own mandatories is ONE bundled brief field, so splitting it in two is the studio's move and is labelled as such; adds CAN-SPAM's postal-address/ad-ID/opt-out trio and RFC 8058 beside the corpus's FTC 16 CFR 255.5 entry. Checked 2026-09-04

**Index summary:** IMPLEMENTATION GROUNDING for the Campaign copy-checks unit
(`packages/core/src/checks.ts`'s new must-say/must-not-say check). memoQ, Trados
MultiTerm, Xbench and Verifika all ship a **Forbidden** flag on a term-base entry,
reported as a QA warning distinct from term-CONSISTENCY checking (which catches a
missing/inconsistent required term as its own, separate check type); Writer.com,
Acrolinx and Grammarly Business confirm the same forbidden/preferred-term shape outside
translation tooling, Grammarly's own form being a CSV of {term, preferred replacement,
explanation}. The trade's own creative brief keeps **mandatories as ONE field**, not two
(must-say/must-not-say split is a studio invention, not a transcribed convention — flagged
honestly below). FTC 16 CFR 255.5 sponsor disclosure was already grounded in the corpus
(`sourcing-disclosure-and-material-facts.md` §1); this entry adds CAN-SPAM's own separate
body of email requirements (physical postal address, ad-identification, one-click
unsubscribe per RFC 8058).

**Honest caveat on method:** this session's sandboxed egress proxy blocks direct `curl`
and `WebFetch` to every general web domain (organization policy — confirmed by testing
en.wikipedia.org, www.ftc.gov, www.asa.org.uk, eur-lex.europa.eu and docs.memoq.com, all
`403`/`EGRESS_BLOCKED`). Every finding below is therefore **WebSearch aggregate-snippet
evidence**, not a directly fetched and re-read source page — the same limitation
`idea-generation-methods.md` and `arabic-invocable-operations.md` already record for this
corpus. Where a search snippet quotes a tool's own UI string, that is transcribed
verbatim; where it paraphrases, this entry says so.

## 1. Forbidden-term QA — the named CAT-tool precedent (memoQ, Trados, Xbench, Verifika)

**memoQ** (docs.memoq.com, blog.memoq.com, search-checked 2026-09-04): a term-base entry
has a **Forbidden checkbox** in the Edit Term Base Entry window — ticking it marks that
target-language term entry as one the QA run should flag if it appears in the
translation. The QA configuration's "Segment and terms" tab carries the checkboxes **"Warn
if forbidden term is used," "Even when there is no source equivalent,"** and **"In the
source segment"** — three independently toggleable conditions, not one on/off switch. A
hit surfaces as a QA warning (a small lightning-bolt icon in the grid). Terms are entered
**per term-base entry** (memoQ's term bases are bilingual, one source term matched to one
or more target terms) rather than as a flat list — a forbidden term is a property of the
TARGET-language entry, not a bare string. **Separately**, memoQ's term-CONSISTENCY check
("Source to target" / "Target to source") verifies that every term-base entry's SOURCE
term that appears in the source text has its expected TARGET term present in the
translation — this is the closer analogue to "required term absent," and it is a
**structurally different check from the forbidden-term one**, not a second flag on the
same entry. Sources: [memoQ — Edit term base entry](https://docs.memoq.com/current/en/Workspace/edit-term-base-entry.html),
[memoQ — Edit QA settings](https://docs.memoq.com/current/en/Workspace/edit-qa-settings.html),
[memoQ — Quality Assurance (QA) warnings](https://docs.memoq.com/current/en/Concepts/concepts-quality-assurance-qa-warnings.html),
[Terminology Management Improvements in memoQ 8.5](https://blog.memoq.com/terminology-management-improvements-in-memoq-8-5).
Checked 2026-09-04.

**Trados Studio / MultiTerm** (community.rws.com, proz.com forum threads, search-checked
2026-09-04): the Terminology Verifier has a checkbox — **"Check for terms which may have
been set as forbidden"** — and a term entry carries a picklist value (a "Forbidden" /
"Allowed" pair, ordering matters for the check to fire correctly per user reports) rather
than a plain boolean. On a hit, "the Verifier will always throw an error message... found
a forbidden term regardless of the source segment." No separate "missing required term"
wording surfaced in this pass's snippets beyond the general glossary-consistency function
common to CAT tools. Sources: [RWS Community — QA for forbidden terms](https://community.rws.com/product-groups/trados-portfolio/trados-studio/f/multiterm/14086/qa-for-forbidden-terms),
[ProZ — Forbidden terms in QA check (F8) in TRADOS](https://www.proz.com/forum/sdl_trados_support/342410-forbidden_terms_in_qa_check_f8_in_trados_question_about_termbase_structure.html).
Checked 2026-09-04.

**ApSIC Xbench** (docs.xbench.net, search-checked 2026-09-04): project settings let a
user **"define forbidden values for terms"** and add prohibited terms/expressions to a
checklist; a completed QA/terminology run **exports an HTML or Excel report** that can be
forwarded to a translator or client. Xbench's terminology check works from **Key Terms**
defined for the project, checked against whether they were used in the translation —
again the same two-sided shape (a term list checked for USE, a separate forbidden list
checked for ABSENCE). Sources: [Xbench — Working with QA Features](https://docs.xbench.net/user-guide/work-qa-features/),
[Xbench — Key Terms](https://docs.xbench.net/user-guide/key-terms/). Checked 2026-09-04.

**Verifika** (e-verifika.com, help.e-verifika.com, search-checked 2026-09-04): a named,
separate **"Detect forbidden terms"** check "spots segments containing a prohibited
translation for a given term." Terms are entered into a **Forbidden Words list**, either
typed **one at a time** or **imported from a text file**. Matching has an explicit,
user-facing toggle — **"Match in target → Whole words"** — confirming Verifika's default
matching is closer to substring/literal and whole-word matching is an opt-in refinement,
not stem/lemma-aware matching. Verifika also ships the mirror-image check named in this
pass — a **reverse terminology check** that flags "a target term exists but the
corresponding source term does not," i.e. an over-use detector, distinct again from
"required term missing." Sources: [Velior — Check Terminology in Translation QA Tool
Verifika Smartly](https://www.velior.ru/2013/04/18/how-to-check-terminology-in-verifika-smartly/),
[Verifika — Terminology](https://e-verifika.com/help_terminology). Checked 2026-09-04.

**Verdict for A1 (translation-QA half): CONFIRMED, with one structural finding the studio
should copy.** Every one of the four named tools treats "forbidden term present" and
"required term absent" as **two separate checks**, not one bidirectional rule — forbidden-
term checking is a blacklist scan of the finished text; required-term/consistency checking
compares the finished text against a source-side expectation. The studio's own unit (one
check that reports EITHER a required term missing OR a forbidden term present) is a
reasonable simplification for a brief-driven English/Arabic copy check where there is no
bilingual term base to drive a real consistency check from — but the four precedents
license reporting them as two DISTINCT finding shapes/messages under one `CheckId`, not
implying they are the same test. Matching should default to a case-insensitive, literal
**substring** match (Verifika's own default before its "Whole words" toggle is turned on)
rather than attempting stem/lemma matching — none of the four tools claim linguistic
matching for forbidden/required terms; that is left to a separate spell/grammar layer.

## 2. Brand-voice and terminology-rule tools outside translation (Writer.com, Acrolinx, Grammarly Business)

Already grounded in the corpus at `copywriting-deliverables-and-tools.md` §2.4 (Writer.com's
Terms Block — a searchable terminology database with type/part-of-speech/description/usage-
example fields; Acrolinx's independently configurable voice/tone/terminology/structure/style
dimensions, surfaced as in-app suggestions wherever the writer already works; Grammarly
Business's Style Guide plus Brand Tones). This pass adds the missing "terms to avoid"
specific: Grammarly Business's own **Style rules** feature (search-checked 2026-09-04) lets
a team **"input rules one at a time or upload a full list in a CSV, with each rule
including the term to avoid and the preferred replacement,"** plus an optional explanation
and a link to internal documentation. Grammarly Enterprise's own copy names the shape
directly: **"preferred vocabulary, banned phrases, tone guidelines, spelling variants, and
product naming conventions."** Source: [Grammarly Business — 6 Essential Style Guide
Components](https://www.grammarly.com/business/learn/style-guide-components/),
[Grammarly Business Style Guide](https://www.grammarly.com/business/styleguide). Checked
2026-09-04. **Verdict: confirmed** — a real, shipped "term to avoid + why + what to say
instead" shape, one entry per row, CSV-importable; this is the closest real precedent for
how the Campaign's forbidden-term list should be entered (a flat list of strings, not a
structured per-language term base — the studio has no bilingual term-base concept and
should not invent one for this).

## 3. Creative-brief mandatories — ONE field in the trade, not two

Multiple agency-facing sources converge (Asana, Smartsheet, Workamajig, Adobe, general
agency-brief guidance, search-checked 2026-09-04, none independently fetched past the
search snippet): **"mandatories"** is the trade's own word for the brief's catch-all of
non-negotiable inclusions — **logo usage, legal disclaimers, brand-guideline
requirements, compliance/regulatory lines, size or format specs** — and the working
advice found repeatedly is that they belong in **ONE clearly labeled section, not
scattered through the brief**, because "creative teams check mandatories last and
important ones can get missed if they are scattered." One snippet states plainly: "briefs
that run short usually omit mandatories, specifications or approvers" — i.e. mandatories
is named as its own top-level field alongside objective/audience/key message/deliverables/
approvers, not split further. No source surfaced in this pass shows a brief template that
splits mandatories into a "must say" field and a separate "must not say" field — targeted
searches for that exact split (`"must say" "must not say"` campaign brief, D&AD brief
mandatories) returned no matching template. Sources: search aggregate over Asana, Adobe,
Smartsheet, Workamajig, Tempo, HubSpot brief-template pages (titles listed in the tool
call; none independently confirmed by direct fetch, per the caveat above). Checked
2026-09-04.

**Verdict: MIXED, and worth stating plainly for whoever implements this.** "Mandatories"
as a bundled field is the real, confirmed trade convention (and ADR 0026 already records
that the studio deliberately OMITTED mandatories from the current four-field Brief,
noting "adding one later is a line of data" — this is that line). But the "must say" /
"must not say" PAIR the build unit asks for is not itself a transcribed trade artifact —
it reads as this studio's own reasonable split of "mandatories" into its two directions
(required inclusions vs. prohibited words), closer in shape to the CAT-tool forbidden/
required-term pair above than to any single published brief template. **This should ship
as a studio decision, honestly labeled as such** (e.g. two plain text areas under one
"Mandatories" brief field, "must say" and "must not say," each one term/phrase per line —
matching Verifika's and Grammarly's own "one per line, or CSV" entry convention) rather
than presented as a direct trade transcription.

## 4. Disclosure — FTC 16 CFR 255.5 (already grounded) plus CAN-SPAM's body requirements

`sourcing-disclosure-and-material-facts.md` §1 already carries 16 CFR 255.5's rule that a
material-connection disclosure must be plain ("sponsored," "ad," "paid partnership"),
conspicuous, and not buried — reuse that, do not re-derive it.

**CAN-SPAM Act** (the FTC's own Compliance Guide for Business, plus RFC 8058 coverage from
Mailgun/Mailmodo/Valimail, search-checked 2026-09-04) requires, per commercial email,
three things distinct from the sponsorship-disclosure rule above:

1. **A valid physical postal address** — the sender's current street address, a USPS-
   registered PO Box, or a private mailbox registered under USPS regulations.
2. **Clear and conspicuous identification as an advertisement**, where required — the FTC
   is explicit that no specific wording is mandated (the word "advertisement" itself is
   not required), only that the disclosure be clear and conspicuous; affirmative consent
   from the recipient removes only this ad-identification requirement, never the
   postal-address or opt-out requirements.
3. **A clear, conspicuous opt-out/unsubscribe mechanism**, honored within 10 business
   days, that must keep working for at least 30 days after the message is sent.

**RFC 8058** (One-Click Unsubscribe, IETF, via Mailgun/Mailmodo/Valimail summaries) adds a
technical layer on top of CAN-SPAM's functional requirement: the **`List-Unsubscribe`**
header carries the POST-to URL, and **`List-Unsubscribe-Post`** signals one-click support;
Gmail and Yahoo began REQUIRING this for bulk senders (5,000+ messages/day) from 2024.
This is a mail-HEADER mechanism, not copy the writer types — out of scope for a text
check, but worth naming so a future "email compliance" check does not conflate the header
requirement with the visible unsubscribe LINK text a writer does write. Sources: [FTC —
CAN-SPAM Act: A Compliance Guide for Business](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business),
[Mailgun — What is RFC 8058?](https://www.mailgun.com/blog/deliverability/what-is-rfc-8058/),
[Valimail — One-click unsubscribe](https://www.valimail.com/blog/one-click-unsubscribe/).
Checked 2026-09-04.

**Verdict: confirmed, and distinct from the sponsor-disclosure line already in the
corpus.** A newsletter/email-format Campaign asset has THREE separate, checkable facts
(postal address present, ad-identification present-if-needed, unsubscribe link present) —
none of them is "superlative claims" or "forbidden terms," so this is scoped as a
DIFFERENT future check, not folded into the must-say/must-not-say unit; recorded here so
it is not re-researched when that check is eventually built.

## Found along the way

- **Ziflow's named "copywriters for checking and legal for checking compliance"**
  sequential-review pipeline (already in `copywriting-deliverables-and-tools.md` §2.5) is
  the real-world review step a forbidden-term/mandatories check exists to make cheaper —
  worth citing if the Campaign ever grows an approval-routing feature.
- **memoQ exports forbidden terms to XLSX with the forbidden ones marked in red**, and
  re-imports an XLSX with red-marked rows as forbidden — a plain, real convention for
  round-tripping a term list through a spreadsheet, useful if the studio ever wants an
  export/import path for a Campaign's mandatories list.
- **DASMA's "Dangerous Words"** (a door/access-systems trade association's own published
  words-to-avoid page, found in Half B search, listed there in full) is an example of an
  INDUSTRY body publishing its own words-to-avoid guidance outside government regulation —
  named here because it is a real, if narrow, precedent for "an association, not a
  regulator, enumerates words," relevant if the Campaign's forbidden-term list is ever
  pre-seeded with an industry-standard starting set rather than left blank.
- **Xbench's HTML/Excel QA report, forwarded to translator or client**, is the same
  "plain findings list, handed to a human, not gating anything" shape ADR 0004 already
  requires of the studio's own checks — an independent confirmation from a different
  trade, not something this pass went looking for.
