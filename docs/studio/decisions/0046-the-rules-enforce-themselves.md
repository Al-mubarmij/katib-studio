# ADR 0046 — The accessibility rules enforce themselves

- **Status:** Accepted. The 2026-08-21 addendum's precedent rule is superseded in part by ADR 0237 (2026-09-24): a surface's precedent is proved by the record of an established pattern, copied word for word, not by citing a research entry or an ADR.
- **Date:** 2026-08-20
- **Phase:** an owner-directed fix pass, in the N10 / ADR 0043 / ADR 0045 sense — not a
  sequence row, not a feature phase, and not part of the F1–F11 production-run sequence.
- **Evidence:** ADR 0044, ten accessibility defects of one shape, all of which shipped
  past a `CLAUDE.md` that says to reuse and past code comments citing WCAG by number.
- **Changes no data model, no persistence shape, no export shape and no product
  behaviour**, with one deliberate exception recorded in §4.

## The rule this pass exists to keep

**A rule nobody can run is not a rule.**

ADR 0044 fixed ten accessibility defects and wrote down why each happened. ADR 0043
fixed a contrast failure and wrote down the same kind of why. Both are excellent
records, and neither can stop the eleventh. The evidence is not theoretical: every one
of those ten defects shipped into a repository that already had

- a `CLAUDE.md` whose first working rule is to reuse rather than re-invent,
- component headers saying in capital letters that they are the ONE implementation,
- and, in several of the broken files, comments citing the exact WCAG criterion.

The instructions were there, they were good, and they did not hold. What HAS held in
this project is the executable kind: ADR 0039's vocabulary table, which caught a third
meaning of "thread" nobody knew about the first time it ran; `colorContrast.test.ts`,
which pins ADR 0043's tokens; `panelDepth.test.ts`, which pins ADR 0045's. So this pass
adds no advice. It adds three things that fail a build.

## 1. The studio gets accessibility linting, at `strict`

The studio had **none**. `apps/studio/eslint.config.js` ran TypeScript, React Hooks and
the FSD layer rules, and nothing that knew what a `role` was.

It now runs `eslint-plugin-jsx-a11y@6.10.2` at **`strict`** over `**/*.tsx`.

**`strict` rather than `recommended`, and the difference is not what it sounds like.**
In this version the two presets enable the SAME 33 rules — 32 on, with
`label-has-for` deprecated and off upstream in both. The difference is entirely how
tightly a handful of them are tuned. Choosing `recommended` would therefore not be
"choosing a sensible baseline"; it would be silently accepting somebody else's
exemptions without stating any of them.

**No rule is turned off.** Five carry options other than the preset's, each for a
reason written in the config beside it:

| Rule | What changed | Why |
|---|---|---|
| `no-static-element-interactions` | recommended's handler list | `onDoubleClick`, `onMouseEnter` and `onContextMenu` are never a control's only route here — a double-click shortcuts a Rename that also lives in a menu, hover-open sits on top of a real button, and a contextmenu handler is the right-click a keyboard raises with Shift+F10. Buys four fewer standing exceptions. |
| `no-noninteractive-element-interactions` | recommended's handler list | Same reason, same three handlers. |
| `no-noninteractive-element-to-interactive-role` | recommended's element exceptions | Allows `<ul role="radiogroup">`, which is the shape ADR 0044's finding 2 endorsed and left standing in Preferences, Packaging and the quote-card chooser: a real list of real `<input type="radio">` rows. |
| `no-noninteractive-tabindex` | `roles: ['tabpanel', 'separator', 'region']` | The three non-interactive things this studio deliberately makes focusable — the APG's own advice for a scrollable panel, the Window Splitter of finding 8, and a named scrolling area. A tabIndex with **no** role still fails, which is the case worth catching. |
| `label-has-associated-control` | `depth: 6` | The studio nests its chip and choice labels two or three spans deep. At the default depth of 2 the rule reported a missing label on labels that plainly have one. |

**Twelve sites are genuinely deliberate, and each says so where it lives.** Modal
scrims, the command palette's `aria-activedescendant` rows, the context menu's own
container, the dialog focus trap, the manuscript's click-to-place-caret, two
preview-follower list rows, the comment composer's `autoFocus`, a form-wide Escape —
and `Resizer.tsx` itself, the component ADR 0044 shipped as the correct answer, which
the rules flag because `separator` sits in their non-interactive table while a splitter
is operable by definition. Every one carries an `eslint-disable-next-line` with the
reason on the line above it: twelve directives across nine files, covering fourteen
rule–site pairs.

