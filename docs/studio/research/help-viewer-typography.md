# Help window typography — grounding pass

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** the in-app Help window's type roles audited against real software (Apple HIG: hierarchy by weight at shared sizes; JetBrains' published 7-role IDE spec: zero colour differentiation) and against the studio's own shipped roles; the verdict is role MISAPPLICATION, not palette chaos — `w-sub` (a short category label everywhere else) wrapping Help's full summary sentence; a chart-series token (`--w-chart-2`) moonlighting as the quote-bar colour; bare ⌘-shortcuts with no visual identity anywhere (the universal `<kbd>` chip convention — GitHub/MDN/Stack Overflow — plus the studio's own `.pw-keys-key` mono cells next door, never reused). Also confirms two non-defects before recommending: `w-card-title` on Help's rail groups matches the Navigator's own tree-section headers, and the 6–7-role count itself matches what Apple and JetBrains actually ship. Checked 2026-08-29; as shipped the same day (ADR 0034 addendum 3): summary → `w-note`, quote bar → `--w-line-hairline`, and the `w-kbd` chip born in `shared/KbdChip.tsx` with its `patterns.test.ts` row.

Task: ground the visual FORM of the in-app Help window against real software. The
owner rejected the current one: "different colors of texts, different sizes for no
reason, not grounded and not checked against how actually decent softwares do it."

Written as findings land (per CLAUDE.md research rule), not batched at the end.

## 1. Inventory of what ships today

Files read:
- `apps/studio/src/pages/help/HelpWindow.tsx` — the component
- `apps/studio/src/shared/studioWindow.css` — the `.hw-*` layout rules (search: no
  file named `helpWindow.css` exists; the classes live in the shared window sheet,
  lines 314–454)
- `apps/studio/src/pages/help/helpContent.ts` — block kinds: `para`, `list`, `facts`
  (term/note pairs, optional colour `swatch`), `source`
- `packages/ui/src/type.css` — the studio's type-ROLE classes (`.w-*`)
- `packages/ui/src/tokens/warraq.css` — the actual px/weight/hex values the roles
  resolve to

**Every distinct role Help puts text in**, with file:line of the class attachment
in `HelpWindow.tsx` and the role's definition in `type.css`:

| Element in Help | Class(es) | Role defined at | Resolves to |
|---|---|---|---|
| Article title (`<h3>`, e.g. "Getting started") | `w-page-title hw-title` — HelpWindow.tsx:198 | type.css:47–52 | 22px / 1.4 / weight 600 / `--w-ink-primary` |
| Group header in the left rail ("Basics", "Writing", …) | `w-card-title hw-group-title` — HelpWindow.tsx:158 | type.css:56–63 | 12px / 1.5 / weight 600 / **uppercase**, letter-spacing 0.12em / `--w-ink-faint` |
| Page summary line under the title | `w-sub hw-summary` — HelpWindow.tsx:201 | type.css:67–72 | 12px / 1.5 / weight 600 / `--w-ink-faint` |
| Body paragraphs (`para` blocks) | `w-prose hw-para` — HelpWindow.tsx:45 | type.css:127–132 | 14px / 1.6 / weight 400 / `--w-ink-primary` |
| List items (`list` blocks) | `w-prose hw-list-item` — HelpWindow.tsx:50 | (same as above) | 14px / 1.6 / weight 400 / `--w-ink-primary` |
| Facts term (`facts` blocks, `<dt>`) | `w-label hw-fact-term` — HelpWindow.tsx:61 | type.css:109–114 | 12px / 1.5 / weight 400 / `--w-ink-faint` |
| Facts note (`facts` blocks, `<dd>`) | `w-note hw-fact-note` — HelpWindow.tsx:75 | type.css:146–151 | 12px / 1.5 / weight 400 / `--w-ink-faint` |
| `source` blocks (quoted outside text) | `w-note hw-source` — HelpWindow.tsx:83 | type.css:146–151 | 12px / 1.5 / weight 400 / `--w-ink-faint`, **plus** a 2px left border in `--w-chart-2` (a *chart series* colour, studioWindow.css:432–436) |
| Search-box label ("Search help") | `w-label hw-search-label` — HelpWindow.tsx:139 | type.css:109–114 | 12px / 1.5 / weight 400 / `--w-ink-faint` |
| Empty-search message | `w-empty hw-empty` — HelpWindow.tsx:151 | type.css:182–187 | 14px / 1.6 / weight 400 / `--w-ink-faint` |
| Nav page-list buttons ("Getting started", "Keyboard shortcuts", …) | `ed-menuitem hw-page` — HelpWindow.tsx:170 | (editor.css `ed-menuitem`, not a `w-*` role) | inherits ambient UI size/weight; current-page state adds `--w-ink-primary` |
| Tutorial CTA note | `w-note hw-para` — HelpWindow.tsx:214 | type.css:146–151 | 12px / 1.5 / weight 400 / `--w-ink-faint` |
| Inline keyboard shortcuts (⌘K, ⌘S, ⌘,) | no dedicated styling — plain characters inside whichever role wraps them (`w-prose`/`w-note`/facts term) | n/a | same colour/size as surrounding prose — not set apart at all |

**Distinct type roles in play: 7** — `w-page-title`, `w-card-title`, `w-sub`,
`w-prose`, `w-label`, `w-note`, `w-empty` (plus the un-styled `ed-menuitem` nav
rows, and the raw `⌘`-glyphs with no chip).

**Distinct sizes: 4** — 22px (title), 14px (body/prose/empty), 12px (card-title,
sub, label, note) — so in practice 3 sizes, but 4 roles collapse onto the same
12px step (`w-card-title`, `w-sub`, `w-label`, `w-note`) while doing visually
different things: one is uppercase+tracked, one is a semibold summary sentence,
one is a `<dt>` term, one is a `<dd>`/quote/caution. Same pixel size, four
different visual treatments.

**Distinct weights: 2** — 600 (title, card-title, sub) / 400 (prose, label, note,
empty).

**Distinct inks: 2** — `--w-ink-primary` (title, prose, list items, current-page
nav state) / `--w-ink-faint` (card-title, sub, label, note, empty). Plus one
outlier: `--w-chart-2` used as a border colour on `source` blocks — a chart-series
colour repurposed as a text-block accent, not part of the ink ladder at all.

**Resolved hex (Ink theme, the studio's dark default — warraq.css:244–261):**
`--w-ink-primary` = `#ECEDF0`, `--w-ink-faint` = `#8A8680`, `--w-chart-2` =
`#7DA2E8`. (Paper/light theme: `--w-ink-primary` = `#1C1B1A`, `--w-ink-faint` =
`#6D685F`, `--w-chart-2` = `#2E5AA8`.)

**Read on the owner's complaint:** the "different colors" is real but narrower
than it sounds — only 2 inks are in play, not many — the actual defect is **role
proliferation at one size**: 4 different class names (`w-card-title`, `w-sub`,
`w-label`, `w-note`) all sit at 12px/faint, so the page reads as if it's making
distinctions (bold uppercase tracked header vs. semibold sentence vs. term vs.
note vs. citation-with-colour-bar) that don't correspond to a real information
hierarchy a reader can learn. That is the "different sizes/colors for no reason"
critique, restated precisely: not a wrong palette, a **role count with no
reader-facing payoff**, plus one accent colour (`--w-chart-2`) borrowed from
charts for a plain quote block, plus shortcuts that don't read as controls at all.

---

## 2. Corpus check — what already exists

Read `docs/studio/research/INDEX.md` and the two files it points at for this
surface, plus a targeted grep for keyboard-chip conventions.

- **`in-app-help-browsing-patterns.md` (checked 2026-08-22)** grounds the
  LAYOUT of Help — search-narrowed list + content pane — against Notion's Help &
  Support panel and the Intercom/Zendesk widget convention, and corrects
  `HelpWindow.tsx`'s own header comment, which over-claimed "VS Code's shape"
  when VS Code doesn't ship an in-app help browser matching this at all (its docs
  live on the external website). **This entry already covers layout. It says
  nothing about type roles, colour count, or how shortcuts should be
  presented** — that is the gap this pass fills.
- **`keyboard-and-popover-contracts.md`** is about keyboard *behaviour*
  (tab order, dismissal, dialog focus-trap contracts) — not about how a
  shortcut is *displayed* as text. No `<kbd>`/chip convention anywhere in it.
- **Grepped the whole corpus for `kbd`, `<kbd>`, "key chip", "shortcut chip":
  zero hits.** There is no existing entry on how to visually present a keyboard
  shortcut in prose. This is a genuine gap, not something to re-derive from
  memory — covered in §3 below.
- **No corpus entry exists yet on help/documentation-surface typography roles**
  specifically (checked `docx-export-typography-standards.md`,
  `editor-zoom-and-type-size.md`, `visual-identity-and-brand-marks.md`,
  `research-materials-and-reference-readers.md` by filename/grep — all are
  about other surfaces: PDF export, editor zoom, brand marks, source-material
  readers, not chrome-level type roles for a help window). This pass's §3/§4
  become the new corpus entry.
- **One in-studio precedent worth carrying forward: `.pw-keys-key`
  (`studioWindow.css:284–289`)** — Preferences' own keyboard-shortcuts table
  already sets shortcut keys in `var(--w-font-mono)`, right-aligned, distinct
  from their label column. This is the ONE place in the studio that already
  treats a shortcut as a distinct visual object rather than plain prose — Help
  currently does NOT reuse it (its ⌘K/⌘S/⌘, are bare characters inside regular
  paragraphs, per §1's inventory), which is itself an instance of "one pattern,
  one implementation" (ADR 0046) not yet applied between the two sibling
  windows.

---

## 3. Discovery — how real software presents in-app help/documentation typography

Web budget used: 8 fetches/searches total (listed below with what each returned).
This is a survey of the real landscape, not a search for a pre-picked answer.

**Apple Human Interface Guidelines — Typography** (secondary source reproducing
Apple's own scale, fetched 2026-08-29, medium confidence — a GitHub gist, not
apple.com itself, since the live HIG page is a JS app WebFetch could not render;
numbers match Apple's long-published Dynamic Type table from memory-checkable
public knowledge, so treated as reliable):
- **11 named text styles** (Large Title 34pt Bold → Caption 2 11pt Regular), and
  the load-bearing fact: **Headline and Body are the SAME size (17pt)** — Headline
  is Semibold, Body is Regular. Hierarchy at that step is carried by WEIGHT alone,
  not size and not color.
- **Apple's own guidance, as reported: hierarchy comes from weight and size
  COMBINED, not from color** — advising against leaning on color alone for
  emphasis. This is a real, official design system explicitly choosing size/weight
  over color multiplication.
- No specific count of "how many colors in one reading surface" was recoverable
  from this fetch — Apple's separate concept (`label` / `secondaryLabel` /
  `tertiaryLabel` / `quaternaryLabel`, a 4-step opacity ladder over ONE ink) is
  well-known but the gist didn't reproduce it verbatim, so **not independently
  re-confirmed this pass** — stated honestly rather than asserted as fetched.

**JetBrains Platform SDK — Typography** (JetBrains' own published spec for their
IDE UI, which is what renders Quick Documentation popups and tool windows;
fetched directly, 2026-08-29, high confidence — first-party source):
- **Exactly 7 named type roles total** for the ENTIRE IDE chrome, not just help:
  H1 (page header), H2 (section header), Default (body/labels/controls), Default
  Semibold (dialog/popup/tooltip headers), Paragraph (multiline description —
  default size, taller line height), Medium (help text), Medium Semibold (group
  headers in popups).
- **Zero color differentiation specified.** Every role is distinguished by
  size/weight/line-height only — the spec's own words, "do not hardcode font
  sizes," push toward a small closed set of named roles, not toward inventing a
  new size or tint per surface.
- No kbd/shortcut-in-prose styling rule was in this particular page (JetBrains'
  shortcut rendering — a small bordered key glyph via a `<shortcut>` XML tag in
  their help authoring format — is documented elsewhere in their plugin-SDK docs
  but was not independently fetched this pass; noted as unverified rather than
  invented).

**The `<kbd>` chip convention** (aggregated from multiple general web sources on
HTML's `<kbd>` element, searched 2026-08-29 — this is a broad, long-standing web
convention rather than one company's spec, so cited as a pattern, not a single
source): keyboard keys in running text are consistently rendered as a small
**bordered, monospace "key" chip** — border-radius ~2px, ~1–2px padding, a hairline
border (often with a subtle drop shadow to read as a raised physical key), set in
the monospace family, NOT in the body ink's regular weight/color. This is the same
shape GitHub, MDN and Stack Overflow all use for shortcuts, and it is exactly what
this studio's OWN Preferences window already does at `.pw-keys-key`
(`studioWindow.css:284–289`, monospace, right-aligned) — so the precedent is both
external (the web-wide `<kbd>` convention) and internal (the sibling window).

**What this pass could NOT independently verify (named honestly, per the
discovery-research rule — not guessed at):**
- macOS's own Help Viewer / Apple help-book CSS conventions specifically (out of
  budget; Apple's help-book format is legacy HTML/CSS and its exact typography
  was not fetched this pass).
