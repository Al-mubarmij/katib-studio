# Launcher prompt — current Studio cold start

_Rewritten 2026-08-21 after **#6, captions per language / the transcript cut, shipped**
(ADR 0053, superseding ADR 0036 §3): the transcript feature is gone (model, view, root tree node,
.ktb persistence, packet folder — FR-U267 retired), a new `translations.ts` holds N per-section
translations, captions derive per language through one deriver, authored in a `deliverable.translations`
view beside Captions; browser-verified. **This completes the six audit items of the de-personalization
pass.** A separate shot-list UI audit also landed this session (`research/shot-lists-av-scripts-and-
paper-edits.md`, committed) — its empty-groups finding folds into #7. **Rewrite this file whenever a
phase ships** — a launcher that describes last week's studio is worse than none._

Paste everything inside the fence.

---

```text
# Katib Studio — next session

First, read the records, in order: CLAUDE.md → docs/studio/HANDOFF.md →
docs/studio/NOW.md → docs/studio/FEATURE-REGISTER.md → docs/studio/OPEN-QUESTIONS.md,
then docs/studio/roadmap.md's section "The de-personalization pass".
Verify HEAD and a clean tree yourself before trusting this prompt — current files and Git
truth outrank anything written here.

## The work: continue the de-personalization pass (owner-directed)

A re-grounding of studio features that had drifted toward one person's workflow. The settled
items, their direction and build order live in roadmap.md under "The de-personalization pass"
— READ IT; do not re-argue what's decided. Shipped so far (verify hashes yourself via git log):
  - A2f — File ▸ Duplicate obeys the one-Script rule (ADR 0029 addendum).
  - The six audits, in the research corpus.
  - #1 Timing pace-consistency (ADR 0042 addendum) — two drifted surfaces re-threaded from
    one resolved value + a whole-tree guard.
  - #2 Colour picker → standard swatch grid (ADR 0048 addendum), browser-verified.
  - Strikethrough as the 6th mark (ADR 0035 addendum) — value-less span like B/I/U, semantic
    <s>. Its keyboard shortcut is the only piece left, deferred (OPEN-QUESTIONS A2b).
  - #3 Estimated position on the script (ADR 0051) — a labelled "~4:10" front time on each
    marked short, in the Shorts lens and the Inspector; one core primitive (frontTimes).
  - #4 Shot list → anchored passages (ADR 0025 addendum) — one row per writer-MARKED passage
    on the durable-range substrate (anchor.quote, detaches like a screen note), zero-to-many
    per section, script order; delivery (FR-U264) re-homed to a per-section map, canvas gutter
    marker unchanged; entry from the selection bar / Insert / right-click; grouped view.
    Browser-verified. A follow-up removed the legacy-shot-map migration built for it — this is
    a single-writer local studio with NO old-shape data to fold, so it was complexity for a
    case that cannot occur; deliverablesOf stays tolerant. Do not rebuild it on spec.
  - #5 Quote card → an outside voice, pinned by position (ADR 0052, supersedes ADR 0032,
    revises ADR 0025) — the 3-way "Card shows" chooser CUT (quoteFrom + the script|source|edited
    triad removed); ONE editable quoteText field for the outside voice's words; anchor.quote is
    now the POSITION, not the text. The source pull is a one-time COPY (owner's call — not a live
    link; ADR 0032's can't-drift property lost on purpose), via screenNoteSourcePull +
    pullScreenNoteSourceQuote; the attribution LINE still derives live. The static frame gained a
    picture slot ("Photo of {speaker}", never a file). Existing cards fold forward by tolerant
    reading (only writer-authored quoteText carries; no migration machinery). Lower third
    untouched. Browser-verified. Do not re-add the chooser or a live-link mode on spec.
  - #6 Captions per language / the transcript cut (ADR 0053, supersedes ADR 0036 §3) — the
    transcript feature is GONE (Transcripts record, transcripts.ts, the `transcript` root tree
    node + TranscriptView, its .ktb persistence, the `05-transcripts/` packet folder + serializers;
    FR-U267 retired) because "what was actually said" is post-production and this studio ends at
    Hand off. A new translations.ts holds N per-language translations aligned BY SECTION
    (Translation = { id, language, sections }); captions.ts gained `captionsFromSections` (the one
    deriver; derivedCaptions is a thin wrapper); the Captions deliverable gained a language switcher
    + `translationCaptionsText`; translations are authored in a new `deliverable.translations` view
    beside Captions (list-of-languages + per-section editor). No machine translation, section-level
    not sentence-level. Browser-verified. DEFERRED (named): per-language caption FILES in the Hand
    off packet (OPEN-QUESTIONS B10 — a packet-revision pass; the 05-transcripts folder is gone, not
    replaced). Do not re-add a transcript or seed one from the script on spec.

Next, in order — each its own ADR + gate-green commit. #7 and #8 were adopted 2026-08-21 from this
session's research (now recorded in roadmap.md too, not just here) and MUST be built to the FAMILIAR
STANDARD the research found (they are NOT owner-taste choices — the studio follows the standard, and
"personalize it / keep as-is" is never on the menu):

  - #7 Seed structure, don't impose it. Research: docs/studio/research/seeded-section-
    templates-and-roles.md (verdict: no surveyed tool stamps a fixed section skeleton on every
    new document — all start blank, structure is an OPT-IN template you pick; the studio's
    imposed Hook/Context/Payoff/CTA is the divergence). Also audited: the section ROLES are
    near-inert here — only N9's repurpose slot-matching reads them, and losslessly (removing
    roles just lands a beat in the body instead); nothing gates, validates or computes an
    output from a role. And the seeded titles are baked-in ENGLISH text with no i18n path, so
    an Arabic writer's new script is born with four frozen English headings — the owner's
    "not language-agnostic" is structural fact. DIRECTION (the standard): a new project seeds
    BLANK or one empty section; offer the Hook/Context/CTA spine as a TEMPLATE the writer
    chooses, never one imposed; keep the role MECHANISM as optional data (ADR 0002), do not
    rip it out. This also removes the empty section groups the owner now sees cluttering the
    shot list — so fold in the shot-list view fix: show only sections the writer has actually
    marked, and resolve where per-section Delivery is set once empty groups are gone. Its own
    ADR; revises ADR 0007/0023's seeding; ADR 0026's sponsor note and ADR 0038's repurpose
    degrade gracefully (confirmed in the research). Verify in a fresh browser.

  - #8 A familiar highlight / text-colour palette. Research: docs/studio/research/toolbars-
    and-formatting-controls.md (fourth pass). The two colour marks reuse the studio's 6-token
    categorical --w-chart-* palette, which produces the owner's three complaints exactly: NO
    yellow (the archetypal highlighter, every reference tool's default), MUTED data-viz hues
    instead of bright ink, and highlight {Green·Blue·Teal·Purple} ≠ text {Red·Teal·Blue·Green·
    Purple} — matching neither Word (two complete sets) nor Docs (one shared grid). Root cause:
    ADR 0035 §2's reuse of the one chart palette. DIRECTION (the standard): a purpose-built
    NAMED highlight/text palette that INCLUDES yellow and the familiar highlighter colours and
    is CONSISTENT across both marks (Docs pattern — the same named set, drawn translucent for
    highlight and full-strength for text colour), keeping ADR 0004's name-not-hex rule and
    light/dark theme-safety. Its own ADR / ADR 0035 §2 addendum; edits warraq.css tokens,
    textMarks.ts (HIGHLIGHT_SWATCHES / COLOR_SWATCHES), marks.css. Browser-verify both themes.

  - Roadmap-later — planning only, not standing implementation authorization; needs owner adoption:
    project-type expansion; the fiction runtime multipliers.

#5 and #6 are done — the six audit items are complete. #7 and #8 above ARE authorized
(owner-directed, in roadmap.md); the roadmap-later bucket is not. #7 is next.

## Five rules that override everything (the owner should not have to repeat these)

1. Design for the audience and the STANDARD, not for one user — CLAUDE.md's working rule of
   that name. The owner is one user, not the spec; do the research-backed familiar practice.
   Never present a research-settled direction as a personalize-or-not choice.
2. Visuals are static template FRAMES that follow the standard look (feel real), never
   invented/dynamic/finished, with slots. The studio SHOWS how something will look.
3. The studio is PRE-PRODUCTION — it ends at Hand off, before the shoot. A feature needing
   the finished video is out of place (that's why the transcript is being cut).
4. Verify where the studio stands and what serves the goal BEFORE designing — don't guess,
   improvise, or polish a request into something fancier. Fix the ROOT, hardcode nothing.
5. Do NOT create new files for notes/records — principles in CLAUDE.md, sequence in
   roadmap.md, status in NOW.md, decisions in the ADRs, handoff in this launcher. A new
   parallel doc is fragmentation. Research is KEPT: check docs/studio/research/INDEX.md before
   any web search — reuse/extend the entry that exists, add one only for a genuinely new
   topic — and write findings back there, updating the index.

The owner's live decisions outrank the written record (CLAUDE.md working rule): when the app
at HEAD disagrees with a record, the FIRST hypothesis is an owner decision — check
git log/blame for the divergence's origin BEFORE touching anything; update the RECORD to
match the app, never the reverse. Put this in every agent brief that touches existing behavior.

## Verify, don't guess

Read HANDOFF.md working constraint 7 in full before trusting any browser check — ~21
measured harness blindnesses (self-resizing viewport → click drift, no animation clock,
synthetic keys don't reach ProseMirror, etc.). Browser-verify visual changes YOURSELF via
DOM reads + a screenshot (the reliable route), not by asking the owner. A studio-verify dev
config on port 5176 avoids colliding with another chat's server; if a port is taken, start
vite on a free port and open it by URL.

## Working rules

- One self-contained change in the tree at a time; commit when the gate is green — unasked.
  A Stop hook flags a dirty tree; a dirty tree from a running background agent is not yours
  to commit — say so and hold.
- Gate, in order: pnpm -r typecheck · pnpm --filter @katib/core test ·
  pnpm --filter @katib/studio test · pnpm --filter @katib/studio lint ·
  pnpm --filter @katib/studio build · node tools/check-studio-feature-register.mjs ·
  pnpm run studio:a11y · git diff --check. Code and its records go in the SAME commit.
  (The studio suite flakes on TIMEOUTS under full default parallelism — heavy integration
  tests, unrelated to any one change; it is reliably green at `vitest run --maxWorkers=3`.)
- Subagents are authorized for muscle work: sequential on the shared tree (or a worktree),
  research agents may run beside a build agent only if they write solely under
  docs/studio/research/. Put the owner-decisions rule and the corpus rule in every brief.
  Do NOT delegate design decisions, ADR wording, or the reframes.
- Write in plain, simple English — to the owner and in the records.
- Rewrite this launcher when work ships; reconcile HANDOFF, NOW and roadmap with reality.
```
