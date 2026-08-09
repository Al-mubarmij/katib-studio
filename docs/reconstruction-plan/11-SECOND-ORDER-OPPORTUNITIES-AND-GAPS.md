# 11 — Second-Order Opportunity Map & Gap Analysis

Status: complete · Added 2026-07-25 after the owner's second-round corrections.
This document did two jobs: (a) find the gaps the first plan draft missed, (b) map the
non-obvious opportunities the MVP's *real* assets unlock. **The plan documents (00, 03, 04, 07,
08, 10) were edited based on this analysis** — each gap/opportunity notes where it landed.

Owner corrections this analysis absorbs: analytics is the point of the system; every past episode
has exactly two documents (research + script); a new episode starts with research only — no
script, no YouTube link, and that is a normal state; the system never inspects what is actually
said in the video — the script is assumed to be what was said; no fixtures anywhere in the
product; the sample files are **season 1** (folder named `san3` — the season-3 reading was an
AI inference error, kept here deliberately as a specimen of why owner correction must always win);
English chrome for new MVP surfaces, Arabic preserved as-is and always for content; the owner has
full control — nothing is locked against them.

---

## Part A — Gap analysis (what the first plan draft missed)

Severity: **CRITICAL** = MVP is wrong without it · **MAJOR** = MVP is weaker/harder to test ·
**MINOR** = polish.

### GAP-1 · The episode lifecycle had no "research-only" state — CRITICAL
The plan (and the current product) treats an episode as something that *has* a script and a video.
The owner's actual workflow starts episodes as **research-only**: no script, no YouTube link.
Nothing in the current stage vocabulary or workspace assumes that state; the intake/pairing model
pairs "a document" to "an episode" without a first-class document *role*.
**Plan edit:** 04 gains the two-document model (every past episode = research + script; new
episode = research only) and lifecycle states `in-development → scripted → aired/linked`;
07 M1/M5 build it; 10 gains a research-only acceptance row. J2 (write a new script from research)
is now a named journey in 03.

### GAP-2 · Document roles: research vs script — CRITICAL
The classifier and library speak in script/source/transcript. The real corpus has exactly two
roles: **research** and **script**. Transcript is dead by owner decree (the script *is* what was
said). The pairing bench must confirm role + episode, not just episode.
**Plan edit:** 04 §doc-model; 03 demotes `/library/transcripts`; 07 M1 makes role a first-class,
owner-correctable field.

### GAP-3 · Matching real files needs *title* matching, not id-regex — CRITICAL
The current filename matcher looks for an id pattern (`awk-e042`-style — `app/src/lib/intake.ts:353`).
The owner's real files are named things like «حتمية الحرب.docx» or «الحلقة 35.docx». Some carry an
episode number; many carry only a *title*. The realistic matching signal is **title similarity
against the YouTube-playlist episode spine** plus explicit numbers where present.
**Plan edit:** 07 M3 seeds the spine from the playlist (real titles/dates/order); M1/M3 add
title-similarity suggestions on the Pairing Bench (suggestions only — the owner confirms; the
bench flow already exists and is the right UX).

### GAP-4 · Script-as-aired must be an explicit modeling law — MAJOR
If the script is *assumed* to be what was said on air, then: claims extracted from a script become
"aired statements" only when the episode is linked to a video; before linking they are "drafted
statements". Evidence states must reflect that boundary, and nothing may ever imply the system
verified the video itself.
**Plan edit:** 02 records the law; 04 maps it into evidence states; 06/05 note no ASR anywhere.

### GAP-5 · No-fixtures means the empty states ARE the product at first boot — MAJOR
With no demo data (owner decree), every surface's empty state is the first thing the owner sees,
and the e2e suite can no longer lean on the generated corpus. Good news (verified): the degraded/
empty-state framework already exists and is honest. The test suite keeps synthetic data **inside
tests only**, never reachable from the running app.
**Plan edit:** 07 M0 removes the fixture path from the product (login no longer requires seeding);
10 reworks acceptance to run journeys J1/J2 against a real, initially-empty instance; the old
"demo-mode banner" tests are replaced by "no synthetic rows can exist in the product" tests.

