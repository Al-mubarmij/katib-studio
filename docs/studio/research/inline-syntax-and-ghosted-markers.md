# Inline syntax and ghosted markers — how real tools turn typed characters into structure

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** the precedents under register row 67's inline-layer design (companion: `../reference/inline-syntax-design-2026-08-28.md`), all first-party, fetched 2026-08-28: **Fountain's own spec** (inline `[[notes]]` written mid-line and never printed — the studio's genre already types annotations as syntax; `@` as a marker the parser removes; `\*` literal escape; the wide forced-element family); **VS Code auto-surround** ("surrounds the selected content" when a delimiter is typed over a selection — the shipped exception to type-replaces-selection, and the fix for "@ loses the highlighted text"); **VS Code snippet tab-stops** (`$1`…`$0`, Tab-through, "exits snippet mode" — the keyboard grammar of inline entry); **Obsidian Live Preview** ("hiding most Markdown syntax… becomes visible for editing" — syntax as quiet, point-of-work chrome); **Notion's slash scoping** ("content blocks you can choose to insert", four groups — never app commands; the correction for "/"'s contents). Honest gap: no first-party wording found that Highland DIMS Fountain syntax while typing — flagged, not assumed. Checked 2026-08-28.

**Why this exists (register row 67, 2026-08-28).** The owner judged the shipped "@"
and "/" menus unusable — "@" destroys the selection it would act on, "/" is a
directory of everything — and directed a designed inline SYNTAX layer, pointing at
how IDEs and syntax-bearing editors treat typed markers. This pass gathers the real
precedents that design stands on. Companion design:
[`../reference/inline-syntax-design-2026-08-28.md`](../reference/inline-syntax-design-2026-08-28.md).
Sibling entry: [`inline-slash-commands.md`](inline-slash-commands.md) (the trigger
landscape, the Docs-ships-@-never-/ finding, the Pachli bidi hazard, the
input-rule/popup family split — none of it re-bought here).

Checked 2026-08-28. Method: first-party pages fetched directly except where marked.

## 1. Fountain — a writing tool's OWN typed syntax, in this studio's genre (fountain.io/syntax, first-party)

Fountain is the plain-text screenwriting language (Highland, Beat, Slugline all
implement it). What matters here is that it is the strongest real proof that
**writers type markers inline and the tool turns them into structure** — in
scriptwriting, the studio's own genre:

- **Inline notes `[[...]]`** — "A Note is created by enclosing some text with double
  brackets." Notes can sit mid-line, are the writer's own annotation, and **never
  appear in formatted output** (the spec compares them to Final Draft's ScriptNotes).
  This is the direct ancestor of "type the annotation into the line and it lifts out
  of the script": an annotation ENTERED as syntax, STORED as a record, absent from
  the deliverable.
- **Forced character `@`** — "You can force a Character element by preceding it with
  the 'at' symbol" — the parser "will remove the `@`". Fountain's own `@` is a typed
  marker that vanishes once understood. (Also noted first-party: forcing exists
  partly "for non-Roman languages" — the syntax was designed with non-Latin scripts
  in mind.)
- **Escaping** — `\*` renders a literal asterisk: the literal-character escape is a
  first-party convention of the genre's own syntax, not an invention.
- **Boneyard `/* ... */`**, **lyrics `~`**, **forced heading `.`**, **forced action
  `!`** — the marker family is WIDE and coherent; each marker is removed from output
  once parsed.
- Emphasis is Markdown-like (`*italic*`, `**bold**`, `_underline_` — underscore
  deliberately re-assigned to underline for screenwriting).

**Editor rendering note (secondary confidence):** Highland's own materials describe
typing "in a clean, mostly-unformatted window" with the formatted script produced on
export/preview; an editor option displays elements with script indentation while
writing. No first-party wording was found saying Highland DIMS syntax characters —
the dimming convention is Obsidian's (below), not confirmed for Highland; flagged
rather than assumed.

## 2. VS Code auto-surround — typing a delimiter over a SELECTION wraps it, never replaces it (first-party)

From VS Code's language-configuration guide and the `editor.autoSurround` setting:
**"When the user selects a range in VS Code and enters an opening bracket, VS Code
surrounds the selected content with a pair of brackets."** The setting's own values
(`languageDefined` / `quotes` / `brackets` / `never`) show it shipping on by default
under language control.

This is the load-bearing precedent for the "@ loses the highlighted text" defect:
**in the IDE convention the owner pointed at, a typed marker character over a
selection PRESERVES the selection and acts around it.** The ordinary
type-replaces-selection rule has a first-party, universally shipped exception for
exactly the class of characters that carry meaning.

## 3. VS Code snippets — Tab-stops: type inside a scaffold, Tab moves on, the flow continues (first-party)

From the user-defined-snippets docs: "Use `$1`, `$2` to specify cursor locations. The
number is the order in which tabstops will be visited, whereas `$0` denotes the final
cursor position" — you "quickly jump to the next placeholder with Tab, at which point
you may edit the placeholder or jump to the next one," and the final stop "exits
snippet mode with the cursor at the specified position." Multiple occurrences of one
tabstop are linked and update in sync; placeholders carry editable default text
(`${1:default}`).

This is the machinery of the owner's "then with a tab... then it stops when you hit
enter or tab then it continues" flow, already universal in IDEs: **a typed trigger
expands into a small scaffold, the writer fills slots, Tab advances, the last
boundary exits back into ordinary typing.** Nothing about the flow is invented.

## 4. Obsidian Live Preview — syntax hidden everywhere except where you are (first-party)

From Obsidian's own help: Live Preview shows "formatted text inline while hiding most
Markdown syntax," and "when your cursor enters formatted content, the underlying
syntax becomes visible for editing." The convention the owner's "character with less
opacity" instinct belongs to: **syntax characters are quiet chrome — present at the
point of work, absent (or subdued) elsewhere.** (Typora's whole product is the same
idea; not separately fetched this pass.)

## 5. Notion's "/" — scoped to what can be INSERTED, never the whole app (first-party)

From Notion's own help: "Pressing `/` in Notion brings up a full menu of content
blocks you can choose to insert" — organized into categories (Basic / Inline / Media /
Advanced). **The menu holds only things that act at the caret.** No app command —
settings, export, navigation — lives in it. The precedent that a caret menu's
contents are defined by "usable from this point", with the full command surface left
to the palette and menus (Notion ships ⌘P search separately).

## Found along the way, kept

- Fountain notes "can contain carriage returns", with a two-space rule to hold an
  empty line inside one — multi-line inline annotations are real in the genre.
- VS Code's linked tab stops (edit one `$1`, every `$1` updates) — relevant someday
  if a typed form ever writes one value into two places.
- Fountain's spec statement that emphasis "is not carried across line breaks" — a
  syntax layer that deliberately refuses to span paragraphs, the same boundary the
  studio's own single-section anchors already draw.

## Sources

- https://fountain.io/syntax/ — fetched 2026-08-28 (first-party spec).
- https://code.visualstudio.com/api/language-extensions/language-configuration-guide
  and the `editor.autoSurround` setting — via search + docs, 2026-08-28 (first-party).
- https://code.visualstudio.com/docs/editing/userdefinedsnippets — fetched 2026-08-28
  (first-party).
- https://obsidian.md/help/edit-and-read — fetched 2026-08-28 (first-party).
- https://www.notion.com/help/keyboard-shortcuts — fetched 2026-08-28 (first-party).
- Highland materials (quoteunquoteapps knowledge base, reviews) — secondary, 2026-08-28.
