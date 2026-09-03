# Boundary audit — every archived stop-boundary sentence checked for a live home (2026-08-24)

_Status: evidence, not authority. The follow-through of ADR 0109's records pass: when the
old NOW.md boundary prose moved verbatim into `now-archive-2026-08.md`, this audit checked
that every prohibition it carried still has a home a future session will actually read —
the owning ADR, the live NOW.md, or CLAUDE.md. Run as ten parallel verification agents
plus one compiling pass (~90+ direct checks against ADR text), each briefed adversarially:
a fabricated home or a missed gap is a real error._

## Verdict

**The written record held far better than the archive's own staleness implied.** Nearly
every "Do not extend Nx" clause is a close paraphrase of language still living in that
phase's own ADR — the phase ADRs were written as self-contained records. All 41 archived
NOW entries substance-match their ADRs (the 12 previously existence-checked-only were
opened and passed). The live rewrites of roadmap/NOW/OPEN-QUESTIONS survived an
adversarial refutation pass with one overstatement found and corrected (the podcast
run-of-show wishlist row — see roadmap.md's corrected bullet).

## Orphans found, and where they were homed (same commit as this file)

- **N10's non-vocabulary root fixes** (stepped spacing scale + no fallback-to-silence-the-
  guard · unconditional heading leading rule / no colour without a role · named-but-empty
  project shows · Cut `atIndex` never backfilled) and **owner decisions D7** (trade terms
  stay; owner veto on renames) **and D8's concrete instance** (Materials ↛ Research) —
  all were cited to ADR 0039 but absent from its body → **ADR 0039 addendum**.
- **The Hand-off scope's grain** (no per-section / per-deliverable / per-folder scope; no
  re-promote action) — implied by ADR 0037 §3, never stated → **ADR 0037 addendum**.
- **N6's Appearance refusals** (no custom palette · no per-project theme · no accent
  picker — the last already cited as fact by ADR 0035 §2) → **ADR 0034 addendum**, which
  also records the part-supersession of "no font setting" by ADR 0057 (text size is the
  writer's own; faces stay one set) and resolves §5's dangling "guard in §6" reference
  (the guard is `helpContent.test.ts`).

## Retired or moot, deliberately NOT re-homed

- **BP-5 "during lifecycle stabilization"** — a time-boxed 2026-08-13 rule whose named
  window no longer exists; its substance (amend ADRs only by narrow supersession) lives
  permanently in ADR 0006 and is demonstrably practiced (ADR 0016 §status, ADR 0012's own
  addendum). Time-expired, not missing.
- **F1–F11's "one at a time, in order" sequencing rule** — only ever lived in
  `FIX-PHASES.md` (evidence-class); the sequence is fully worked through (F7–F11 triaged
  into P8/P10/P13 rather than run as named phases), so there is no live F-queue to order.
- **N2-h/N2-i** (front-door shape) — superseded by ADR 0049 on the owner's own directive,
  with the supersession recorded in ADR 0049 by name. The record working correctly.
- **Five weakly-homed "…without an ADR" clauses** (new deliverable nodes / footage vocab /
  caption norms / project types / packaging profiles) — covered by the general standing
  law (packs are data, ADR 0002; nothing builds without owner adoption, ADR 0006) rather
  than per-item sentences. Left general on purpose: restating the same gate per item is
  the ledger disease ADR 0109 exists to cure.

## Incidental findings kept (not acted on)

- **A vocabulary near-collision worth watching:** ADR 0091's "delivery marks" (emphasis /
  breath / cue — TextMark territory) vs N7's ShotRow "delivery" field (camera/VO
  instructions). `vocabulary.test.ts` reserves "emphasis" but not "delivery mark"; no
  live collision today, but the two features share a word across two data models.
- **N7-m's granularity:** "delivery is per SECTION only" was reversed by ADR 0058 (owner
  direction) — delivery now anchors to marked passages. Any text still citing per-section
  delivery as current is wrong; the register's FR-U264 row states the history correctly.
- The archive is internally inconsistent about FR-U059 (its line 1068 says shipped, its
  line 1086 says undecided) — expected of frozen prose; the archive header warns of
  exactly this, and the live records state it correctly (`shipped`, N7).
- D2 (caret right-click stays native) was deliberately decided WITHOUT its own ADR at the
  owner's word; its home is ADR 0033's decision text. Working as intended.