### GAP-6 · Arabic text search needs normalization — MAJOR
Exact search today is SQL `LIKE` (`read_models/misc.py:205-274`). On real Arabic content, hamza/
alef/taa-marbuta/tashkeel variants will make exact search silently miss (e.g. «انسان» vs «إنسان»).
This never surfaced because fixture text was generated from the same pools it was searched with —
a perfect example of why the owner insisted on real data.
**Plan edit:** 07 M1 adds Arabic normalization to the exact-search lane (strip tashkeel, unify
alef/hamza/yaa forms) — cheap, high-yield, and testable with the season-1 corpus on day one.

### GAP-7 · Two credential classes for YouTube — MAJOR
The Data API (API key) yields videos/stats/comments — enough for MVP analytics. Watch-time and
retention need the **Analytics API with OAuth** — a different credential class and consent flow.
The first draft blurred these.
**Plan edit:** 07 M2 scopes MVP to the Data API key; OAuth/retention is a named post-MVP item in
08 (high on the list because analytics is the point of the system).

### GAP-8 · Retrieval scoping for drafting — MAJOR
"Grounded drafting" must distinguish **this episode's research** (primary grounding) from **the
whole archive** (secondary: continuity, have-we-said-this-before). One retrieval pool would
produce plausible-but-wrong grounding.
**Plan edit:** 07 M6 and 02's GEN-01 contract specify two-scope retrieval (episode research first,
archive second, both cited separately in the receipts).

### GAP-9 · Real data is the only copy — backup becomes urgent earlier — MAJOR
With fixtures, data loss was an inconvenience; with the real archive + the owner's corrections,
`bus_state.sqlite` + journal + uploads are irreplaceable from day M1.
**Plan edit:** a minimal backup (one-command tar of store+journal+uploads) moves up into M1's
exit criteria; the full backup/restore/migration UI stays in M8.

### GAP-10 · Owner-control posture — MAJOR (philosophy, but with concrete edits)
The first draft inherited spec language like "no UI element may hardcode", "human-only fields",
frozen vocabulary. The owner's rule: **guardrails yes, locks no** — everything (profile facts,
prompts, gate questions, policies, authority assignments) is owner-editable; ceremonies remain as
confirmation UX, never as refusal.
**Plan edit:** 04's editability matrix is now maximally owner-permissive; 02 restates authority as
"AI never decides; the owner may change anything".

### GAP-11 · Language economics — MINOR (but changes every slice's cost)
Full ar/en parity for every new surface was inherited from the repo's gates. Owner decree: new
chrome is English; Arabic stays as-is; content is always Arabic. The string-parity gate must
accept English-only *new* keys during MVP or it blocks every slice.
**Plan edit:** 07 house rules + 10 QA section reworked; parity restored as post-MVP polish in 08.

### GAP-12 · Season-1 provenance of the sample corpus — MINOR
`fixtures/samples/san3/` was read as "season 3" by inference from the folder name; the owner
corrects: **season 1**. Recorded in 01. The deeper lesson is GAP-10's: inference never outranks
the owner.

---

## Part B — Second-order opportunity map

What the MVP's real assets combine into next. "Enabled by" names the MVP slices whose outputs make
the opportunity nearly free. Ranked by (value to the owner's stated purpose — analytics — ×
cheapness once the MVP exists).

### OPP-1 · Claim ↔ audience-reaction join ("when we said X, the audience said Y")
Once scripts are claims (M6) and comments are harvested per video (M3), and the script *is* the
aired content by law (GAP-4), every claim is joinable to the comment stream of its video.
This is the concrete heart of "analytics is the point": per-statement audience response.
**Enabled by:** M3 + M6. **When:** first post-MVP item (08 P1), pullable earlier if M6 lands well.

