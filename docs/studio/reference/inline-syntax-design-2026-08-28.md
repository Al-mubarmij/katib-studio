# The inline layer — typing marks that become structure

**For the owner, screens first (register row 67, 2026-08-28).** You said "@" and "/"
as shipped are not usable, and you were right about why: "@" destroys the very
selection it should act on, and "/" is a directory of everything instead of a tool.
You pointed at IDEs and syntax as the direction. This is the design: every piece is
taken from a real convention (the precedent table is in part 3 and the corpus entry
beside it), assembled for THIS studio. Nothing here changes what a project stores —
the syntax is a way of TYPING the records the studio already has, not a new file
format.

---

## Part 1 — What you would see and do

### 1. Select words, then type "@" — nothing is lost anymore

Today: select a sentence, type "@", your sentence is gone. That breaks the ordinary
typing rule — but IDEs have shipped the exception for decades: **in VS Code, typing a
bracket or quote over a selection WRAPS the selection instead of replacing it.** The
"@" becomes our wrapping character:

- You select "the reactor was running blind".
- You type `@`. The words STAY, painted as a held range. A small dim `@` appears at
  the end of the selection, and the menu opens beside it — filtered to the acts that
  take a selection: **Comment · On-screen text · Quote card · Link source · Keep
  as-is · Pronunciation**.
- Keep typing to filter ("com…"), Enter runs it — the act lands on the held words,
  exactly as if you had used the toolbar. Escape: the dim `@` vanishes, your words
  and selection are untouched.

This alone makes "@" real: the keyboard route finally does what the toolbar does.

### 2. The annotation is typed IN the line, and lifts out of the script

Your scenario, grounded: screenwriters already type annotations inline — Fountain's
`[[note]]` is a note written in the middle of the script line that never reaches the
printed page. And IDE snippets already ship the exact keyboard flow: a trigger
expands a small scaffold, you fill the slot, **Tab moves on, Enter/the last Tab exits
and typing continues**.

