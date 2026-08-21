# Idea-Atlas sweep for the YouTube project type (2026-08-21)

_What the Idea Atlas holds that actually maps to the CURRENT studio — the YouTube video
pipeline — split into **take now** (buildable soon on seams we already have) and **take
later** (fits the direction, needs bigger foundations). **This decides nothing.** The Atlas
stays candidate memory; moving anything into the roadmap needs your word and an ADR
([`STUDIO-IDEA-ATLAS.md`](../STUDIO-IDEA-ATLAS.md) rule). Companion analysis to
[`bottom-shelf-candidates-2026-08-21.md`](bottom-shelf-candidates-2026-08-21.md)._

## The sweep

Eleven readers went through all ~986 Atlas ideas against the real studio. **The vast
majority — ~700+ — don't fit**: they're far-future multi-room systems, other media (music,
theatre, museum, CAD, aviation), AI, fake scores, post-production (needs the shot/finished
video), live/multi-user/ops (Deewan's world), or things already shipped. What survived the
filter is below, grouped into **8 themes**. Nothing here breaks the studio's rules (no AI,
no fake verdicts, pre-production only, non-modal, single-writer).

**The headline:** the Atlas's real gift to the YouTube studio is not new rooms — it's a set
of **honesty-and-polish upgrades to the pipeline you already have**, concentrated in four
places: **Arabic/translation**, **sourcing & disclosure for factual videos**, **honest
"show-the-basis" readouts**, and **a more complete Hand off**.

---

## My recommended FIRST WAVE (8 — cheap, high-identity, spread across the pipeline)

If you want a shortlist to actually sequence, these are the highest-return, lowest-risk,
most on-brand — each extends a shipped seam, none breaks a rule:

1. **Translation & caption coverage view** (S) — at a glance, which sections still lack an Arabic translation/captions before Hand off. *(LANG-009)*
2. **Translation staleness flags** (M) — edit the English and its Arabic paragraphs are marked "stale, re-check" — never silently look finished. *(LEX-035)*
3. **Basis card on every number** (S) — any runtime, word count, or front-time can show its formula, inputs, and what it excluded. Pure studio identity, cheap. *(IDE-039/054)*
4. **Hand off readiness checklist** (S) — before handoff, a plain present/missing list of everything the packet should carry. Makes "end to end" real. *(CRAFT-014)*
5. **Sponsor / funding disclosure statement** (M) — composes who funded/supplied/restricted the video; extends the FTC note you already ship. *(PUB-025)*
6. **Materials rights & expiry tracker** (S) — fills the "Rights" field you're already deciding about (A4) as pull-only reference. *(ROOM-019)*
7. **Thumbnail/title safe-area guide** (S) — overlays YouTube's real crop zones (duration badge, progress bar, Shorts caption band, mobile crop) on the packaging frame. *(PRESS-004)*
8. **Pre-shoot rundown view** (M) — the whole video as a running order (section · front-time · linked assets · status), so gaps show before the shoot. *(LIVE-013 — also your bottom-shelf top pick.)*

---

## Theme 1 — Arabic & translation (the richest vein; all extend shipped surfaces, zero AI/MT)

**Take now:** translation & caption **coverage view** (LANG-009, S) · source-change
**staleness flags** (LEX-035, M) · **do-not-translate** marking for names/quotes/brands
(LEX-037, S) · **translator's note per paragraph** (LEX-036, S) · **numeral profile**
(Arabic-Indic vs Western per language, LEX-015, S) · **transliteration field** for the
pronunciation guide (LEX-016, S) · **richer pronunciation entries** (syllable/stress/dialect,
LEX-027, M) · **register tag** (Fusha/dialect, LANG-011, S) · **marks survive translation**
(comments/shot marks stay linked in the grid, LEX-038, M) · **RTL/bidi hygiene check** on the
script's own text (COMIC-010, M) · **Arabic title/caption rendering check** on the packaging
frame (ROOM-007, M).

**Take later:** project **glossary / term board** (LEX-028) · **translation-memory reuse**
with a match explanation, hand-accepted (LEX-034) · finer source↔target **alignment
foundation** (LEX-031) · **XLIFF exchange** for outside human translators (LEX-040) ·
form/lemma/root inspector (LEX-012) · spelling-variant tracker (LEX-019) · multiple witnessed
pronunciations (LEX-047) · translator decision log (LEX-048) · "what must survive
translation" (CORE-005) · translation-loss note (CORE-008) · typeface-pair note (LANG-012).

## Theme 2 — Sourcing, claims & disclosure (factual-video discipline; never a truth verdict)

**Take now:** **sponsor/funding disclosure statement** (PUB-025, M) · **claim + disclosure
unit** — bind a caveat to a claim so trimming can't drop it (PUB-008, M) · **Materials rights
& expiry tracker** (ROOM-019, S) · **richer honest material facts** (how acquired, excerpt
bounds, access limits, named unknowns — no credibility score, INTEL-002, M) ·
**unknown-provenance label** (CORE-013, S).

**Take later (bigger but on-identity):** **Claim-Check Packet** — check one claim against its
own linked Materials and record "supported as stated / needs qualification / unable to
determine", never a truth verdict (KNOW-024) · **story-spine across packaging** — trace the
Brief's angle through title/description/thumbnail/Shorts/quote-cards so promo never drifts
(PUB-017) · refutation criteria (KNOW-008) · observation-vs-interpretation mark (KNOW-003) ·
claim-type tags (KNOW-006) · competing-explanations register (KNOW-007) · research method
card (KNOW-009) · negative-search record (KNOW-010) · excerpt provenance (KNOW-016) · field
notebook (KNOW-015) · rights checklist across everything used (CHAIN-004) · show-where-an-
unavailable-source-was-used (TRUST-009) · use/royalty reconciliation (PUB-015) · source-link
health note (CMP-075) · import-provenance passthrough (CMP-074) · pre-release consequence
check (PUB-020).

