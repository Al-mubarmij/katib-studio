# How to audit a product's interface, and the published numbers to measure it against

**Provenance:** Claude Sonnet 5 · subagent · 2026-09-26

Research only. No repository file touched. Written incrementally as each source is read.
Model doing this research: Claude Sonnet 5 (claude-sonnet-5).

## What was already read (reuse, not re-search)

**`docs/studio/research/INDEX.md`** — read in full (per the studio's "research once" rule). It is a
41,000-word index of ~190 prior corpus entries. None of them is a UI-audit-METHOD entry (heuristic
evaluation, atomic design, spacing scales, VS Code chrome measurements). The two entries closest to
this task are named directly in the index's "kept outside the corpus" list and are the two audits
this task told me to skim (below). Nothing in INDEX.md duplicates the six research targets, so all
six are genuinely new ground.

**`docs/studio/reference/ui-craft-audit-2026-08-12.md`** (skimmed in full, 229 lines) — an
owner-commissioned, code-plus-live-driven audit. Reusable facts, so I do not re-derive them:
- It already grounds the reading column against **Butterick's Practical Typography**: "64ch · 1.6
  leading · 18px serif" is cited as "Butterick-conform" (`base.css:51-52`, `editor.css:406,765-770`).
  I still need Butterick's own numbers first-hand for the table (see §5 below) — the audit asserts
  conformance but doesn't quote Butterick's own stated range.
- It already names the *doubled section heading* ("— HOOK Hook") as a studio-made redundancy (F8),
  and flags "section role doubled on every heading" as a live defect — but it does not check what a
  real manuscript tool does for a heading mark. That is exactly research target #6 below, still open.
- Its own method is: 5 subagents (architecture/density, tokens/typography, "vibecoding-tell hunt"
  with web research, forward placement map, mockup diff) + a live driven session with screenshots at
  1400px/1100px. It does NOT name Nielsen Norman, Atomic Design, or a severity scale with the 0-4 NN/g
  factors — it invents its own S1/S2/S3 ranks with no cited method. This is a gap the new audit should
  fill (an established severity method exists and wasn't used yet — see §2).
- Its own citation rule (R-P2, "Research-first with checkable citations") is exactly the discipline
  the owner is now asking for at whole-product scale: "cites a shipping product with the behavior
  described, or a published guideline (HIG, WAI-ARIA APG, NN/g, Butterick)."

**`docs/studio/reference/research-2026-09-25-surface-audit.md`** (skimmed in full: header, method,
"what holds," found-in-passing, and the 128-row ranked table; the per-surface sections below the
table were not opened since the task says the ranked table + method matters, not each surface's
prose — flagging this so it's not silently treated as fully read).
- Method used: 10 auditors (Opus 5.5) each read disjoint files' full render paths plus every string
  the file shows, tracing strings to their constants. Sources: design-system pattern pages (Apple
  HIG, GOV.UK, WAI-ARIA APG, Carbon, PatternFly, Material, Win32, Polaris), products' own help pages,
  and NN/g. Marked fetched vs. search-summary-only, dated. Its own severity scale is a 3-band
  High/Medium/Low defined ad hoc ("most writers meet it… vs rarely seen"), again not NN/g's four-factor
  0-4 scale.
- Its own header states the limit plainly: **"Nothing was checked in a browser."** This is exactly
  what the owner's new complaint targets — padding/margins/dashes "on screen," a look-and-feel
  question code-reading cannot answer. This is the gap the new audit exists to close.
- It never touches spacing scales, base units, or VS Code/JetBrains chrome measurements. It never
  touches heading-mark conventions (dashes, rules, weight) in manuscript tools. Both are wide open —
  targets #5 and #6 below are untouched by either prior audit.
- Reused finding I will not re-derive: "one word, one thing" violations, greyed-vs-hidden menu items,
  and the standing-explainer complaint are already evidenced there with file:line citations. Not this
  task's job to repeat.

**Conclusion before searching:** both prior audits are architecture/code/pattern audits with zero
overlap with spacing scales, base units, established interface-inventory or heuristic-evaluation
METHOD, or manuscript-tool heading conventions. The six research targets are genuinely unaddressed.
Proceeding to fetch each one now.

---

## 5. Published numbers — running table (built as sources land)

### 5a. Spacing scales and base units

| System | Base unit | Scale (token → value) | Source | Status |
|---|---|---|---|---|
| Atlassian | **8px** | space.0=0, space.100=8px (=base), space.200=16, space.300=24, space.400=32, space.500=40, space.600=48, space.800=64, space.1000=80 | atlassian.design/foundations/spacing | fetched 2026-09-26 |
| IBM Carbon | **2px** | spacing-01=2px(0.125rem), 02=4, 03=8, 04=12, 05=16, 06=24, 07=32, 08=40, 09=48, 10=64, 11=80, 12=96, 13=160 | v10.carbondesignsystem.com/guidelines/spacing/overview (mirrors current carbondesignsystem.com/elements/spacing/overview, which returned no body to WebFetch directly) | fetched 2026-09-26 (via v10 mirror) |
| Material Design 3 | **4dp**, with 8dp as the commonly-used step | recurring values named in search results: 4, 8, 16, 24, 32, 48dp; M3's own spacing overview page (m3.material.io/foundations/layout/understanding-layout/spacing and m3.material.io/styles/spacing/overview) would not render body text to WebFetch (title only) | search summary only, not fetched first-hand | **flag:** I could not get Material's own page to render; the 4dp-base/8dp-step claim is corroborated by multiple independent secondary sources but is not a direct quote from material.io |
| Apple HIG | not stated as a single numeric base unit today | Modern developer.apple.com/design/human-interface-guidelines/layout would not render body text (JS-rendered SPA); today's HIG speaks in **layout guides and safe areas**, not a fixed point-grid, per what secondary sources describe | search summary only for current HIG |
| Apple HIG (legacy Aqua, macOS, pre-HIG-3.0 rewrite) | not a stated grid, but concrete margins are given | "20 point margin all along the left, right, and bottom sides of windows"; controls "14 points from the titlebar or toolbar"; stacked controls "at least 6 points of spacing between them"; "6 points between the colons of … section labels and the stacked controls" | leopard-adc.pepas.com mirror of the old Apple Human Interface Guidelines (Aqua), reached via search summary | **flag: this is the retired Leopard-era Aqua HIG, not current HIG** — cite it as "Apple's classic Aqua HIG (macOS, legacy)" not as today's guidance; useful as an existence proof that Apple once published exact point margins for desktop chrome, but do not present it as current |

### 5b. Pro desktop app chrome, measured from source

**VS Code** — every number below is a **first-hand fetch of the actual workbench source on GitHub**
(microsoft/vscode, `main` branch), 2026-09-26:
- Status bar height: `.monaco-workbench .part.statusbar { height: 22px; }` —
  `src/vs/workbench/browser/parts/statusbar/media/statusbarpart.css`. **22px.**
- Activity bar width: `.monaco-workbench .part.activitybar { width: var(--activity-bar-width, 48px); }`
  — `src/vs/workbench/browser/parts/activitybar/media/activitybarpart.css`. **48px** default.
- Editor tab height, from a `TypeScript` constant (not CSS), `editorTabsControl.css`'s companion
  `.ts` file: `EDITOR_TAB_HEIGHT = { normal: 35, compact: 22, modernUI: 32, modernUICompact: 28 }`
  (all values `px`). **35px is the shipped default; 22px is VS Code's own "compact" tab option.**
- List/tree row height: **not found** in the files I reached (`listService.ts` has no row-height
  constant; the value is computed elsewhere, likely from font size, and I did not chase it further
  given the time budget). Flag this as unresolved rather than guessed — do not let a report assert a
  number here that wasn't actually read from source.
- Live GitHub issues (not spec, but evidence of what users perceive as "the" values) corroborate
  22px status bar and 48px activity bar as the ones people file complaints against — e.g. issue titles
  "Increase status bar height" and "Reduce the width of the default activity bar," both search-summary
  only, dated as currently open at time of search.

**JetBrains** — the published "IntelliJ Platform UI Guidelines" (jetbrains.design/intellij, which
redirects to plugins.jetbrains.com/docs/intellij/) were **fetched** 2026-09-26 (layout page). Direct
finding: **JetBrains does not publish pixel/dp numbers in its guideline prose.** The layout guidance
is relative ("up to 10 characters," "2-3 controls," "similar length"), and the guide states real
component sizes live only in a Figma UI kit, not in the public text. **This is a genuine "no
published number" result** for JetBrains chrome (toolbar height, tool window header, row heights) —
worth stating plainly rather than inventing a number or borrowing VS Code's.

### 5c. Page and text

| What | Number | Source | Status |
|---|---|---|---|
| Comfortable line length | **45–90 characters** ("aim for an average of") | Butterick, *Practical Typography*, practicaltypography.com/line-length.html | fetched 2026-09-26 |
| WCAG line-length success criterion | **no more than 80 characters or glyphs (40 for CJK)** | WCAG 2.1 SC 1.4.8 Visual Presentation, w3.org/WAI/WCAG21/Understanding/visual-presentation.html | fetched 2026-09-26 |
| WCAG 1.4.8 line spacing | at least **1.5×** the font size, within paragraphs | same page | fetched |
| WCAG 1.4.8 paragraph spacing | at least **1.5× the line spacing** (i.e. bigger gap than a line) | same page | fetched |
| WCAG 1.4.12 line height | at least **1.5×** font size | WCAG 2.1 SC 1.4.12 Text Spacing, w3.org/WAI/WCAG21/Understanding/text-spacing.html | fetched 2026-09-26 |
| WCAG 1.4.12 paragraph spacing | at least **2×** font size | same page | fetched |
| WCAG 1.4.12 letter spacing | at least **0.12×** font size | same page | fetched |
| WCAG 1.4.12 word spacing | at least **0.16×** font size | same page | fetched |
| Google Docs default page margin | **1 inch** (2.54cm) all sides | search-summary consensus (support.google.com and multiple how-tos) | search summary only, 2026-09-26 |
| Google Docs Heading 1 spacing | **24pt before / 6pt after** the paragraph | search-summary (multiple how-to sites citing the same default) | search summary only |
| Google Docs Title / Heading 2 size | Title = **26pt Arial**; Heading 2 = **16pt** | search-summary, consistent across multiple sources | search summary only — **Heading 1's own font size was not confirmed** by any source reached (only its spacing-before/after was); do not assert a Heading 1 point size without a better source |
| Word default margins | **1 inch** left/right (and by convention top/bottom) | search-summary (Microsoft's own support pages via secondary how-tos) | search summary only |
| Word Heading 1 default | **Calibri Light, 16pt**, "space before" **12pt**, space after **0** | search-summary, styles.xml-level citation via secondary sources | search summary only — not read from Microsoft's own styles.xml directly |

**Disagreement worth flagging:** WCAG 1.4.8 and 1.4.12 do not agree with each other on paragraph
spacing (1.4.8: 1.5× the line spacing; 1.4.12: 2× the font size — these are different multiples of
different base units, both from the W3C, both currently normative for their own criterion). A report
citing "WCAG says 1.5×" or "WCAG says 2×" without naming which success criterion would be wrong; both
numbers are real, attached to different SCs.

### 5d. Touch/click target minimums

| Source | Minimum | Notes | Status |
|---|---|---|---|
| WCAG 2.2 SC 2.5.8 (Target Size Minimum) | **24×24 CSS px** | Has five named exceptions (spacing, equivalent, inline, user-agent-controlled, essential) — quoted in full below | fetched 2026-09-26, w3.org/WAI/WCAG22/Understanding/target-size-minimum.html |
| Apple HIG (widely cited) | **44×44 pt** | I could not get Apple's own current HIG page to render body text (client-rendered); this number is corroborated by many independent secondary sources but is **not a first-hand Apple quote** in this pass | search summary only |
| Material Design | **48×48 dp** (touch); **44×44 dp** for pointer/mouse targets | "at least 48dp" quoted directly from Android's own accessibility help page; the 44dp pointer-target and iOS-comparison lines are from a secondary summary | touch target dp fetched first-hand (support.google.com/accessibility/android/answer/7101858); pointer-target figure is search summary |
| Material spacing between targets | **8dp or more** | "separated by 8dp of space or more" | fetched, same Android accessibility page |

WCAG 2.5.8 exceptions, quoted (each under 15 words): "Undersized targets… positioned so that if a 24
CSS pixel diameter circle… do not intersect"; "function can be achieved through a different control…
that meets this criterion"; "target is in a sentence or its size is otherwise constrained by…
line-height"; "size of the target is determined by the user agent"; "presentation… is essential or
is legally required."

---

## 6. How a manuscript/script tool marks a section heading on the page

All entries below are **search summary only** (secondary how-to/help articles, screenwriting-craft
sites, and vendor help pages reached through search snippets, not first-hand vendor-doc fetches),
dated 2026-09-26, except where a direct quote with a URL is given.

- **Final Draft (industry-standard screenwriting):** the one mandatory mark is **ALL CAPS** on the
  scene heading; that is the only rule enforced by the format itself. Bold and underline are named
  explicitly as *optional, stylistic* choices some writers add ("popular… because it helps break the
  text up"), not a standard — Final Draft's own guidance says explicitly there is no universal rule
  beyond caps, and that using the software's built-in Scene Heading *style* (not manual bold/caps) is
  what matters for compatibility. **No dash, no rule line, no number is part of the convention.**
- **Highland 2 (Fountain markup):** typing `INT.`/`EXT.` triggers automatic recognition; the heading
  is described as "a bit boldened so it's easier to distinguish" in the writing view, matching
  Fountain's plain-text convention of scene headings in **uppercase**. Again: case + weight, not a
  glyph like a dash.
- **Scrivener:** a section heading on the compiled page is the **Binder title**, pulled in and
  controlled by "Section Layout → Title Appearance," which governs an optional **Prefix & Suffix**
  around the title, plus whether it "run[s] in with the first line." Scrivener is the one tool in
  this set with an explicit *Prefix/Suffix* concept around a heading — but that's an author-chosen,
  configurable string, not a fixed convention the software imposes, and none of the sources describe
  a dash as any kind of default prefix/suffix.
- **Ulysses:** headings are written as Markdown (`#`, `##`, …) and stay visible as literal hash marks
  while writing — "What You See Is What You Mean" (WYSIWYM). The *styled* appearance (size, weight)
  is applied only on export, via a separate export theme/style sheet, not in the writing view. So
  Ulysses' on-page heading "mark" while drafting is literally the typed `#` character(s); there is no
  drafting-time dash, rule, or number.
- **Google Docs:** a heading is a **named paragraph style** that changes size/weight/color only — a
  Title is confirmed as **26pt Arial**; Heading 2 is confirmed as **16pt**; Heading 1's own point size
  was not confirmed by any source this pass reached (only its paragraph spacing was: **24pt space
  before / 6pt space after**, search-summary only). No rule line, dash, or number is part of a Docs
  heading by default; numbering only appears if the writer turns on numbered headings, a separate
  toggle.

**Convergent finding across all five:** every tool marks a section heading with some combination of
**case (caps), weight (bold), size, or an author-typed literal marker (Markdown `#`, or Scrivener's
optional Prefix/Suffix string)**. None of the five ships a **dash** as a section-heading device by
default. This is a real, if search-summary-level, basis for the owner's specific complaint about the
studio's "dashes of the sections" — across the tools reached, a dash is not an established heading
convention anywhere; it would have to be sourced to something else entirely (arguably em-dash-as-
subtitle-separator is a typographic convention, but that's a different use than marking a structural
heading). Flagging plainly: this is five products via secondary sources, not a standards document, so
it is evidence of an absence, not a citation *for* a specific spacing rule.

---

## What no source covers (say plainly, don't paper over)

- **JetBrains' actual pixel/dp measurements** for toolbar height, tool window header height, and row
  height are not published in the guideline prose (jetbrains.design/plugins.jetbrains.com); they live
  only in a Figma kit which is not text-fetchable here. Any report number attributed to "JetBrains"
  beyond what's quoted above would be invented.
- **VS Code's list/tree row height** was not found in the source files I reached in the time
  available (only status-bar height, activity-bar width, and tab height were confirmed from source).
  It is commonly cited elsewhere as 22px, but I could not verify that figure against the actual
  source in this pass — do not report it as fetched.
- **Apple's current HIG** (developer.apple.com/design/human-interface-guidelines/*) is a client-
  rendered site that returned only page titles, no body text, to every fetch attempt in this pass —
  for both Layout and the 44×44pt touch-target figure. The 44×44pt number is extremely widely and
  consistently cited by secondary sources, but this pass could not confirm it as a direct Apple
  quote. Material 3's own spacing page (m3.material.io) has the same rendering problem.
  **Recommendation for whoever writes the actual audit: fetch these two with a JS-capable browser
  tool, not a text-only fetch, before citing them as primary.**
- The studio's own `research/the-fold-and-scroll-cues.md` corpus entry (already in the index, not
  re-read in full for this pass) names "the illusion of completeness" (Tognazzini 1998, NN/g) — that
  is a different problem (whether a panel signals more content below) than what marks a section
  heading, so it is not a substitute finding for target #6 above, just adjacent prior work worth not
  confusing with it.
- **No NN/g page titled exactly "UX audit"** independent of heuristic evaluation was reachable in
  this pass; NN/g's "Expert Review" is a named paid service (consulting page), described only in a
  search summary, and did not resolve when fetched directly. Whoever runs the eventual audit should
  not cite "the NN/g UX audit method" as a distinct citable method beyond heuristic evaluation +
  the prioritization/UX-debt pages already grounded above, unless a working URL for such a page is
  found.
- **Nathan Curtis / EightShapes** is grounded only by search snippets in this pass — eightshapes.com
  itself would not resolve (DNS) from this environment, and the one reachable Medium mirror 403'd.
  Nothing from Curtis in this file should be quoted as if read first-hand.
- **Word's Heading 1 exact styles.xml values** (16pt/12pt-before/0-after/Calibri Light/specific blue
  hex) are consistent across the secondary sources found but were not read from Microsoft's own
  documentation or an actual `.dotx` file in this pass.
- **Google Docs' Heading 1 font size** specifically (as distinct from Heading 2 and Title, both of
  which were confirmed) was not found by any source reached.

---

## Summary for the calling session

**Method, as the sources give it, in steps:**
1. **Inventory** (Brad Frost) — screenshot every distinct UI pattern across the whole product,
   30–90 minutes per first pass, bucket by category (nav, forms, buttons, headings, …), present the
   sheet to a cross-discipline group so inconsistency becomes visible without argument.
2. **Heuristic evaluation** (NN/g) — 3–5 evaluators, each spending 1–2 hours alone walking the
   product against Nielsen's 10 heuristics, logging violations independently, then reconciling as a
   group.
3. **Rate severity** (NN/g) — every finding gets a 0–4 score from three factors: frequency, impact,
   persistence (plus a named market-impact caveat).
4. **Prioritize** (NN/g) — plot findings on a 2-axis matrix (their own worked example: value-to-user
   vs. organizational effort; a UX-debt-specific version tracks impact, frequency, journey stage, and
   low/medium/high fix effort in a spreadsheet). The forced-ranking discussion, not the plot, is the
   point.
5. **(Possible addition, unconfirmed first-hand) Consistency/variant audit** (Nathan Curtis,
   search-summary only) — before naming one canonical version of a recurring UI "thing," collect
   every real instance of it across the product to see the actual range in use.
6. **Compare every finding to a number or a shipped precedent** — this is the discipline this specific
   audit needs and the two prior studio audits under-supplied: NN/g and Frost tell you *how to find
   and rank* problems, but not what a "correct" padding or heading mark is. That has to come from the
   published-numbers table (§5) and the tool-precedent findings (§6) in this file, matched claim by
   claim.

**Published numbers, condensed** (full tables and quotes above): Atlassian 8px base / Carbon 2px base
(both fully enumerated in §5a); Material described as 4dp base with 8dp-step tokens (search-summary
only, page wouldn't render); VS Code status bar **22px**, activity bar **48px**, tab height **35px**
default/**22px** compact (all fetched from GitHub source); JetBrains publishes **no numbers** in its
guideline text; comfortable line length **45–90 characters** (Butterick) vs. WCAG 1.4.8's **80-
character** ceiling (40 for CJK) — two different kinds of claim (a comfort recommendation vs. a hard
accessibility ceiling), not a contradiction but easy to conflate; WCAG 1.4.8 and 1.4.12 give two
different, both-valid paragraph-spacing multiples (1.5× line spacing vs. 2× font size — flag this,
don't average them); WCAG 2.5.8 target minimum **24×24 CSS px** with five exceptions; Material's own
touch-target minimum **48×48dp**, spaced **8dp** apart (fetched from Android's accessibility page).

**Section-heading findings:** five tools checked (Final Draft, Highland 2, Scrivener, Ulysses, Google
Docs) converge on case/weight/size/an author-typed literal marker as what marks a heading; **none use
a dash**. This is search-summary evidence, not a standards citation, but it is a real and consistent
absence across every manuscript/writing tool this pass reached.

**What has no published number at all:** JetBrains chrome measurements, VS Code list-row height (not
found this pass), a distinct "NN/g UX audit method" beyond heuristic evaluation, and any first-hand
Curtis/EightShapes citation (site unreachable). Say this plainly in the eventual audit rather than
inventing a number to fill the gap.

**File:** `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/audit/method-grounding.md`

---

## 1. The interface inventory — Brad Frost, Atomic Design ch.4

Source: atomicdesign.bradfrost.com/chapter-4/ — **fetched** 2026-09-26.

- What it is: "A comprehensive collection of the bits and pieces that make up your user interface."
- Why: exposes inconsistency and builds stakeholder buy-in before a design-system investment.
- Steps, in order:
  1. Gather a cross-discipline team: "Representatives from all disciplines … should be in a room."
  2. Pick one consistent screenshot tool so results can be merged later (Slides/Photoshop/etc).
  3. Screenshot exercise: "Screenshotting and categorizing all the unique UI patterns" that make up
     the experience. First pass timeboxed to "between 30 and 90 minutes."
  4. Present and discuss findings as a group; agree names and rationale together.
  5. Build a master document; flag gaps for later work.
- Categories used to sort the shots: global elements, navigation, forms, buttons, headings, blocks,
  lists, interactive components, media, third-party components, advertising, messaging, colors,
  animation (15+ named categories — a literal screenshot-and-bucket taxonomy, not the
  atom/molecule/organism ladder itself, which is a separate chapter).
- Presentation/use: a shareable artifact "anyone, including non-designers and developers" can read
  and immediately see why an inconsistent UI is a problem; Frost calls it bluntly a "wrecking ball of
  truth and justice" for getting a system funded.
- **Relevance to this audit:** this is the METHOD for "map the studio into areas" — screenshot every
  distinct UI pattern, bucket it by category, and let the resulting sheet itself be the argument. It
  is a mapping/cataloguing method, not a rightness method — it says nothing about which spacing is
  correct, only what patterns exist and where they repeat or conflict.

## 2. Heuristic evaluation — Nielsen Norman Group

### 2a. How to conduct one
Source: nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/ — **fetched** 2026-09-26.
- Definition: "a method for identifying design problems in a user interface," evaluators judging the
  design against usability guidelines (the ten heuristics).
- Evaluator count: **"Three to five people should independently evaluate"** the same interface — the
  stated reason is that any one person, however experienced, misses issues the others catch.
- Process: (1) prepare — pick evaluators, train them on the heuristics, run a practice round, fix a
  documentation method, narrow scope; (2) each evaluator spends "1–2 hours" alone getting familiar
  with the product, then works it systematically against the ten heuristics, logging violations;
  (3) the team consolidates findings together, resolves disagreement, and prioritizes.
- This page itself does not carry the severity scale — that lives on the separate severity page (2b).

### 2b. The 10 usability heuristics
Source: nngroup.com/articles/ten-usability-heuristics/ — **fetched** 2026-09-26. Jakob Nielsen,
originally published 24 April 1994.
1. Visibility of system status — "keep users informed about what is going on… within a reasonable
   amount of time."
2. Match between system and the real world — plain language and real-world conventions, not
   system-internal jargon.
3. User control and freedom — a clearly marked "emergency exit" and undo for a wrong turn.
4. Consistency and standards — "Users should not have to wonder whether … words, situations, or
   actions mean the same thing."
5. Error prevention — remove error-prone conditions, or confirm before a costly action.
6. Recognition rather than recall — put options and information in view; do not require memorizing
   them across screens.
7. Flexibility and efficiency of use — accelerators for experts that a novice never has to see.
8. Aesthetic and minimalist design — "Interfaces should not contain information that is irrelevant
   or rarely needed."
9. Help users recognize, diagnose, and recover from errors — plain-language error messages that name
   the problem and suggest a fix.
10. Help and documentation — searchable, task-focused help, offered in context.

### 2c. Severity rating scale
Source: nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/ — **fetched** 2026-09-26.
- The 0–4 scale, verbatim:
  - 0 — "I don't agree that this is a usability problem at all"
  - 1 — "Cosmetic problem only: need not be fixed unless extra time is available"
  - 2 — "Minor usability problem: fixing this should be given low priority"
  - 3 — "Major usability problem: important to fix, so should be given high priority"
  - 4 — "Usability catastrophe: imperative to fix this before product can be released"
- Three factors combined to land on a number:
  1. Frequency — "Is it common or rare?"
  2. Impact — "Will it be easy or difficult for the users to overcome?"
  3. Persistence — one-time (learnable) vs. "will users repeatedly be bothered by the problem?"
  - Plus a named caveat: market impact can make an "objectively" minor problem matter more than the
    three-factor score alone implies.

## 3. Prioritising what was found — NN/g

Sources: nngroup.com/articles/prioritization-matrices/ (**fetched** 2026-09-26) and
nngroup.com/articles/ux-debt/ (**fetched** 2026-09-26); nngroup.com/articles/prioritize-usability-issues/
and nngroup.com/consulting/expert-review/ returned **HTTP 404 / no renderable body** — those exact
addresses do not resolve as I reached them; treat as "not reached," not "does not exist."

- Definition: a prioritization matrix is "a 2D-visual that shows the relative importance of a set of
  items based on two weighted criteria."
- Axes NN/g actually shows: **value to the user vs. organizational effort** (their own worked
  example); they note teams substitute other paired criteria (impact/feasibility, ROI/% of users).
- Scoring process they describe: each team member gets colored dots and votes "based only on
  criteria that fall within their domain of expertise"; the votes are plotted as a first draft; the
  group then "discuss[es] and negotiate[s] placement" until the plot is agreed.
- Purpose: "allows teams to consistently make informed decisions regardless of the emotion or bias
  in the room" — i.e., the matrix's value is the forced ranking discussion, not the plot itself.
- NN/g's own UX-debt article gives the audit-specific version of the same idea: "Use a
  prioritization matrix in the form of a scatter plot to see where the issues fall on the dimensions
  of user value and effort to fix." It also states the field list a spreadsheet-style version needs:
  user-impact description, the affected journey stage, occurrence frequency, who reported it, and a
  low/medium/high fix-effort estimate — and states plainly: "UX problems with existing features
  could and should often get assigned higher priority than new features."
- **Note against a clean quadrant model:** NN/g's own prioritization-matrix piece does not name the
  common four-quadrant labels ("quick wins/big bets/fill-ins/money pits" — that terminology traces to
  general product-management sources, not NN/g's own text) — flagging so the audit doesn't
  over-attribute a specific quadrant vocabulary to NN/g that its fetched page doesn't use.
- I did not find a single NN/g page titled exactly "UX audit" that lays out an audit method distinct
  from heuristic evaluation; NN/g's "Expert Review" is a paid consulting service description
  (search-summary only, 404 on direct fetch), not a public how-to method page. So: no first-hand NN/g
  "audit method" page beyond heuristic evaluation + the debt/prioritization pages above — worth
  saying plainly rather than inventing a citation.

## 4. Consistency / design-system audits — Nathan Curtis / EightShapes

**Search-summary only** — eightshapes.com and www.eightshapes.com both failed to resolve (DNS error)
from this environment, and the one Medium mirror I could reach
(medium.com/eightshapes-llc/system-features-step-by-step-e69c90982630) returned HTTP 403. So nothing
below is a first-hand quote; it is what search snippets attribute to Curtis, dated 2026-09-26.
- Curtis's design-system workflow names six phases: START, COMPOSE, TEST, PRESENT, REVIEW, DELIVER.
  START is where audits sit: it "sets up files and audits for reusable things."
  Later, before a feature is scoped ("Propose"), teams do "an audit across experiences… to assess
  needs and current patterns" — i.e., collect real, live instances of a component (buttons, cards,
  form fields) across the whole product before designing the system version, rather than starting
  from an ideal.
- One added step beyond Frost's inventory and NN/g's heuristic pass, per these summaries: Curtis's
  audit is explicitly about **collecting multiple real instances of the same "thing"** (e.g. every
  card/tile in the product) to find the actual range of variation before naming one canonical
  version — closer to "how many ways does this product already draw a button" than "is this button
  usable." That is a genuine additional step the interface inventory and the heuristic evaluation
  don't spell out by themselves: inventory says catalogue everything once; Curtis's audit says
  collect every *variant* of one thing to find the real spread before standardizing it.
- Flagged honestly: I could not verify this against Curtis's own words (site unreachable, mirror
  403'd), so weight it as directional, not a quotable citation, in the final report.

---