So, for the acts that carry TEXT of their own (a comment's words, on-screen text's
words, a pronunciation guide, a held beat's intention):

- Select the words (or sit at a spot for a point act like a held beat), type `@`,
  filter to "Comment", press **Tab** (instead of Enter).
- A dim `(` opens right there in the line. You type the comment's text directly —
  no panel, no popup, your hands never leave the line.
- **Enter (or Tab) closes it.** The typed text lifts OUT of the script into the
  record — the comment exists, anchored to the held words, the syntax characters are
  gone, and the caret is back where you were, mid-flow. The script never contained
  them (Fountain's own rule: notes never reach the output).
- Enter-with-nothing-typed, or Escape, abandons it — nothing lands anywhere.

Same flow, no selection, for point acts: `@held` · Tab · "3s — let the line sit" ·
Enter → a Held Beat with that intention, at that spot.

### 3. A literal "@": just type it again

The first `@` is a dim ghost (it is a request, not yet a character). **Type `@` a
second time and it collapses into one plain black `@`** — your double-tap idea, kin
to Fountain's own `\*` escape and every template language's `{{`. Escape still works
too. Same for `/`: `//` types a plain slash. Mid-word triggers still never fire —
emails and fractions type normally, as now.

### 4. "/" stops being a directory — it is "do something here"

Notion's own slash menu holds ONLY things you can insert at the caret — never
settings, export, or navigation. Ours follows: **"/" offers exactly the acts that
work from this point**, in a few labeled groups instead of one endless list:

- **Format** — bold, italic, highlight… (the marks; they arm on the selection or the
  word at the caret)
- **Attach** — the same annotate family "@" carries (so either trigger gets you there)
- **Insert** — breath mark, held beat…
- **This section** — role, mark as a Short, add a take…

Everything else — File, View, Preferences, Hand off — stays where it lives: the
menus and ⌘K. The palette searches the whole studio; "/" acts at the caret. (This
replaces the whole-registry list I shipped before your reply; that version's
plumbing stays, its contents were wrong.)

### 5. The syntax stays quiet, like Obsidian, not loud like a terminal

Obsidian's Live Preview: markdown syntax is hidden except "when your cursor enters
formatted content." Our rule: **syntax characters exist only where you are working,
at reduced opacity, and never survive into the text** — a ghost `@`, a dim `(…)`
while you type inside it, nothing at all once the record lands. The document a reader
or an export sees never contains one syntax character.

### 6. Where this can go (the "ktb syntax" horizon — later, each its own decision)

- `**bold**` and `--`→— as you type (the silent input rules, §B14 item 2 — already
  found feasible on ProseMirror's own first-party module).
- Every act that has a menu row, an icon and a shortcut gains a fourth, typed form —
  one habit that works everywhere the caret is.
- Deliberately NOT proposed: a new file format, or syntax that changes what `.ktb`
  stores. The syntax is input. The records are the records.

---

## Part 2 — The two defects this closes, plainly

1. **"@ loses the highlighted text"** → the wrap rule (part 1.1). The selection is
   held, painted, and acted on. IDE auto-surround is the shipped precedent that
   typing-a-meaningful-character-over-a-selection preserves it.
2. **"/ can't just show all the commands"** → the scoped, grouped contents (part
   1.4). Notion's own scoping rule, applied to our registry: at-the-caret acts only.

---

## Part 3 — Where each piece comes from

| Piece | Real source (first-party, checked 2026-08-28) |
|---|---|
| Wrap-don't-replace over a selection | VS Code `editor.autoSurround` — "surrounds the selected content" |
| Annotation typed inline, absent from output | Fountain `[[notes]]` — "created by enclosing some text with double brackets", never printed |
| A typed marker the tool consumes | Fountain's own `@` (forced character) — "the parser will remove the @" |
| Tab-through entry, exit back to typing | VS Code snippet tab stops — `$1`…`$0`, "exits snippet mode" |
| Ghosted syntax, visible only at the point of work | Obsidian Live Preview — "hiding most Markdown syntax… becomes visible for editing" |
| Literal-character escape | Fountain `\*`; the double-tap form is ours, kin to `{{` in template languages |
| "/" scoped to at-the-caret acts, grouped | Notion — "content blocks you can choose to insert", Basic/Inline/Media/Advanced |
| Popup keyboard/ARIA contract | Already shipped (ADR 0145): the caret menu, the bidi isolate, Escape-keeps-the-text |

Full sourcing: `research/inline-syntax-and-ghosted-markers.md` +
`research/inline-slash-commands.md`.

---

## Part 4 — Feasibility (checked against our own machinery, not hoped)

- **The wrap rule** is one branch in the shipped trigger plugin: today
  `handleTextInput` refuses when a selection exists (`from !== to`); the new branch
  holds the range in the plugin state and decorates it instead of refusing. The menu
  already knows how to filter and run registry rows on the current selection — the
  toolbar does exactly this through the same registry.
- **The ghost and the held-range paint** are ProseMirror decorations — the mechanism
  the `@` already uses for its `<bdi>` isolate.
- **The entry mode** is a second phase in the same plugin state (trigger → chosen act
  → entry span), with the typed span decorated dim and consumed on commit — the same
  transaction shape `commitTransaction` already performs (delete the span, run the
  act with its text). No schema change, no stored-format change.
- **The scoped "/"** is a data change in `contextMenus.ts` — a curated spec like the
  `@` menu already has, instead of the whole-registry loop.
- **The double-tap escape** is three lines where the trigger opens: if the character
  before the caret is the same ghost trigger, close the menu and keep both as one
  literal character.
- **Bidi**: the ghost and entry spans ride inside the same `<bdi>` isolate the `@`
  already proved in three engines; the entry span's own direction is `auto`, so an
  Arabic comment typed into an Arabic line reads right-to-left.

## Part 5 — Build order (each its own gated unit, after your read)

1. **"/" re-scoped + grouped** (data), **the wrap rule for "@"** (the selection
   finally usable), **double-tap literal** — one unit, the two defects closed.
2. **The inline entry flow** for Comment first (the clearest win), then on-screen
   text, pronunciation, held beat.
3. **The silent input rules** (`**bold**`, `--`) — §B14 item 2's own unit.

## Part 6 — Your calls (small, and the build waits on your read, not on these)

- The ghost's look: reduced opacity of the ink colour (my pick), or the accent?
- Should "@" with NO selection still offer the sources list (today's behaviour), or
  become entry-only? My pick: keep the sources — "@name" reaching a source is real
  Docs behaviour and costs nothing.
- The word for this in Help when it ships ("typed commands"? "inline marks"?) — a
  naming pass with the vocabulary table.