**Why per-site and not five lines in the config.** A rule switched off protects nothing
— it would have taken five `'off'`s to go green, and those five are the rules with the
most to say about the next mistake. A named exception protects everything else and says
why it is not one. It also **expires on its own**:
`linterOptions.reportUnusedDisableDirectives` is set explicitly to `'error'`, so the
moment the code under a directive is fixed or deleted, the stale directive fails the
build rather than sitting there excusing a defect that is gone.

## 2. One interactive pattern, one implementation

`apps/studio/src/app/patterns.test.ts`, written deliberately in the shape of
`vocabulary.test.ts` beside it — because ADR 0039 already learned the lesson this test
depends on. That guard began life hard-coded to the single word `reel`. It did its job
perfectly and was **structurally incapable** of noticing the `thread` collision that
arrived next. So the patterns are DATA: each row names the pattern, the ONE place it may
come from, and the ADR 0044 finding that closed the second copy. Guarding a new pattern
is adding a row.

Three rows today:

- **A tab strip** — `role="tablist"`, `role="tab"`, `role="tabpanel"` come from
  `TabStrip`/`TabPanel`. All three roles, not just `tablist`: PackagingView shipped
  `role="tab"` buttons and **no tabpanel at all**, so the missing role was as much the
  defect as the present one.
- **A single-choice control** — `role="radio"` and `role="radiogroup"` require a real
  `<input type="radio">` in the file, reached through `ChipRadioGroup` for a chip row or
  written directly beside its own inputs.
- **A dock splitter** — the `.ed-resizer` class, including its BEM modifiers, comes from
  `Resizer`. `role="separator"` is deliberately **not** guarded: it also means "menu
  divider" in `ContextMenu` and `MenuBar`, a different and correct use of the same word,
  and banning it would fail the build on code with nothing wrong with it.

The sources are **parsed, not grepped** — a `role=` attribute with a literal value, a
`className` tokenised so one class among three needs no combinatorial allowlist, a
`setAttribute('role', …)` call, and any string chunk carrying a guarded class, template
chunks included, because `` `ed-resizer--${edge}` `` is how a copy would be spelled.

### The exceptions, and why they cannot rot

Two surfaces predate this rule and are recorded rather than fixed:

- **`PreferencesWindow.tsx`** hand-rolls a complete, correct, VERTICAL tab list with its
  own arrow-key handler. `TabStrip` has no orientation prop; reuse means changing the
  shared component, which is its own piece of work, not a silent widening here.
- **`CraftTab.tsx`** already uses `TabStrip` and its exported id helpers, and
  hand-writes only the panel div — half-reuse, not a second implementation.

An exception is not a shrug, and ADR 0044 is why: that pass fixed the surfaces that were
BROKEN and said in its own words that there would be "no broader radio/tab/resizer
refactor". A correct-but-separate implementation is a known duplicate, not a live
defect. Pretending otherwise means either failing the build on working code or quietly
widening `homes` until the row guards nothing.

So an exception is checked to **still carry the pattern it excuses**. The moment
Preferences reaches for a `TabStrip` that grew an orientation prop, the guard fails and
says to DELETE the row — rather than leaving a standing licence that would wave a fresh
hand-rolled copy straight through.

### The honest limits, stated rather than discovered later

- A **computed role** (`role={x}`) cannot be resolved by reading the source.
- A role applied by a **stylesheet attribute selector** is not markup and is not seen.
- The radio row asks *"is this the real control?"*, not *"is this the only copy of it?"*.
  Four surfaces build a native-radio group — `ChipRadioGroup` plus a vertical-list shape
  written three times over — and **all four pass**, because all four use a real input.
  That is exactly what ADR 0044 decided. A fifth would pass too. Sharing that shape is a
  refactor an ADR should call for; using a div where an input belongs is the
  accessibility defect, and that is what the row stops.

## 3. Neither guard depends on anyone remembering to run it

`tools/studio-a11y-check.mjs`, behind `pnpm run studio:a11y`, runs both guards, and a
`PostToolUse` hook in `.claude/settings.json` calls it after every write under
`apps/studio` or `packages/ui`. A failure exits **2**, the hook contract's blocking
code, so the reason is fed back rather than swallowed.

It is scoped on purpose: linting one changed file takes about two seconds where linting
the whole app takes ten, and **a guard slow enough to resent is a guard someone
eventually switches off**. The pattern table always runs in full — it is a whole-tree
question by nature and costs about a second. A change to the lint config, the plugin set
or the guard table itself widens to the whole app, because those change what every other
file is judged by.

## 4. The one product change, named because it is one

`HelpWindow.tsx`'s article pane is a scrollable `<div tabIndex={0}>` with no role: a
focus stop with no accessible name. It now carries `role="region"` and a label — the
studio's own answer for this, already used by `NavigatorDock` and `MaterialReader`.