- VS Code's built-in walkthrough/Welcome-page CSS specifically (the corpus's own
  `in-app-help-browsing-patterns.md` already found VS Code has no in-app help
  browser matching this shape at all — its docs live externally — so this pass
  did not re-chase VS Code's walkthrough markdown CSS, which is a narrower and
  lower-value target than the two first-party specs above).
- Obsidian's help site and Scrivener's manual — not fetched this pass (budget
  spent on the two highest-value first-party design specs instead: Apple's and
  JetBrains'). If a future pass wants them, they are the next two to check.
- Stripe's and Linear's docs — one homepage fetch (`docs.stripe.com`) returned
  only a navigation index with no rendered CSS/color information (WebFetch
  converts to markdown, which drops visual styling), so **no color/size count
  was actually confirmed for either** — their reputation for typographic
  restraint is well known but is NOT independently re-verified here and should
  not be cited as checked.

**What the landscape actually shows, honestly stated:** the two sources this pass
COULD verify in detail (Apple, JetBrains — both first-party, both real, both
widely shipped) agree on the same shape from two unrelated design systems: **a
small, closed set of named roles (7–11, not the studio's ad hoc 7 either), where
hierarchy is carried by size and weight, and color is used sparingly or not at all
to distinguish role from role.** Neither source stacks four different role names
onto the same pixel size. That convergence, from two organizations that don't
coordinate with each other, is the strongest available evidence for the spec
below.

---

## 4. THE SPEC

**Verification before recommending, per the "verify, don't guess" rule** — two
checks that changed the spec below from a first guess:

- Checked whether `.w-card-title` is really card-only: `apps/studio/src/pages/editor/projectTree.css:76-83`
  shows the Navigator's OWN collapsible tree-section headers ("Chapters",
  etc. — `.ed-nav-section__heading`) already carry `w-card-title`, with the
  file's own comment confirming it: *"Type comes from `w-card-title` in the
  markup."* So Help's rail group headers ("Basics", "Writing", …) reusing
  `w-card-title` is an ALREADY-precedented pattern (grouped-list-section
  headers, not literal cards only) — not a defect. Corrected before writing
  this spec, not after.
- Checked every other use of `.w-sub` in the app (`grep -rn "w-sub\b"`):
  `CraftTab.tsx:515` ("Saved lines"), `InspectorTab.tsx` ×4 ("Removed", "Lost
  their place", "Open", "Paid off"), `CutsTab.tsx:137` ("Removed takes"),
  `SkimView.tsx:101` — every real usage is a **short 1–3 word category
  label naming a group of items inside a panel**, matching type.css's own
  definition exactly ("a sub-heading INSIDE a card"). Help's `.hw-summary` is
  the ONLY place `w-sub` wraps a full descriptive SENTENCE (the page's one-line
  description) rather than a short label — a real semantic mismatch, confirmed
  by comparison against precedent rather than assumed.

### What dies

| Current | Why it dies |
|---|---|
| `w-sub` on `.hw-summary` (HelpWindow.tsx:201) | Confirmed mismatch above — `w-sub` is the studio's "short category label inside a panel" role everywhere else it is used; a page's descriptive sentence is not that. It is also the direct cause of the visual oddity a reader hits first: a small BOLD faint line (`w-sub`, 12px/600) sitting immediately above a larger REGULAR primary-ink paragraph (`w-prose`, 14px/400) inverts the expected weight-then-size progression — bold-and-small reading as "louder" than the plain-and-bigger text right under it. |
| `--w-chart-2` as `.hw-source`'s left-border colour (studioWindow.css:432-436) | The INSET-RULE form is right and well precedented (see kept list below) — the colour SOURCE is wrong. `--w-chart-2` exists to distinguish one data series from another in a chart; repurposing a series colour as a static text accent means Help's quote bar is wearing a colour that means "series 2" everywhere else in the studio (the marks legend, any future chart), for no reason a reader can access. No real precedent anywhere checked marks a blockquote rule in a chart-differentiation colour — every one uses a neutral line. |
| Bare `⌘K` / `⌘S` / `⌘,` characters inside `w-prose`/`w-note`/facts-term text, with no visual treatment at all | Confirmed gap in §1's inventory and §2's corpus check: nothing sets a shortcut apart from the sentence around it, so a reader has to parse "hmm, that symbol is a key combo" from the glyph alone. Both the universal `<kbd>`-chip convention (§3) and the studio's OWN `.pw-keys-key` next door already solve this and are not reused here. |

**Net role count: 7 → 6** (`w-page-title`, `w-card-title`, `w-sub`, `w-prose`,
`w-label`, `w-note`, `w-empty` loses `w-sub`'s Help usage) — smaller than it
sounds, because the real fix is not deleting roles wholesale, it is stopping
the two places Help borrowed a role for a job that role does not name (`w-sub`
for a sentence, a chart token for a text accent), and closing the one real gap
(shortcuts with no visual identity). This matches what Apple and JetBrains
both actually do (§3): a SMALL, closed, correctly-applied role set, not a
maximally-shrunk one — 6 or 7 roles is not the defect; misapplied roles were.

### What is kept, each with its precedent

| Role | Where in Help | Precedent |
|---|---|---|
| `w-page-title` (22px/600/`--w-ink-primary`) | Article title, one per page (`.hw-title`) | Apple HIG's top-tier heading and JetBrains' H1: exactly one large, weight-set-apart heading names the whole document — matches type.css's own stated law ("exactly one size for it") |
| `w-card-title` (12px/600/uppercase/tracked/`--w-ink-faint`) | Rail group headers ("Basics", "Writing", …) | The studio's OWN Navigator tree-section headers (`projectTree.css:76-83`) already use this exact role for grouped/collapsible list sections — a real, already-shipped internal precedent, not a new borrowing; generally matches JetBrains' documented "group headers in popups" role existing as its own named thing |
| `w-prose` (14px/400/`--w-ink-primary`) | Body paragraphs, list items | Apple's Body (17pt/regular, the reading role) and JetBrains' Default/Paragraph role: one plain reading ink, one weight, no per-paragraph variation |
| `w-label` (12px/400/`--w-ink-faint`) | Facts-block term (`<dt>`, e.g. a vocabulary word) | Matches type.css's own documented purpose exactly ("the LABEL half of a labelled fact") — kept for genuine terms; NOT used when the term is itself a keyboard shortcut (see new pattern below) |
| `w-note` (12px/400/`--w-ink-faint`) | Facts-block note (`<dd>`), `source` quote text, tutorial CTA line, **and now the page summary** (moved from `w-sub`) | Its own definition is "a note, a help line, a caution — the studio explaining itself" — a page's one-line description IS the studio explaining itself, the same job this role already does three other times on the same page. Zero new role introduced; an existing, already-correct role absorbs the one place that was misassigned. |
| `w-empty` (14px/400/`--w-ink-faint`) | "Nothing here matches that" search-empty message | Unchanged — already matches its own documented purpose exactly (content-shaped text in the quiet ink, standing in for absent content), and lines up with the NN/g empty-state rule `helpContent.ts`'s own header already cites |

**Inks: 2, unchanged and correct as-is** — `--w-ink-primary` (title, body text,
current-page nav state) and `--w-ink-faint` (everything the studio is saying
about itself: group headers, labels, notes, empty state). This already matches
Apple's and JetBrains' shared finding (§3): hierarchy from size/weight, a
minimal ink set, not a rainbow. The fix is not adding or subtracting colours —
it is removing the one outlier (`--w-chart-2` on the quote bar) so the two-ink
rule has no exception.

### What is new — a keyboard-shortcut chip (a PATTERN, not a type role)

A shortcut like `⌘K` is not prose; a type-role class (size/weight/ink) is the
wrong tool for it, which is why nothing in `type.css` fits it. It needs its own
small inline pattern, the same category as the studio's existing
`.hw-fact-swatch` colour dot (also not a type role — a small inline object
glued to text).

- **Form**: monospace glyphs in a small bordered box — border-radius ~2px,
  1–2px padding, a hairline border. Grounded in the universal `<kbd>`
  convention (§3 — GitHub, MDN, Stack Overflow all render shortcuts this way)
  **and** the studio's own sibling window: `.pw-keys-key`
  (`studioWindow.css:284-289`) already sets shortcut keys in
  `var(--w-font-mono)`. Reuse that same font token rather than inventing a
  second monospace treatment three lines away in the same shared stylesheet.
- **Where it applies**: every `⌘`-prefixed shortcut currently sitting bare in
  Help's prose and facts blocks (`helpContent.ts` — ⌘K, ⌘S, ⌘,, ⌘Z, ⌘B, ⌘⇧X,
  and the `facts` rows whose `term` is itself a shortcut, e.g. the Menus &
  shortcuts page's ⌘K / ⌘, rows). When a `facts` term is a plain vocabulary
  word (not a shortcut), it keeps plain `w-label` — this is additive to the
  facts block, not a replacement of it.
- **This is a `patterns.test.ts`-shaped addition (ADR 0046), not a `type.css`
  one** — flagging the distinction so the eventual implementation lands in the
  right census rather than growing `type.css`'s role table for something that
  isn't text-role hierarchy at all.

### One line, for a build brief

**One page-title, one body ink, group headers borrow the Navigator's own
role, everything the studio says about itself is `w-note` (the page summary
included), the quote bar keeps its inset rule but drops the chart colour for
a hairline, and every shortcut becomes a small monospace chip like
`.pw-keys-key` already ships next door — nothing new invented, only
misapplied roles corrected and one real gap (shortcuts) closed.**

