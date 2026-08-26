# Inline "/" command menus in editors — the open landscape

**Date checked: 2026-08-27. DISCOVERY pass** — grounds
`reference/owner-feedback-2026-08-27.md` item 18: "why don't we have inline commands
like notion." Per the standing discovery rule (CLAUDE.md, 2026-08-23 owner directive),
this reports the WHOLE landscape found — who ships slash menus, what they contain, how
they behave, what happens in RTL Arabic, and the real ProseMirror implementation
landscape — with no pre-picked winner and no conclusion assumed before searching.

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