## Theme 3 — Honest derivation & one-click inspection (the "show the basis, never a verdict" identity)

**Take now:** **basis card on every number/count/highlight** (formula, inputs, exclusions,
staleness — IDE-039/040/054, S) · **click any object → its definition, every use, its
actions** (keyword/Material/passage — IDE-001/002 + passage-mirror CMP-004, M) · **write-back
contract per field** (does editing this write to the script, stay local, or copy once? —
IDE-042, M) · **effect label on every command** (inspect vs write vs export, shown before you
run it — IDE-046, M) · **honest recovery history** (separate autosave recovery from named
versions — IDE-018, S) · **one standard "not-resolved-yet" vocabulary** across comments/links/
shot-rows/translations (CORE-014, S) · **structural search** ("Hook sections with no linked
Material" — IDE-007, M) · **marks legend** (one place naming every canvas mark — MAP-008, M).

**Take later:** structure-safe rename/split/merge (IDE-003) · consistent **bilingual name
changes** across Arabic/Latin/transliteration (IDE-004) · passage history trace (IDE-011) ·
version bisect for a lost detail (IDE-010) · "why did this render" for a chapter/caption
(IDE-015) · progressive structural vocabulary (IDE-022) · honest can't-parse card (IDE-023) ·
declared-condition alerts (IDE-030) · named/frozen selections (IDE-052/053) · named
constraints for one video (IDE-050).

## Theme 4 — Timeline, rundown & delivery marks (pre-shoot planning along the runtime)

**Take now:** **pre-shoot rundown view** (running order with front-times + status — LIVE-013,
M) · **exposure-plan readiness grid** (a lane per voice/caption/asset; cell = ready /
reusable-hold / not-yet-made — ANIM-003, M) · **delivery/breath/cue marks over the script**
for the teleprompter read (PERF-028 + STAGE-001, M).

**Take later:** spotting sheet (FILM-012) · scene-breakdown tags on shot rows (FILM-021) ·
shoot-order board (FILM-022) · multi-channel entry/exit plan (ANIM-017) · reveal-timing/
payoff marker with a spoiler check (COMIC-003).

## Theme 5 — Packaging fit & honesty

**Take now:** **thumbnail/title safe-area guide** (PRESS-004, S). (Plus the Arabic rendering
check in Theme 1 and the story-spine trace in Theme 2.)

**Take later:** **what-if sweep of packaging variants** vs YouTube limits, side by side
(CMP-047) · packaging honesty self-check (CRAFT-024) · multi-surface truncation preview
(CRAFT-010) · stale-export warning that names the cause (IDE-027) · output proof wall
(ROOM-027).

## Theme 6 — Hand off completeness (this is what makes "end to end" literally true)

**Take now:** **readiness checklist** (CRAFT-014, S) · **pre-handoff confirmation** of
revision/language/destination (QUALITY-002, S) · **packet manifest** stating what crossed and
what was left out (CMP-072, S) · **per-recipient turnover packages** — editor/translator/
captioner each get exactly their materials (FILM-009, S).

**Take later:** handoff open-items ledger for the editor (CLIN-006) · context card carrying
the Brief/assumptions (COORD-006) · freeze a marked-passage snapshot for citation (CMP-048) ·
deliverable packet families (ROOM-012).

## Theme 7 — Research dock & back-catalogue

**Take now:** **import receipt** (a factual log per back-catalogue import — LIB-004, S) ·
**"why this matched"** on every Find hit (exact / Arabic-normalized / keyword / comment —
LIB-011, M).

**Take later:** import batch portrait (LIB-001) · typed search results (LIB-007) · related-
materials browse, typed not algorithmic (LIB-014) · research trail (LIB-020) · about/kind/use
tags (LIB-022) · materials coverage map (LIB-028) · private idea constellation (LIB-039) ·
import loss note (ARCHIVE-009) · compare draft witnesses (ARCHIVE-012) · saved Find query
(LEX-010) · search-normalization note (ARCHIVE-016) · full shortcut/focus-order Help map
(TRUST-003, S — cheap, do anytime).

## Theme 8 — Script safety & structure

**Take now:** **warn what breaks before a Cut** — show which shot rows/quote cards/comments/
links will detach before you cut (CORE-016, M).

**Take later:** **extracted-clip context check** — flag when a Short or quote card leans on a
name/comparison that lives only elsewhere and won't travel (CRAFT-011) · structural revision
memory / palimpsest (FILM-018/019) · rhyme & echo / Arabic qāfiya tracker (AUDIO-007) ·
what-the-viewer-knows-so-far (IDE-017) · section keyword index (CMP-071) · sourced data-figure
screen-note (a stat/chart slot with source + caveat, never a rendered chart — CMP-078) ·
easy-read caption layer (CMP-077).

---

## Notes for deciding

- **Three of the first-wave items close things already on your desk:** Materials rights
  (ROOM-019) fills the A4 field you're deciding; the rundown (LIVE-013) is your bottom-shelf's
  own top Atlas pick; the packet manifest (CMP-072) is the honest-loss note the deferred
  packet columns (B11) keep needing.
- **Arabic is where the Atlas is richest and most on-mission** — if you want one theme to go
  deep on, Theme 1 has the most cheap, shipped-seam wins.
- **What I deliberately kept OUT even though it sounds close:** anything that scores or ranks
  ("which title is best", "argument strength"), anything needing the finished/shot video,
  cross-project/corpus features (one project = one video today), and the big compound "rooms"
  (they're the mature-product vision, genuinely later).
- Adopting any of these still needs your pick + an ADR; the Atlas rows stay `UNDECIDED` until
  then.