This is recorded rather than buried because it is the one place the alternative was to
switch a rule off to go green, and that is the move this whole ADR exists to refuse. The
label is static rather than the current article's title, because there is no title to
point at before one is chosen and a dangling `aria-labelledby` is worse than a plain
name.

## Every guard was proved by breaking it

A guard nobody has watched fail is a guard nobody knows works — ADR 0039's own words.
Each was deliberately violated and the violation reverted:

- **jsx-a11y** — a `<span onClick>` added to `TabStrip.tsx` failed lint on two rules.
- **The pattern table** — a probe file hand-rolling a tab strip, a `role="radio"` button
  group and an `.ed-resizer` copy produced nine findings, each naming what to use
  instead. The **same** `role="radiogroup"` around a real `<input type="radio">` passed,
  proving the native-input escape is a real distinction and not a hole.
- **The exception expiry** — removing `CraftTab`'s hand-rolled `role="tabpanel"` failed
  the guard with "the exception is stale — DELETE the row".
- **The hook** — proved to fire with a sentinel, then proved to BLOCK: a real `Edit`
  introducing a violation was refused with the lint output fed back.

## Consequences

- The studio has accessibility linting for the first time, at the stricter preset, with
  nothing switched off and every exemption written down at the place it applies.
- Every stale exemption — an eslint directive or a pattern-table row — now fails the
  build instead of quietly becoming a permanent hole.
- Two known pattern duplicates are recorded with what closing them would take, rather
  than being either silently allowed or urgently refactored.
- **No `FR-U###` row moved.** A guard is not a capability — the same reasoning ADR 0043,
  ADR 0044 and ADR 0045 each recorded.

## Not included, deliberately

- **No accessibility refactor.** The twelve exceptions and the two pattern exceptions
  are all deliberate, correct code today; changing any of them is separate work.
- **No runtime accessibility testing** (`axe-core`, `jest-axe`). jsx-a11y reads source
  and cannot see a computed contrast, a focus order or a live region firing. That is a
  real gap and it is named here rather than implied to be covered.
- **No CSS accessibility linting.** The pattern table reads markup, not stylesheets.
- **No widening to `role="tree"`, `role="menu"`, `role="dialog"` or the live regions
  in this pass.** The census found several implementations of each, and which is the
  home was a design decision. Each row has since been added: the menu with ADR 0247,
  and the tree, the dialog and the live region by roadmap row D-B6 on 2026-10-09, each
  with its home and every other file named with its reason.

## Addendum — 2026-08-21: the third table — one surface, one named precedent

This record's own argument ran out of road again. The owner's test-feedback pass
(2026-08-21) found writer-facing surfaces composed from taste — a permanent
language-card list no tool ships, a translation editor with the source hidden, a
twelve-control selection bar heavier than any precedent — every one shipped past the
CLAUDE.md working rule that has said "research familiar patterns before designing"
since the beginning. The written rule did not hold. In this repository only the
executable kind has: the vocabulary table caught a collision nobody knew about, the
patterns table makes a second hand-rolled copy fail the build. So the design rule
becomes the third declared table.

**`apps/studio/src/app/precedents.test.ts`**, in the same shape as the other two:

- a **census** of surface files whose leading comment must carry a `Precedent:` line
  naming the real-world form the surface transcribes and citing the corpus entry that
  checked it — and every cited `research/`/`reference/` path must exist on disk, so a
  claim cannot point at nothing;
- an **exceptions** table for the surfaces built before the rule, each closable the
  same way (check the real form, write or extend the corpus entry, add the line, move
  the row up) — and an exception whose file has already gained its line FAILS as
  stale, this record's own cannot-outlive-the-code mechanic;
- a **suffix-net sweep** (`View|Lens|Window|Page|Panel|Dock|Reader|Tab`) so a new
  surface in neither table fails with instructions rather than shipping silently.

Proved by breaking, all three ways: the census line removed from `LibraryPage` failed
naming the file; a planted `Precedent:` line on `CraftTab` failed as a stale
exception; a planted `FakeView.tsx` failed the sweep. Two files seed the census with
citations that were genuinely checked — `DeliverablesView.tsx` (the shot list's
scene-grouped table; the translations grid's CAT/subtitle pair form) and
`LibraryPage.tsx` (the eleven-tool launch-surface survey).

**Stated limit, honestly:** this guard proves the claim EXISTS and points at a real
entry. It cannot prove the claim true — a wrong precedent can be cited, a right one
badly transcribed. The two practices that close that gap are written beside the rule
in CLAUDE.md: the real product's UI is LOOKED AT before building, and a build brief
pins the form, not just the data rules — the translations editor needed three live
owner corrections precisely because its first brief pinned only the data.
