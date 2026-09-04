# Inline trigger-character commands in editors — the open landscape

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass on why the studio has no Notion-style slash menu. **MIXED, a docs-tool convention, not a universal writing-tool one**: Notion/Coda/Craft/Confluence ship it; Scrivener/Ulysses/iA Writer/Final Draft show no evidence of it — consistent with this corpus's own prior finding that prose tools decline patterns IDEs/docs-tools take for granted. Reports the trigger/filter/dismiss conventions (Escape leaves the literal `/` as typed text), the ProseMirror-specific library landscape (Tiptap's own bundled slash-command example is explicitly "an experiment and not yet supported or maintained" by Tiptap's own docs; `@tiptap/suggestion` itself IS actively maintained; `prosemirror-slash-menu` is a smaller independent option), and the studio's own closest relative (`CommandPalette.tsx`, the same `commands.ts` registry, a global ⌘K overlay rather than a caret-anchored popup). **Honest gap, searched for directly and not found anywhere**: no source of any kind documents slash-menu behaviour in RTL/Arabic text — flagged as untested industry-wide, not just here, and as something a build brief must verify directly rather than assume. Checked 2026-08-27. **Second pass, same date, "the wider family":** on the owner's correction that "/" and "@" were examples, not a list — the family splits into TWO mechanisms, a popup-menu trigger (`/`, `@`, `[[`, `:`) and a silent input-rule/autoformat transform (`# ` → heading, `--` → em dash — ProseMirror's own separate `prosemirror-inputrules` package). **The single most load-bearing finding: Google Docs, a traditional prose tool in this studio's own genre, ships `@` (smart chips: people/date/files/meetings) but never shipped `/`** — real, first-party evidence the family's members are independent choices, not a package deal. `@` carries a REAL, dated RTL hazard `/` does not (Pachli/Mastodon GitHub issue #870, "@usernames should not determine bidi direction" — a mention flipping a whole RTL paragraph's rendering direction), a materially different risk profile from `/`'s honest "nobody has documented this" gap. `[[` (Obsidian/Roam/Notion, PKM genre) is the family member with the LEAST mapping onto the studio's own one-document-per-job model (ADR 0029); `:` emoji shortcodes (Slack/Discord/GitHub) map onto nothing the studio has. No member is recommended — reported as landscape only.

**Date checked: 2026-08-27. DISCOVERY pass** — grounds
`reference/owner-feedback-2026-08-27.md` item 18: "why don't we have inline commands
like notion." Per the standing discovery rule (CLAUDE.md, 2026-08-23 owner directive),
this reports the WHOLE landscape found — who ships slash menus, what they contain, how
they behave, what happens in RTL Arabic, and the real ProseMirror implementation
landscape — with no pre-picked winner and no conclusion assumed before searching.

**Scope note, 2026-08-27, second pass:** the entry's own filename stays
`inline-slash-commands.md` (an id, not renamed per ADR 0039's ids-never-move rule for
corpus files), but its SCOPE has widened from "/" alone to the whole family of
type-a-character-get-a-behaviour affordances — "/" was one member, not the category. See
"§7 The wider family" below, added after the owner's correction that the first pass
"took it literal."

---

## 1. Who ships an inline "/" command menu, and who does not

**MIXED — this is a DOCS-TOOL convention, not a universal writing-tool one, and the split
is informative on its own.**

- **Docs/block tools that ship it**: Notion (the originator of the mainstream pattern —
  typing `/` anywhere opens a searchable menu of every block type, embed and action;
  filters live as you type, e.g. `/todo`), Coda, Craft, Confluence's newer editor,
  Slite, and most Notion-likes/Notion-alternatives built after ~2019 (search-aggregated,
  2026-08-27). The pattern is explicitly named as "industry standard" by multiple
  implementer write-ups (Medium/Froala/Discourse-meta sources, checked 2026-08-27) —
  but "industry standard" there means standard **within the block-based-docs-tool
  genre**, not standard across writing tools broadly.
- **Serious prose/writing/screenwriting tools checked for a slash menu — NONE found
  one.** Scrivener, Ulysses, iA Writer, Final Draft: no evidence of an inline `/` command
  menu in any vendor documentation or help page found this pass (search-aggregated,
  2026-08-27 — an honest absence, not a confirmed negative from primary vendor pages
  the way Notion's own is; Scrivener/Ulysses/iA Writer/Final Draft help pages were not
  individually fetched this pass, but no third-party or vendor source surfaced the
  feature for any of them, and each already has its own well-documented insertion route
  — Scrivener's Format/Insert menus, Ulysses' Markup Bar, iA Writer's own menu system,
  Final Draft's Insert menu — none `/`-triggered). **Honest verdict: slash menus are a
  block-editor/docs-tool convention, MIXED-to-absent in the prose-writing-tool genre this
  studio's own medium sits in** — consistent with this corpus's own prior finding
  (`bottom-panels-across-studios.md` Family 3) that prose tools consistently decline
  patterns IDEs/docs-tools take for granted.
- **Google Docs**: no native `/` slash menu (as of this pass) — insertion is Insert-menu
  or toolbar-driven, the traditional office-suite route.
- **Word**: no native `/` slash menu; same traditional route.

## 2. What the menu contains, where it exists

- **Notion's own scope** (its own help docs, search-aggregated 2026-08-27): every BLOCK
  TYPE (heading, bulleted/numbered/to-do list, toggle, quote, callout, divider, code,
  table…), every EMBED (image, video, file, bookmark, embed-a-URL), and structural/
  meta actions (page link, template button, synced block). It is explicitly framed as
  the SAME menu the `+`-button and the block-type picker also reach — one registry,
  three doors.
- **The progressive-disclosure ladder one source frames it as** (a Medium write-up on
  building the pattern, checked 2026-08-27, treated as a design-pattern description, not
  a vendor spec): plain typing = a text block (level 1); `/` = block-type/insert menu
  (level 2); `@` = mentions/references (level 3); `[[` = database/page links (level 4).
  **This is a useful FRAME for what belongs at which trigger, not evidence any one tool
  ships all four** — reported as a pattern description, not a confirmed universal.

## 3. Interaction conventions

- **Trigger**: typing the literal `/` character, generally only when it starts a new
  word (not mid-word) and often only at the start of an empty line/block — implementer
  guides describe watching for the trigger character via an "Autocompleter"-style
  plugin API (search-aggregated, 2026-08-27; not independently verified against Notion's
  own source, which is closed).
- **Filtering**: keystrokes after `/` filter the list live, matching against each
  command's trigger text and/or label (confirmed pattern-level from multiple
  implementer write-ups, 2026-08-27).
- **Dismiss**: **Escape** closes the menu without inserting anything, leaving the typed
  `/` and any filter text in place as plain text (confirmed, Notion's own help
  documentation, "using slash commands," checked 2026-08-27 — this is also the exact
  route to a LITERAL `/` the owner's brief asks about: type `/`, filter text if any,
  press Escape, and the characters remain as typed text rather than being consumed).
  Notion additionally handles the no-match case (typing a `/word` that matches nothing)
  by simply leaving no menu open / no match highlighted, at which point continuing to
  type or clicking away leaves the literal text.
- **Keyboard navigation**: not independently confirmed for Notion specifically this
  pass, but the pattern across implementer guides is the standard combobox/listbox
  shape — arrow keys move a highlighted row, Enter/Tab commits it, matching the general
  ARIA combobox pattern already in this corpus
  (`keyboard-and-popover-contracts.md`'s own APG citations for menu/popover dismissal —
  reused, not re-derived, here).
- **Accessibility**: **no source found this pass documenting slash-menu-specific ARIA
  guidance** — neither the ARIA Authoring Practices Guide nor any vendor accessibility
  page surfaced a slash-command pattern by name. The nearest applicable APG pattern is
  the standard Combobox-with-listbox (already the studio's own command-palette
  precedent, below) — an honest gap: a slash menu's accessibility contract would need
  to be built FROM the generic combobox pattern, not from a slash-specific one, because
  none exists.

## 4. What happens in RTL / Arabic text — an honest gap

**NOT FOUND — no source, of any kind, addresses whether "/" triggers a slash menu inside
RTL/Arabic-authored text, or how the menu itself should be positioned/mirrored when it
does.** This pass searched directly for it and found nothing: no vendor page (Notion's
own Arabic-locale docs were not surfaced), no accessibility guide, no implementer
write-up mentions bidi/RTL behaviour for this feature at all. Two adjacent, real facts
from this studio's own already-verified corpus bear on it without answering it:

- `/` (U+002F SOLIDUS) is **not** a Bidi_Mirrored character (unlike `<`/`>`, confirmed in
  `rtl-path-separator-conventions.md`'s own citation of `BidiMirroring.txt`) — so the
  glyph itself would render identically regardless of surrounding direction; it is a
  neutral-class bidi character, not one that flips.
- The trigger-character MATCHING problem is separate from the glyph-rendering one: a `/`
  typed via an Arabic keyboard layout is the same Unicode codepoint as one typed via a
  Latin layout (the Arabic keyboard layout does not remap ASCII punctuation), so nothing
  about Arabic INPUT should make the trigger character itself fail to match — but this
  is reasoned from Unicode/keyboard-layout first principles, not confirmed against any
  editor's actual behaviour, because no editor's RTL-slash-menu behaviour was found
  documented anywhere.

**Honest verdict: genuinely untested territory across the whole industry, not just this
studio.** Any slash-menu build here would need to VERIFY, not assume, that `/` at the
start of an Arabic-authored line behaves as expected — this is flagged as a real open
risk for a build brief to test directly (a `dir="rtl"` ProseMirror doc, type `/`, confirm
the trigger fires and the popup positions sensibly relative to the caret's true visual
position, not its logical one) rather than something research alone can settle.

## 5. The ProseMirror implementation landscape — real, named libraries, with maintenance status

Because the studio's canvas IS ProseMirror (`apps/studio/src/pages/editor/canvas/
ProseCanvas.tsx`), the relevant landscape is ProseMirror-specific implementations, not
the wider "any editor" one:

| Library | What it is | Maintenance status (checked 2026-08-27) |
|---|---|---|
| **Tiptap's own "Slash Commands" example** | An official example in Tiptap's docs, built on Tiptap's `@tiptap/suggestion` utility | Tiptap's own documentation states this example is **"an experiment and not yet supported or maintained"** — a real, honest, vendor-stated caveat, not a third party's guess |
| **`@tiptap/suggestion`** | The underlying utility the slash-command example (and Tiptap's `@` mentions feature) is built on — a ProseMirror `PluginKey` plus trigger-detection logic | This IS actively maintained as core Tiptap infrastructure (distinct from the experimental example above) |
| **`@harshtalks/slash-tiptap`** | A third-party, community Tiptap extension for React, built on top of `@tiptap/suggestion` plus headless UI components, explicitly "Notion-like" | Third-party community package; not vendor-maintained |
| **`prosemirror-slash-menu`** (`emergence-engineering/prosemirror-slash-menu`) | A standalone ProseMirror plugin (usable directly, or wrapped as a Tiptap extension per the Tiptap docs' own suggestion) | A smaller, independent open-source package — maintenance depth not established beyond its existence this pass |

**Reading across the table**: the CORE mechanism (detect a trigger character at the
caret, open a positioned popup, filter a list, commit a selection into the document) is
a real, solved ProseMirror problem with more than one working implementation — but the
CANONICAL, most-adopted one (Tiptap's own bundled example) is explicitly experimental by
its own vendor's admission. This is a genuinely different risk profile from, say, this
studio's own `@tiptap/suggestion`-adjacent choice of ProseMirror directly (the studio
does not use Tiptap at all — it drives ProseMirror's own APIs, confirmed by the absence
of any `@tiptap/*` dependency in `apps/studio/package.json`, checked 2026-08-27) — so
none of the three named libraries is a drop-in dependency; each would need to be read as
a REFERENCE IMPLEMENTATION (the plugin shape: an `InputRule`-adjacent trigger, a
positioned DOM popup keyed to the ProseMirror selection, a commit that runs a
transaction) rather than installed, matching this studio's own general posture of
building against real code, not new dependencies, for its editor internals.

## 6. The studio's own closest shipped relative

`apps/studio/src/app/CommandPalette.tsx` is explicitly built as "the ⌘K command palette
— the VS Code / Linear pattern... It runs on the SAME registry as the menu bar
(`commands.ts`): nothing here decides what a command is called, when it applies, or what
it does — it only searches and lists what the registry already resolved against the live
context, then runs whichever row is chosen." (file's own header comment, re-confirmed
2026-08-27). This is architecturally the RIGHT reuse target for a slash menu's DATA
layer (the same `resolveCommands`/`Command` registry, ADR 0013's single wiring seam) —
but it is a GLOBAL, centred, ⌘K-triggered overlay, not an in-place, caret-anchored popup;
a slash menu would need a new, caret-positioned rendering surface (the ProseMirror-plugin
shape from §5) reading the SAME command data, not a repositioned copy of
`CommandPalette.tsx` itself. Whether a slash menu should offer the FULL command registry
or a curated INSERT-shaped subset (matching Notion's own "block types and inserts,"
not "every menu command") is a scope decision for a build brief, not settled by this
discovery pass.

## Found along the way

- **Word's own mobile ribbon and Apple Notes' "Aa" formatting button are keyboard-
  accessory-bar patterns, not slash menus** — a different mechanism for reaching
  low-frequency actions on a phone, already documented in this corpus
  (`mobile-text-editing-and-rtl.md`) as the converged MOBILE answer to the same
  "reach an occasional action without leaving the keyboard" problem T6's brief
  raises for desktop. Worth cross-referencing if a mobile build of any insert-menu
  ever comes up: the phone answer (an accessory bar) and the desktop slash-menu answer
  solve the same underlying need with different mechanisms, and neither substitutes
  for the other.
- **The "/" trigger collides conceptually with nothing in this studio's own reserved-
  word table** (`vocabulary.test.ts`) — it is a KEYBOARD trigger, not a writer-facing
  noun, so ADR 0039's one-word-one-thing rule does not apply to the character itself;
  only a command's own LABEL inside such a menu would need the usual vocabulary check.

Checked 2026-08-27.

---

## 7. The wider family (2026-08-27, second pass)

**Why this section exists:** the owner's own correction — "inline commands, not only
slash but also there are other things maybe @ i don't know what else, you took it
literal" — named "/" and "@" only as EXAMPLES of a class, explicitly not as the full
list ("i don't know what else"). Per the standing discovery rule (CLAUDE.md,
2026-08-23), the two named triggers are context for INTENT, not a candidate list to
confirm — this section goes looking for the rest of the class, across genres, with no
member picked as a build recommendation.

### 7a. The two genuinely different MECHANISMS hiding under one word, "inline command"

Reading across every real editor found this pass, "type a character, get a behaviour"
splits into two structurally different mechanisms that are easy to conflate:

1. **Trigger-a-menu affordances.** Typing a character opens a POPUP — a list the writer
   navigates and commits (or dismisses with Escape, leaving the literal character
   typed). `/`, `@`, `[[`, and `:` (below) are all this shape. The menu is a live UI
   surface with its own focus, its own keyboard handling, and its own accessibility
   contract (or lack of one — §4 below already found no ARIA guidance names this pattern
   specifically).
2. **Trigger-a-transform affordances (input rules / autoformatting).** Typing a pattern
   silently REWRITES what was just typed, with no popup, nothing to navigate, and
   nothing to dismiss — the transform already happened. Typing `# ` at the start of a
   line becomes a heading; `* ` or `- ` becomes a bullet; `> ` becomes a blockquote;
   `--` becomes an em dash; a pasted bare URL becomes a link. **CONFIRMED as ProseMirror's
   own, named, first-party mechanism** — `prosemirror-inputrules`, "input rules... watch
   what you type and transform it on the fly," is a real, separate package from anything
   slash-menu-shaped, and ProseMirror's own basic/markdown examples ship exactly these
   markdown-shortcut transforms (source: prosemirror.net's own basic/markdown examples,
   the `prosemirror-inputrules` GitHub README, checked 2026-08-27). This is the SAME
   mechanism family a plain word processor's "AutoCorrect" (smart quotes, `(c)` → ©,
   `-- ` → em dash) already uses — it existed before block editors did, and it never
   opens a popup.

**This distinction matters for scope:** the owner's "/" and "@" are both TYPE 1
(popup-menu) triggers. TYPE 2 (silent transform) is a genuinely different, older,
already-converged convention that ProseMirror itself ships infrastructure for — worth
naming because it is real prior art the studio's own canvas (`ProseCanvas.tsx`, plain
ProseMirror, no Tiptap) could reuse directly for markdown-style shortcuts, entirely
separate from any menu-building work a `/` or `@` feature would need.

### 7b. The TYPE-1 (popup-menu) family, member by member

Each checked against real, named tools; genre spread noted; RTL evidence searched for
directly, not assumed, for each.

- **`/` — insert/block-type menu.** Already covered in full above (§1–§6). Docs-tool/
  block-editor genre (Notion, Coda, Craft, Confluence); absent from surveyed prose tools.
- **`@` — mention/reference menu.** CONFIRMED shipped, three genres, each choosing a
  different reference target:
  - **Notion** (search-aggregated, its own Help docs, checked 2026-08-27): `@` opens one
    menu covering people (notifies them), pages/database entries (creates a link), and
    DATES — including `@remind` for an inline reminder that fires a real notification.
    One trigger, several unrelated target KINDS in one list — the same "one registry,
    several doors" shape `/` uses in Notion.
  - **Google Docs** (YouTube Help/Google's own Help page, `support.google.com/docs/
    answer/11276813` and `/10710316`, checked 2026-08-27): `@` opens "smart chips" —
    People, Date, Dropdown, Stopwatch, Timer, Task, Variable, Voting, Placeholder, plus
    "Building Blocks" (Meeting notes, Email draft, etc.) and recent Files/Calendar
    events. **This is the single most load-bearing finding for this studio's own
    question**: Google Docs is a TRADITIONAL, non-block-editor word processor — exactly
    this studio's own genre, not Notion's — and it shipped `@` (a Type-1 popup trigger)
    WITHOUT ever shipping `/`. A mainstream prose tool choosing ONE trigger from the
    family and declining the other is real, first-party evidence that the family's
    members are independent design choices, not a package deal.
  - **Slack, Discord, GitHub** (search-aggregated, checked 2026-08-27): `@` for
    people/role mentions is close to universal across chat and dev-collaboration tools;
    GitHub additionally autocompletes `@` for usernames and `#` for issue/PR numbers in
    the same comment box.
  - **RTL evidence — CONFIRMED, and a genuinely different result from `/`'s.** Unlike
    `/` (§4, no source found anywhere), a real, dated, primary bug report exists for `@`
    specifically: Pachli (a Mastodon Android client), GitHub issue #870, "@usernames
    should not determine bidi direction" (checked 2026-08-27) — a confirmed, real defect
    class where an `@mention` at the start of a reply flips the WHOLE paragraph's
    rendering direction, with the documented fix being to wrap the mention in a `bdi`
    (bidirectional-isolation) element or equivalent CSS. **This is a real, live hazard
    class for an `@`-mention feature specifically** (the mentioned name is often
    Latin-script even in an Arabic-authored document), distinct from `/`'s honest
    "nobody has documented this" gap — `@` has a documented failure mode to test
    against, not just an absence of documentation.
- **`[[` — wiki-link / page-reference menu.** CONFIRMED shipped, note-taking/PKM genre:
  Obsidian, Roam Research, Notion (`[[`), TiddlyWiki (search-aggregated, checked
  2026-08-27). A real, documented BEHAVIOURAL split inside the family: Roam creates the
  target page immediately on typing the closing `]]`; Obsidian creates only a LINK
  structure and defers actually creating the page until the writer clicks it — a
  deliberate anti-typo design choice, stated as such by the comparison sources. Genre:
  every tool found is a networked-notes/PKM tool; no prose-writing or docs-tool
  precedent found for `[[` specifically (distinct from `/`, which docs tools do ship).
- **`:` — emoji-shortcode picker.** CONFIRMED shipped, chat/dev-collaboration genre:
  Slack, Discord, GitHub all convert `:name:` to an emoji, with autocomplete opening on
  the colon (search-aggregated, checked 2026-08-27). The three platforms' shortcode SETS
  overlap heavily but are not identical — a real, minor fragmentation the sources note
  directly. No writing-tool precedent found.

### 7c. Genres that ship none of this, and what they do instead

Extending §1's docs-tool-vs-prose-tool split with the SAME negative result the first
pass already found for `/`: this pass did not find `@`, `[[`, or `:` menus in Scrivener,
Ulysses, iA Writer, or Final Draft either (search-aggregated, 2026-08-27 — the same
honest-absence caveat as §1: vendor help pages were not individually re-fetched this
pass for each trigger). **A reasoned, not directly vendor-sourced, account of WHY**: iA
Writer and Ulysses are both explicitly built around a MINIMALIST, distraction-free
philosophy (iA Writer's own marketing and third-party comparisons, e.g. Marius
Masalar's iA-Writer-vs-Ulysses piece, checked 2026-08-27, describe iA Writer as
"ruthlessly simple... removing all unnecessary features," Ulysses as keeping "formatting
... for later so you can completely immerse yourself in the text") — a popup that
interrupts typing to offer a menu of insertable objects is in tension with that stated
design goal, which is a plausible reason none of the four tools ship the Type-1 family,
though no source states the omission as a deliberate rejection IN THOSE WORDS. This is
weaker evidence than a vendor's own stated design decision and is flagged as such — an
inference from stated philosophy, not a confirmed anti-pattern statement.

### 7d. Mapping onto capability the studio already has — a note, not a recommendation

Per the brief: which family member (if any) suits this studio is an owner/orchestrator
decision, not this pass's call. What follows is only where each member WOULD land if
built, reusing the same registry/data-seam logic §6 above already applied to `/`:

- **`/`** → the command registry (`commands.ts`, via `CommandPalette.tsx`'s same data
  source) — already covered in full above.
- **`@`** → the closest existing studio OBJECTS a mention could reference are Materials
  (research items), sources/citations already recorded on a passage, and comments —
  none of these currently have a stable, typeable short name/id a writer could type
  after `@` to find them; a Notion/Docs-style `@` would need a new lightweight
  lookup-by-name index over one or more of these, not a new object type.
  keywords/Findings are the other existing per-document indexed lists it could search.
- **`[[`** → the studio has no page/document-to-document linking model within a project
  today (ADR 0029: one project is one video's one Script; other documents are derived
  copies, not cross-linked notes) — this is the family member with the LEAST existing
  capability to land on, since the PKM genre it comes from assumes exactly the
  many-cross-linked-notes model this studio's one-document-per-job model does not have.
- **`:`** → no existing studio capability is emoji- or shortcode-shaped; this member has
  no visible mapping onto anything the studio already does.
- **Input rules / autoformatting (§7a, type 2)** → maps cleanly onto the studio's
  EXISTING five inline marks (`FR-U023`'s bucket, ADR 0035's bold/italic/etc. over a
  plain string) as a pure convenience layer — e.g. `**bold**` while typing already
  matching the mark the toolbar button also applies — with no new data model, since the
  mark storage already exists; this is the one family member that would add UI
  convenience without adding a single new concept to the document model.

Checked 2026-08-27.