### OPP-2 · Performance-by-topic map ("what works")
Entities/topics extracted from scripts (M6) × video stats (M3) = which subjects, people, and
segments correlate with views/likes/comment volume. The fixture world *faked* exactly this
(performance matrix); the real one is a join away once both sides are real.
**Enabled by:** M3 + M6. **When:** 08 P1–P2.

### OPP-3 · Research-vs-script diff ("what survived from research to air")
Both documents per episode (M1) make a per-episode diff cheap: which research points made it into
the script, which were dropped. Editorial memory nobody else has; also the seed of a
research-reuse metric.
**Enabled by:** M1 (+M4 for semantic alignment). **When:** 08 P2; a crude exact-match version is
almost free during MVP.

### OPP-4 · Unused-research miner (the content backlog)
Research items that never appeared in any script, across all seasons = a ready-made ideas backlog
for new episodes, with receipts to the original research docs.
**Enabled by:** M1 + M4 + M6. **When:** 08 P2; feeds directly into J2 (the new-episode journey
starts from exactly this pool).

### OPP-5 · Demand-aware planning (comments → what to make next)
Harvested comments (M3) clustered by theme (M7) × the coverage map (OPP-4) = "the audience keeps
asking about X and no episode covers it". This is the honest revival of the currently-fictional
Planning area.
**Enabled by:** M3 + M7. **When:** 08 P2.

### OPP-6 · Continuity/contradiction guard across seasons
Semantic memory (M4) + claims (M6) = "the new script contradicts what episode 12 said" before
airing. Already carried in 08 P3; noting here that GAP-4's aired/drafted split is what makes the
check meaningful (drafts are checked against *aired* statements).
**Enabled by:** M4 + M6. **When:** 08 P3.

### OPP-7 · Correction-trained matching
Every Pairing-Bench correction is journaled (already true — the journal is append-only). That
stream is labeled training data for improving title-similarity matching and role classification
over time — the system learns the owner's filing instincts without any new UI.
**Enabled by:** M1 journaling. **When:** opportunistic, post-MVP; zero schema work needed now
because the journal already captures it.

### OPP-8 · Receipts-carrying public answers (much later)
Ask-with-citations (M4) over aired claims (GAP-4) is one export away from a public
"what has the show said about X" page with receipts. Deliberately far post-MVP (needs auth +
exposure decisions), but the MVP's receipt schema should not preclude it — already covered by the
roadmap's receipt-versioning constraint.

### Non-opportunities (checked and rejected)
- **ASR/transcript alignment** ("verify the script against the video") — rejected permanently by
  owner decree, and rightly: the cost/complexity is huge and the owner's editorial process makes
  the script authoritative anyway.
- **Auto-publishing / YouTube write scope** — the system reads analytics; it never touches the
  channel. Keeps the credential read-only and the trust model simple.
- **Multi-show generalization work during MVP** — unchanged from the first draft: keep facts in
  data, build nothing speculative.

---

## Part C — What changed in the plan because of this document

| Doc | Change |
|---|---|
| 00 | MVP paragraph + decisions rewritten: analytics core, no fixtures, two-document model, English-chrome stance, three decisions already answered by the owner |
| 02 | Script-as-aired law; owner-full-control posture; GEN-01 two-scope retrieval; transcription in non-goals permanently |
| 03 | Journeys J1/J2 as the organizing spine; transcripts surface demoted; audience surfaces to MVP-KEEP/REBUILD |
| 04 | Two-document episode model + lifecycle states; maximally owner-permissive editability matrix; no-demo boundaries |
| 07 | Full re-sequencing into owner-testable M0–M9 (replaces S0–S10); per-slice "what you can now do / what to try to break" |
| 08 | OPP-1…OPP-6 sequenced into the committed post-MVP lanes; OAuth/retention named; parity polish item |
| 10 | Acceptance reworked around J1/J2 on a real empty instance; no-fixture integrity tests; research-only-episode row; Arabic-normalized search row |
