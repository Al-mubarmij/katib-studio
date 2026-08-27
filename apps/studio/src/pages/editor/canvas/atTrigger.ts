/**
 * THE "@" MENU — reaching the project from inside the writing (ADR 0145).
 *
 * Type `@` at the start of a word in the script and a small menu opens at the caret,
 * filtering as you keep typing: the sources this document already has, and the marking
 * acts that attach something to the script. Choosing a row removes the typed `@` and its
 * filter text and runs the ordinary registry command. Escape closes the menu and leaves
 * the `@` exactly as typed — that is the route to a literal one.
 *
 * TWO TRIGGERS, ONE PLUGIN (ADR 0145 + its register-row-51 addendum). `@` reaches the
 * things AROUND the writing — the document's sources and the marking acts — Google
 * Docs' own convention for a prose page. `/` reaches the COMMANDS: the same registry
 * the menu bar and the palette read, filtered at the caret, greyed-with-reason intact.
 * ADR 0145 first weighed `/` by DOCUMENT shape (a continuous prose doc → Docs → `@`
 * only) and did not take it; the owner corrected the axis — weigh the FEATURE shape,
 * and a command-rich, multi-document, linked studio sits with Notion, which is where
 * `/` comes from. Both triggers share every rule here: word-start only, Escape keeps
 * the literal character, Tab is never swallowed. Which menu a trigger opens is the
 * shell's business (`contextMenus.ts`); this plugin only knows WHICH character opened.
 *
 * WHAT IS PURE HERE, AND WHAT IS NOT. Everything below is document arithmetic — where a
 * trigger may start, whether one is still live, what the filter text is, and the two
 * transactions that end it. None of it knows what the menu CONTAINS (that comes from the
 * one command registry, resolved above) or how it is drawn (`AtMenu.tsx`). The plugin
 * only ever holds a POSITION and a QUERY.
 *
 * THE BIDI HAZARD THIS FILE ANSWERS DIRECTLY. A leading `@name` in an RTL-authored
 * paragraph is a documented, dated failure class — Pachli (a Mastodon client), issue
 * #870, "@usernames should not determine bidi direction": the Latin mention becomes the
 * paragraph's first strong character and flips the WHOLE paragraph's rendering
 * direction. The canvas draws every paragraph `dir="auto"` (schema.ts), so this studio
 * has the same exposure by construction. The answer is the fix that report names: while
 * the menu is open the typed `@` and its filter are wrapped in a real `<bdi>` element,
 * which HTML's own auto-direction algorithm SKIPS when it looks for a paragraph's first
 * strong character. An Arabic paragraph therefore stays right-to-left while the writer
 * types an English source name into it. `e2e/atMenu.spec.ts` proves it in all three
 * engines, against an in-page positive control that shows the flip really happens
 * without the wrap.
 *
 * Reference implementations, read and NOT installed (the studio drives ProseMirror
 * directly, no Tiptap): `@tiptap/suggestion`'s trigger/popup/commit shape and
 * `prosemirror-slash-menu`'s plugin architecture — see
 * `docs/studio/research/inline-slash-commands.md` §5.
 */
import { Plugin, PluginKey, type EditorState, type Transaction } from 'prosemirror-state'
import { Decoration, DecorationSet, type EditorView } from 'prosemirror-view'

/** The reach-the-project trigger: sources and marking acts (ADR 0145). */
export const AT_TRIGGER = '@'

/** The command trigger: the registry at the caret (ADR 0145 addendum, row 51). */
export const SLASH_TRIGGER = '/'

/** The two characters that open a caret menu — each with its own contents. */
export type TriggerChar = typeof AT_TRIGGER | typeof SLASH_TRIGGER

function isTriggerChar(text: string): text is TriggerChar {
  return text === AT_TRIGGER || text === SLASH_TRIGGER
}

/**
 * A runaway open menu is worse than no menu: a writer who typed `@` and kept writing a
 * sentence should be left alone. The filter gives up after this many characters, and
 * the view gives up sooner than that whenever nothing matches.
 */
const MAX_QUERY = 60

/** The class the wrapped trigger text wears, so the stylesheet can quiet it. */
export const AT_TRIGGER_CLASS = 'pc-at-trigger'

