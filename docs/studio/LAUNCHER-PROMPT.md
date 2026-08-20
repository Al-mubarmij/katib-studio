# Launcher prompt — current Studio cold start

_Rewritten 2026-08-21 as a **TEST-FEEDBACK handoff**. #5 (quote card → an outside voice, ADR 0052)
and #6 (captions per language / the transcript cut, ADR 0053) shipped and are browser-verified;
this **completes the six audit items of the de-personalization pass**, and a shot-list UI audit
also landed (`research/shot-lists-av-scripts-and-paper-edits.md`, committed). **The owner is now
going to TEST the shipped features and come back with results.** So the next session's first job
is not to build #7 — it is to act on the owner's findings the RIGHT way: standard, consistent,
root-cause, never a patch and never personalized. This file front-loads exactly the context needed
to do that. **Rewrite this file whenever a phase ships** — a launcher describing last week's studio
is worse than none._

Paste everything inside the fence.

---

```text
# Katib Studio — next session (the owner has test results for you)

First, read the records, in order: CLAUDE.md → docs/studio/HANDOFF.md →
docs/studio/NOW.md → docs/studio/FEATURE-REGISTER.md → docs/studio/OPEN-QUESTIONS.md,
then docs/studio/roadmap.md's section "The de-personalization pass".
Verify HEAD and a clean tree yourself before trusting this prompt — current files and Git
truth outrank anything written here.

## FIRST — the owner is testing the shipped work and will bring you results

The owner said, in their own words, that after testing they want "a solution that is standard
and consistent, and not patching or personalizing." Treat every finding they bring through that
lens. This is the whole job right now; #7/#8 wait until the owner's feedback is handled (or they
tell you to move on).

**How to respond to a finding — the method, every time (do not skip it):**

1. REPRODUCE it yourself in the running app first (dev on 5176; see "Verify, don't guess"). A
   report is a symptom; confirm the symptom before theorising a cause.
2. RESEARCH the standard before designing the fix. Read docs/studio/research/INDEX.md FIRST —
   the six audits + the shot-list UI audit + the toolbar/colour passes are already there. Only
   search the web for what the corpus lacks. What do real tools (Word, Docs, Scrivener, Final
   Draft, Premiere, StudioBinder, Boords, YouTube/Netflix captioning) actually do here? Cite it.
3. Find the ROOT, not the instance. If a finding is one case of a rule that's wrong, fix the
   rule. This project's whole history is "fixed at the root, not the case" (ADR 0039's
   vocabulary table, ADR 0042's whole-tree pace guard, ADR 0046's pattern table). A one-off
   patch that leaves the rule wrong will fail the next case and the owner will notice.
4. Be CONSISTENT with the studio's own patterns. Before inventing anything, check how the studio
   already solves the same shape elsewhere (patterns.test.ts / vocabulary.test.ts are the
   registries; the sibling deliverable views are the precedent). A second hand-rolled copy fails
   the build by design.
5. Never PERSONALIZE. The owner is one user, not the spec (CLAUDE.md working rule). Their own
   suggestions are inputs to weigh against the standard — recommend what is genuinely best for a
   broad creator audience even when it differs from what they asked. Never present a
   research-settled direction as a "personalize it / keep as-is" choice.
6. One self-contained fix = one gate-green commit, code + its records together (see Working
   rules). If a finding is really a separate feature the owner would need to adopt, say so and
   put it in OPEN-QUESTIONS rather than smuggling it in.

**The owner-decisions rule applies to feedback too:** if the app at HEAD disagrees with a record,
the FIRST hypothesis is an owner decision — check git log/blame for the divergence BEFORE touching
anything; update the RECORD to match the app, never the reverse.

## What the owner is testing, and WHERE it lives (so you can act fast)

Three surfaces are the likely subjects. For each: what shipped, where the code is, and what NOT
to undo on a whim (each was a deliberate, recorded decision — reversing it needs the owner's word).

**#5 — Quote card & on-screen text (ADR 0052).** A quote card is now a citation of an OUTSIDE
voice: ONE editable quote field (`quoteText`), the highlighted passage is the POSITION not the
text, a "pull the source's exact words" button copies once (a copy, not a live link — owner's
call), and the preview frame has a picture slot ("Photo of {speaker}", never a file). The 3-way
"Card shows" chooser is CUT. Lower third (name+role) unchanged.
  · Core: packages/core/src/documentDeliverables.ts (ScreenNote/quoteText/screenNoteSourcePull),
    document.ts (pullScreenNoteSourceQuote), deliverableExports.ts (quote-card text/HTML/handoff).
  · View: apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx (QuoteCardText editor,
    QuoteCardFrame with the picture slot, LowerThirdFrame). CSS: deliverables.css (.dl-quote-edit,
    .dl-frame__slot). Do NOT re-add the chooser or a live-link mode on spec.

**#6 — Captions & translations (ADR 0053).** The transcript feature is GONE. Translations of the
script are authored per SECTION in a new "Translations" view under Deliverables (add N languages;
one editor per section). Captions derive PER LANGUAGE: the Captions view has a language switcher
(Original + each translation), same chunker, per-language download.
  · Core: packages/core/src/translations.ts (new — Translation = {id,language,sections}),
    captions.ts (captionsFromSections is the one deriver; derivedCaptions wraps it),
    deliverableExports.ts (translationCaptionsText). Provider: StudioProvider.tsx
    (addTranslation/removeTranslation/setTranslationLanguage/setTranslationSection).
  · View: apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx (Translations component;
    the Captions language switcher). CSS: deliverables.css (.dl-tr*, .dl-lang). Node declared in
    packs/src/deliverableSpecs.ts (deliverable.translations). Do NOT re-add a transcript, or seed
    a translation from the script by machine, on spec.
  · KNOWN gap (named, not a bug): the Hand off PACKET has no per-language caption files yet
    (OPEN-QUESTIONS B10). If the owner asks for that, it's a packet-revision pass, not a patch.

**The shot list (already audited this session; the owner called it "weird").** The shape — a
numbered table grouped by section — IS the external standard (StudioBinder, Boords). The audit
(research/shot-lists-av-scripts-and-paper-edits.md, "UI and presentation" section) found the real
problems and separated them: (a) EMPTY section groups drawn by default where no tool does — this
is #7's territory, and the catch is the per-section Delivery control lives in those empty banners,
so hiding them must RE-HOME Delivery, not lose it; (b) it's the studio's only content table amid
reflowing-card siblings; (c) a fixed 7-column table scrolls sideways in the dock-narrowed pane
where the card siblings use container queries; (d) heavy banner weight even when populated. (b),
(c), (d) are DISTINCT items the owner would need to adopt. The empty groups live in the VIEW
(DeliverablesView.tsx, the `entries.length > 0 || hasDelivery` gate) not core — core's
shotListRows already omits them.

## The queued build work (after the owner's feedback is handled)

#7 and #8 were adopted 2026-08-21 from this session's research; they're in roadmap.md's
de-personalization section. Build to the FAMILIAR STANDARD the research found — NOT owner-taste
choices, and "personalize it / keep as-is" is never on the menu. Each is its own ADR + gate-green
commit; verify in a fresh browser.

  - #7 Seed structure, don't impose it. Research: research/seeded-section-templates-and-roles.md
    (no surveyed tool stamps a fixed section skeleton on every new document — structure is an
    OPT-IN template; the imposed Hook/Context/Payoff/CTA is the divergence, and the seeded titles
    are frozen ENGLISH with no i18n path, so an Arabic writer's new script is born English).
    DIRECTION: a new project seeds BLANK or one empty section; offer the spine as a TEMPLATE the
    writer picks; keep the role MECHANISM as optional data (ADR 0002 — it's near-inert but removal
    is lossy). FOLD IN the shot-list empty-groups fix (show only marked sections; re-home
    per-section Delivery — see the shot-list audit). Revises ADR 0007/0023's seeding; ADR 0026's
    sponsor note and ADR 0038's repurpose degrade gracefully (confirmed in the research). Its own ADR.

  - #8 A familiar highlight / text-colour palette. Research: research/toolbars-and-formatting-
    controls.md (fourth pass). The two colour marks reuse the 6-token --w-chart-* palette, which
    gives the owner's three complaints exactly: NO yellow, MUTED data-viz hues, and highlight ≠
    text sets (matching neither Word's two complete sets nor Docs' one shared grid). Root cause:
    ADR 0035 §2's reuse of the chart palette. DIRECTION: a purpose-built NAMED palette that
    INCLUDES yellow and is CONSISTENT across both marks (Docs pattern — one named set, translucent
    for highlight, full-strength for text), keeping ADR 0004's name-not-hex and theme-safety.
    Edits warraq.css tokens, textMarks.ts (HIGHLIGHT_SWATCHES / COLOR_SWATCHES), marks.css. Its
    own ADR / ADR 0035 §2 addendum. Browser-verify both themes.

  - Roadmap-later — planning only, not standing implementation authorization; needs owner adoption:
    project-type expansion; the fiction runtime multipliers; and the shot-list DISTINCT items
    (b)/(c)/(d) above.

## Five rules that override everything (the owner should not have to repeat these)

1. Design for the audience and the STANDARD, not for one user — CLAUDE.md's working rule of that
   name. The owner is one user, not the spec; do the research-backed familiar practice.
2. Visuals are static template FRAMES that follow the standard look (feel real), never
   invented/dynamic/finished, with slots. The studio SHOWS how something will look.
3. The studio is PRE-PRODUCTION — it ends at Hand off, before the shoot. A feature needing the
   finished video is out of place (that's why the transcript was cut).
4. Verify where the studio stands and what serves the goal BEFORE designing — don't guess,
   improvise, or polish a request into something fancier. Fix the ROOT, hardcode nothing.
5. Do NOT create new files for notes/records — principles in CLAUDE.md, sequence in roadmap.md,
   status in NOW.md, decisions in the ADRs, handoff in this launcher. A new parallel doc is
   fragmentation. Research is KEPT: check research/INDEX.md before any web search — reuse/extend
   the entry that exists, add one only for a genuinely new topic — and write findings back there.

## Verify, don't guess

Read HANDOFF.md working constraint 7 in full before trusting any browser check — ~21 measured
harness blindnesses (self-resizing viewport → click drift, no animation clock, synthetic keys
don't reach ProseMirror, get_page_text reads a hidden <main>, etc.). Browser-verify visual
changes YOURSELF via DOM reads + a screenshot (the reliable route), not by asking the owner —
the owner is doing their OWN look-pass, which is a different thing. Reliable browser flow that
worked this session: start vite on a free port (5176) with --strictPort, navigate, take ONE
screenshot to force the tab to render (innerWidth reads 0 until then), then read_page / DOM
reads. If the owner has a session's dev server on 5175, use 5176.

## Working rules

- One self-contained change in the tree at a time; commit when the gate is green — unasked. A
  Stop hook flags a dirty tree; a dirty tree from a running background agent is not yours to
  commit — say so and hold.
- Gate, in order: pnpm -r typecheck · pnpm --filter @katib/core test ·
  pnpm --filter @katib/studio test · pnpm --filter @katib/studio lint ·
  pnpm --filter @katib/studio build · node tools/check-studio-feature-register.mjs ·
  pnpm run studio:a11y · git diff --check. Code and its records go in the SAME commit. (The
  studio suite flakes on TIMEOUTS under full default parallelism; it is reliably green at
  `pnpm --filter @katib/studio test -- --maxWorkers=3`.) A PostToolUse hook runs studio:a11y
  after every write under apps/studio or packages/ui — expect it to fail mid-edit while imports
  are half-swapped; that's normal, finish the edit.
- Subagents are authorized for muscle work: sequential on the shared tree (or a worktree),
  research agents may run beside a build agent only if they write solely under
  docs/studio/research/. Put the owner-decisions rule and the corpus rule in every brief. Do NOT
  delegate design decisions, ADR wording, or a reframe.
- Write in plain, simple English — to the owner and in the records.
- Rewrite this launcher when work ships; reconcile HANDOFF, NOW and roadmap with reality.
```