/** A live trigger: where it sits, where the caret is, and what was typed between. */
export interface AtTrigger {
  /** Document position of the trigger character itself. */
  from: number
  /** Document position of the caret — the end of the filter text. */
  to: number
  /** What the writer has typed after the trigger, exactly as typed. */
  query: string
  /** WHICH character opened this menu — it decides the contents and the empty-state. */
  char: TriggerChar
}

/**
 * The small box the VIEW updates in place so the plugin can ask it one question:
 * "the menu is open and a navigation key just arrived — did you use it?" It is the same
 * idiom `chrome.ts` already uses in the other direction, and it exists because the menu
 * lives in React (it has the rows) while the keys arrive in ProseMirror (the caret never
 * leaves the writing, which is the whole point of an inline menu).
 */
export interface AtMenuBox {
  onKey: ((key: string) => boolean) | null
}

export const atMenuKey = new PluginKey<AtTrigger | null>('katib-at-menu')

/** Meta this plugin sends itself: open a trigger at a position, or close outright. */
interface AtMenuMeta {
  open?: number
  close?: true
}

/**
 * May a trigger START at `pos`?
 *
 * Two conditions, both borrowed rather than invented. **Body prose only** — the title
 * and a section heading are NAMES, one line each, and every other key in this canvas
 * already refuses to do structural work in them (`keymap.ts`). **At the start of a
 * word** — the closest confirmed trigger rule found for any real implementation
 * (Notion's, per implementer write-ups): the character before must be nothing at all
 * (the paragraph's start) or whitespace, so an email address typed mid-word never opens
 * a menu.
 */
export function atWordStart(state: EditorState, pos: number): boolean {
  if (pos < 0 || pos > state.doc.content.size) return false
  const $pos = state.doc.resolve(pos)
  if ($pos.parent.type.name !== 'paragraph') return false
  if ($pos.parentOffset === 0) return true
  const before = $pos.parent.textBetween($pos.parentOffset - 1, $pos.parentOffset, undefined, '\n')
  return before === '' || /\s/.test(before)
}

/**
 * Is a trigger that starts at `from` still live in `state`, and what has been typed into
 * it? `null` the moment any of it stops being true — the `@` was deleted, the caret left
 * the paragraph or walked back behind the `@`, a line break landed in the filter, or the
 * writer simply kept writing past the bound above.
 *
 * Deliberately re-derived from the document rather than accumulated: a trigger that
 * remembered its own query would survive an undo, a patch from the studio, or a click
 * elsewhere, and would then be describing a document that no longer exists.
 */
export function readTrigger(state: EditorState, from: number): AtTrigger | null {
  const { selection, doc } = state
  if (!selection.empty) return null
  if (from < 0 || from + 1 > doc.content.size) return null
  const $from = doc.resolve(from)
  if ($from.parent.type.name !== 'paragraph') return null
  const char = doc.textBetween(from, from + 1, undefined, '\n')
  if (!isTriggerChar(char)) return null

  const head = selection.head
  if (head < from + 1) return null
  if (head > $from.end()) return null
  const $head = doc.resolve(head)
  if ($head.start() !== $from.start()) return null

  const query = doc.textBetween(from + 1, head, undefined, '\n')
  if (query.includes('\n')) return null
  if (query.length > MAX_QUERY) return null
  return { from, to: head, query, char }
}

/** The live trigger, or `null` when no menu is open. */
export function atMenuTrigger(state: EditorState): AtTrigger | null {
  return atMenuKey.getState(state) ?? null
}

/**
 * COMMIT — take the typed `@` and its filter back out of the writing, and close.
 *
 * The characters were a way of REACHING a command, never words in the script, so the
 * document must read afterwards as if they had never been typed. Google Docs' own `@`
 * behaves the same way: the typed text is replaced by what you chose, never left beside
 * it. What the chosen row then DOES is the registry's business, not this file's.
 */
export function commitTransaction(state: EditorState, trigger: AtTrigger): Transaction {
  const tr = state.tr.delete(trigger.from, trigger.to)
  tr.setMeta(atMenuKey, { close: true } satisfies AtMenuMeta)
  return tr
}

/**
 * CANCEL — close the menu and change nothing.
 *
 * This is Escape's whole behaviour, and it is also the answer to "how do I type a
 * literal `@`": the character stays exactly where it was typed, as ordinary text
 * (Notion's own documented convention, `research/inline-slash-commands.md` §3).
 */
export function cancelTransaction(state: EditorState): Transaction {
  return state.tr.setMeta(atMenuKey, { close: true } satisfies AtMenuMeta)
}

/** Close an open menu from the view side — Escape, a blur, a click elsewhere. */
export function closeAtMenu(view: EditorView): void {
  if (!atMenuTrigger(view.state)) return
  view.dispatch(cancelTransaction(view.state))
}

/** Commit an open menu from the view side; `false` when there was nothing open. */
export function commitAtMenu(view: EditorView): boolean {
  const trigger = atMenuTrigger(view.state)
  if (!trigger) return false
  view.dispatch(commitTransaction(view.state, trigger))
  return true
}

/**
 * The plugin: watch for the trigger, keep the caret's own answer to "is it still live",
 * hand navigation keys to the menu, and isolate the typed text from the paragraph's
 * direction while it is there.
 */
export function atMenuPlugin(box?: AtMenuBox): Plugin<AtTrigger | null> {
  return new Plugin<AtTrigger | null>({
    key: atMenuKey,
    state: {
      init: () => null,
      apply(tr, previous, _old, next) {
        const meta = tr.getMeta(atMenuKey) as AtMenuMeta | undefined
        if (meta?.close) return null
        if (typeof meta?.open === 'number') return readTrigger(next, meta.open)
        if (!previous) return null
        // The `@` keeps its position when text is inserted after it, which is the only
        // insertion a live trigger ever sees — but a patch from the studio, an undo or a
        // paste above can move it, so it is mapped rather than assumed.
        return readTrigger(next, tr.mapping.map(previous.from, -1))
      },
    },
    props: {
      /**
       * The one place a menu is OPENED. Doing the insertion here (rather than letting
       * ProseMirror insert and then noticing an `@` afterwards) is what keeps the menu
       * from re-opening every time a caret happens to land beside an `@` already in the
       * text: only the keystroke that TYPES one opens anything.
       */
      handleTextInput(view, from, to, text) {
        if (!isTriggerChar(text)) return false
        // Typing over a selection REPLACES words; that is an edit, not a reach for a
        // menu, so it takes the ordinary path.
        if (from !== to) return false
        // The shared word-start rule guards `/` too: a fraction ("1/2"), a URL path or
        // a date typed mid-word never opens anything; Escape keeps a literal one typed
        // at a word start — the same route as a literal `@`.
        if (!atWordStart(view.state, from)) return false
        const tr = view.state.tr.insertText(text, from, to)
        tr.setMeta(atMenuKey, { open: from } satisfies AtMenuMeta)
        view.dispatch(tr)
        return true
      },
      /**
       * While the menu is open it owns the navigation keys — and only those. The box
       * answers for the menu, so this file never learns how many rows there are, which
       * one is highlighted, or what choosing does.
       *
       * Tab deliberately does NOT commit here, though implementer write-ups list it
       * beside Enter: Tab is this canvas's own keyboard way OUT of the manuscript (WCAG
       * 2.1.1, `keymap.ts`), and a menu that swallowed it would put a keyboard trap in
       * the middle of the writing. Escape closes, and Tab then means what it always did.
       */
      handleKeyDown(view, event) {
        if (!atMenuTrigger(view.state)) return false
        return box?.onKey?.(event.key) ?? false
      },
      handleDOMEvents: {
        blur(view) {
          closeAtMenu(view)
          return false
        },
      },
      /**
       * THE BIDI ISOLATE (the Pachli fix, applied here). `<bdi>` is skipped by HTML's own
       * "first strong character" walk, so the Latin `@name` a writer types into an Arabic
       * paragraph cannot decide that paragraph's direction while the menu is open. The
       * element also isolates the token's own bidi run, so the surrounding Arabic does not
       * reorder around it.
       */
      decorations(state) {
        const trigger = atMenuTrigger(state)
        if (!trigger) return null
        return DecorationSet.create(state.doc, [
          Decoration.inline(trigger.from, Math.max(trigger.to, trigger.from + 1), {
            nodeName: 'bdi',
            class: AT_TRIGGER_CLASS,
          }),
        ])
      },
    },
  })
}
