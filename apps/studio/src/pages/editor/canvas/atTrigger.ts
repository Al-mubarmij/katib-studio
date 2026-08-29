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
 * TWO MODES, ONE MENU (ADR 0145 addendum 2 — the inline layer, unit 1). A trigger typed
 * at a CARET works as above: the character goes into the writing, the filter is the text
 * after it, and committing takes both back out. A trigger typed OVER A SELECTION does the
 * opposite of what typing normally does — it WRAPS instead of replacing. That is VS
 * Code's own `editor.autoSurround`, the decades-old IDE exception to "typing over a
 * selection replaces it", and it is the answer to the owner's report that `@` destroyed
 * the very words it should act on. In HELD mode nothing is inserted and nothing is
 * deleted: the range is held, the writer's selection stays exactly as they made it (which
 * is what arms the acts that need one), the filter lives in this plugin's state rather
 * than in the script, and committing deletes nothing at all. The third piece is the
 * DOUBLE-TAP LITERAL: at a caret, with nothing typed yet, the trigger character again
 * collapses the ghost into one plain character — kin to Fountain's `\*` escape and to
 * `{{` in every template language. Sources: `research/inline-syntax-and-ghosted-markers.md`.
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

/** The class the HELD words wear while a menu is open over them (addendum 2). */
export const HELD_RANGE_CLASS = 'pc-held-range'

/** A live trigger: where it sits, where the caret is, and what was typed between. */
export interface AtTrigger {
  /** Document position of the trigger character itself — or, held, the range's start. */
  from: number
  /** Document position of the caret — or, held, the range's end. */
  to: number
  /** What the writer has typed after the trigger, exactly as typed. */
  query: string
  /** WHICH character opened this menu — it decides the contents and the empty-state. */
  char: TriggerChar
  /**
   * HELD MODE: the trigger wraps a SELECTION instead of sitting at a caret.
   *
   * Absent (never `false`) in caret mode, so the two are told apart by one question and
   * the older shape is unchanged. In held mode `from`/`to` are the writer's own selection
   * and the query lives HERE rather than in the document — which is the whole point: not
   * one character of the script is touched while the menu is open.
   */
  held?: true
  /**
   * ENTRY MODE (unit 2, ADR 0145 addendum 3): the menu list is closed and the writer is
   * typing the ANNOTATION itself — a comment's words, a held beat's intention — right
   * there in the line. The text accumulates HERE, never in the script (Fountain's own
   * rule: a note typed mid-line never reaches the printed page), drawn as a dim ghost by
   * the decorations below. Enter or Tab lifts it out into the record; Escape, or Enter
   * on nothing, abandons it. Present in both modes: over held words the whole ghost is a
   * widget; at a caret the typed trigger stays in the script and the ghost trails it.
   */
  entry?: { actId: string; text: string }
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
  /**
   * An inline entry was committed (unit 2): the plugin has already taken its ghost out
   * of the writing, and the shell now runs the act with the annotation's text — the
   * same run-after-cleanup order every menu commit keeps. Optional so unit-1 callers
   * and tests are untouched; a box without it simply cannot commit an entry.
   */
  onEntryCommit?: ((actId: string, text: string) => void) | null
}

export const atMenuKey = new PluginKey<AtTrigger | null>('katib-at-menu')

/** Meta this plugin sends itself: open a trigger, change a held filter, or close. */
interface AtMenuMeta {
  /** Open a CARET trigger whose character sits at this position. */
  open?: number
  /** Open a HELD trigger over this range — nothing is inserted. */
  openHeld?: { from: number; to: number; char: TriggerChar }
  /** The held filter's new text. Meaningless in caret mode, where the doc holds it. */
  query?: string
  /** The menu's Tab route (unit 2): close the list, start typing this act's text. */
  enterEntry?: { actId: string }
  /** The entry's new text. Meaningful only while an entry is open. */
  entryText?: string
  close?: true
}

/**
 * May a trigger HOLD the range `from`..`to`?
 *
 * The same body-prose rule caret mode uses (`atWordStart`), read at both ends: the title
 * and a section heading are NAMES, and a menu of acts that attach things to the script
 * has nothing to offer over one. A range that spans two paragraphs is fine — a comment
 * over two sentences is an ordinary thing to want.
 */
export function heldRangeOk(state: EditorState, from: number, to: number): boolean {
  if (to <= from) return false
  if (from < 0 || to > state.doc.content.size) return false
  const $from = state.doc.resolve(from)
  const $to = state.doc.resolve(to)
  return $from.parent.type.name === 'paragraph' && $to.parent.type.name === 'paragraph'
}

/**
 * Carry a held trigger through one transaction, or give it up.
 *
 * A held menu answers to a RANGE the way a caret menu answers to a position, so the two
 * things that end it are the two things that can make the range stop being the writer's:
 * a document change that collapses it, and a selection that is no longer it (a click
 * elsewhere, an arrow key, a patch from the studio). Mapped rather than assumed, for the
 * same reason `readTrigger` re-derives: a range that remembered itself would end up
 * describing a document that no longer exists.
 */
function mapHeld(previous: AtTrigger, tr: Transaction, next: EditorState): AtTrigger | null {
  const from = tr.mapping.map(previous.from, -1)
  const to = tr.mapping.map(previous.to, 1)
  if (!heldRangeOk(next, from, to)) return null
  const { selection } = next
  if (selection.from !== from || selection.to !== to) return null
  return { ...previous, from, to }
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
  // HELD MODE DELETES NOTHING. The trigger character was never typed into the script and
  // the filter never was either — both lived in this plugin's state — so there is nothing
  // to take back out, and the selection MUST survive: the row the writer chose is about
  // to run against exactly those words.
  const tr = trigger.held ? state.tr : state.tr.delete(trigger.from, trigger.to)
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

/**
 * ENTER THE ENTRY (unit 2) — the menu's Tab route, as a transaction. The list closes,
 * the annotation's ghost opens at the same ground, and the plugin's own keys take it
 * from there. Meaningful only while a trigger is live; on anything else the meta simply
 * finds no `previous` and nothing opens.
 */
export function enterEntryTransaction(state: EditorState, actId: string): Transaction {
  return state.tr.setMeta(atMenuKey, { enterEntry: { actId } } satisfies AtMenuMeta)
}

/**
 * A HELD menu's filter changed. It is a meta and nothing else — no text is inserted, no
 * text is deleted, and the writer's selection is not touched, which is the difference
 * between held mode and caret mode in one line. The same runaway bound caret mode uses
 * applies: a writer who typed `@` over a selection and then kept writing a sentence is
 * left alone rather than filtering against sixty characters of prose.
 */
function pushHeldQuery(view: EditorView, trigger: AtTrigger, query: string): void {
  if (query.length > MAX_QUERY) {
    view.dispatch(cancelTransaction(view.state))
    return
  }
  if (query === trigger.query) return
  view.dispatch(view.state.tr.setMeta(atMenuKey, { query } satisfies AtMenuMeta))
}

/**
 * The entry's text changed (unit 2). A meta and nothing else, exactly as a held filter
 * change is: no insertion, no deletion, the writer's selection untouched. Deliberately
 * UNBOUNDED, unlike the filter's runaway limit — a filter grows by accident when a
 * writer keeps writing past a forgotten trigger, but an entry is a mode the writer chose
 * with Tab, a comment is legitimately a sentence or two, and Enter and Escape are one
 * key away.
 */
function pushEntryText(view: EditorView, trigger: AtTrigger, text: string): void {
  if (!trigger.entry || text === trigger.entry.text) return
  view.dispatch(view.state.tr.setMeta(atMenuKey, { entryText: text } satisfies AtMenuMeta))
}

/**
 * The keys an open ENTRY answers (unit 2). Enter and Tab lift the annotation out into
 * the record — the snippet convention's two exits — with the plugin's ghost taken out of
 * the writing FIRST, so the act runs against a document that reads as if nothing was
 * ever typed (the same order every menu commit keeps). Enter on nothing, and Escape,
 * abandon: no record, and the standing Escape promise holds (at a caret the typed
 * characters stay; over held words the words simply stay). The arrows are claimed as
 * no-ops — a caret that walked away mid-entry would tear the ghost off its ground — so
 * the exits are Enter and Escape, and only those.
 */
function handleEntryKey(
  view: EditorView,
  trigger: AtTrigger,
  event: KeyboardEvent,
  box?: AtMenuBox,
): boolean {
  const entry = trigger.entry
  if (!entry) return false
  if (event.key === 'Escape') {
    view.dispatch(cancelTransaction(view.state))
    return true
  }
  if (event.key === 'Enter' || event.key === 'Tab') {
    const text = entry.text.trim()
    if (!text) {
      view.dispatch(cancelTransaction(view.state))
      return true
    }
    view.dispatch(commitTransaction(view.state, trigger))
    box?.onEntryCommit?.(entry.actId, text)
    return true
  }
  if (event.key === 'Backspace') {
    if (entry.text === '') view.dispatch(cancelTransaction(view.state))
    else pushEntryText(view, trigger, entry.text.slice(0, -1))
    return true
  }
  if (isTypedCharacter(event)) {
    pushEntryText(view, trigger, entry.text + event.key)
    return true
  }
  const CLAIMED_NAV = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown']
  return CLAIMED_NAV.includes(event.key)
}

/**
 * Is this keystroke a character the writer meant to TYPE? One character on `key`, with no
 * command modifier — the same test any editor makes before treating a keydown as text.
 * `event.code` is deliberately not read: the studio's browser harness always reports it
 * empty (HANDOFF constraint 7), so a rule built on it would be untestable here.
 */
function isTypedCharacter(event: KeyboardEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey) return false
  return [...event.key].length === 1
}

/**
 * THE WRAP RULE, claimed at the keystroke (ADR 0145 addendum 2).
 *
 * Typing a trigger character over a selection used to replace the words — the owner's
 * "@ loses the highlighted text". VS Code's `editor.autoSurround` is the decades-old IDE
 * exception this borrows: a meaningful character typed over a selection WRAPS it. So
 * nothing is inserted and nothing is deleted; the range is HELD, the writer's selection
 * stays exactly as they made it (which is what arms the acts that need one), and the
 * filter goes into plugin state instead of into the script.
 *
 * It is answered on KEYDOWN rather than on text input because that is the last moment
 * the replacement can be stopped: ProseMirror consults `handleTextInput` only AFTER the
 * browser has already replaced the selected text in the DOM and collapsed the DOM
 * selection, and the redraw that follows cannot reliably put the highlight back
 * (measured in Chromium, 2026-08-28). Returning true here makes ProseMirror call
 * `preventDefault`, so the browser never touches the words at all.
 */
function openHeldOnKey(view: EditorView, event: KeyboardEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey) return false
  if (!isTriggerChar(event.key)) return false
  const { from, to } = view.state.selection
  if (!heldRangeOk(view.state, from, to)) return false
  view.dispatch(
    view.state.tr.setMeta(atMenuKey, {
      openHeld: { from, to, char: event.key },
    } satisfies AtMenuMeta),
  )
  return true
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
        if (meta?.openHeld) {
          const { from, to, char } = meta.openHeld
          return { from, to, query: '', char, held: true }
        }
        if (typeof meta?.open === 'number') return readTrigger(next, meta.open)
        if (!previous) return null
        if (meta?.enterEntry) {
          // Tab on a text-carrying act (unit 2): the list closes, the entry opens. The
          // trigger's own ground — the held range, or the typed characters — is exactly
          // where it was; only the mode changed.
          return { ...previous, entry: { actId: meta.enterEntry.actId, text: '' } }
        }
        if (previous.entry) {
          if (typeof meta?.entryText === 'string') {
            return { ...previous, entry: { ...previous.entry, text: meta.entryText } }
          }
          // Every key is claimed while an entry is open, so any change arriving here is
          // from OUTSIDE — a studio patch, an undo, a click elsewhere. The ground the
          // entry stood on moved; describing it further would be describing a document
          // that no longer exists (the same rule `readTrigger` lives by).
          if (tr.docChanged || tr.selectionSet) return null
          return previous
        }
        if (previous.held) {
          // The filter is state, so a filter change is a meta and nothing else.
          if (typeof meta?.query === 'string') return { ...previous, query: meta.query }
          return mapHeld(previous, tr, next)
        }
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
        const live = atMenuTrigger(view.state)

        // While an ENTRY is open, every character is annotation (unit 2) — the same
        // belt-and-braces reasoning as the held branch below, one mode deeper.
        if (live?.entry) {
          pushEntryText(view, live, live.entry.text + text)
          return true
        }

        // While a HELD menu is open, every character is filter. `handleKeyDown` below
        // already claims ordinary typing; this is the belt-and-braces path for input that
        // never was a keystroke — an IME commit, a drop, a one-character paste — which
        // would otherwise land on top of the very words the menu is holding.
        if (live?.held) {
          pushHeldQuery(view, live, live.query + text)
          return true
        }

        if (!isTriggerChar(text)) return false

        // THE DOUBLE-TAP LITERAL. The first `@` is a ghost — a request, not yet a
        // character — so typing it again collapses the pair into ONE plain `@` and the
        // menu goes away. Kin to Fountain's own `\*` escape and to `{{` in every template
        // language, and the reason nothing extra is inserted is that the character the
        // writer wanted is already sitting there. Only on an EMPTY filter: once something
        // has been typed after it, `@` is an ordinary character in that word. Escape is
        // still the other route, and in HELD mode it is the only one — there a typed
        // trigger character is just another filter character (see above).
        if (live && !live.held && live.query === '' && text === live.char && from === live.to) {
          view.dispatch(cancelTransaction(view.state))
          return true
        }

        // Typing over a selection through this route REPLACES words, as it always did.
        // The wrap rule is claimed one step earlier, at `handleKeyDown` below, and for a
        // concrete reason: by the time ProseMirror consults THIS prop the browser has
        // already replaced the selected text in the DOM and collapsed the DOM selection,
        // and a redraw afterwards cannot reliably put it back (measured in Chromium,
        // 2026-08-28 — the words survived but the writer's highlight did not). Claiming
        // the keystroke stops the replacement from ever happening.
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
       * Tab, corrected by the owner's own hands (2026-08-29, ADR 0145 addendum 4): the
       * first rule left Tab unclaimed on ordinary rows "as the way OUT of the
       * manuscript", and the result was focus thrown out of the editor mid-flow — "tab
       * always changes focus". While a list is open, the list owns Tab (VS Code's
       * completion accepts on Tab; its snippet convention enters when the act carries
       * text); the menu answers it through the box like every other key. No trap:
       * Escape closes, and Tab then means what it always did (WCAG 2.1.2 requires the
       * exit, not Tab itself).
       */
      handleKeyDown(view, event) {
        const trigger = atMenuTrigger(view.state)
        if (!trigger) return openHeldOnKey(view, event)
        // An open ENTRY answers its own keys (unit 2) — the list is closed by then, so
        // the box has nothing to say.
        if (trigger.entry) return handleEntryKey(view, trigger, event, box)
        // The menu gets first refusal on every key, in both modes: navigation, Enter and
        // Escape mean the same thing whether the trigger is holding words or sitting at a
        // caret.
        if (box?.onKey?.(event.key) === true) return true
        if (!trigger.held) return false

        // HELD MODE TYPES NOTHING. In caret mode the filter IS the document, so ordinary
        // typing can be left to ProseMirror. Here the held words are the document, and a
        // key that reached them would replace the very selection the menu exists to keep —
        // so the filter keys are claimed outright and routed into plugin state.
        if (event.key === 'Backspace') {
          // Nothing left to pop: the first Backspace dismisses the menu rather than
          // eating the writer's words. A second one then deletes, as it always did.
          if (trigger.query === '') closeAtMenu(view)
          else pushHeldQuery(view, trigger, trigger.query.slice(0, -1))
          return true
        }
        if (isTypedCharacter(event)) {
          pushHeldQuery(view, trigger, trigger.query + event.key)
          return true
        }
        return false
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
        // The entry's own tail (unit 2): the opening paren and whatever has been typed
        // so far — Obsidian's ghosted-syntax register, visible only at the point of
        // work. It rides whichever ghost its mode already draws.
        const entryTail = trigger.entry ? `(${trigger.entry.text}` : ''
        if (trigger.held) {
          // The held words wear a quiet wash of the same tint `::selection` already
          // paints, so the range stays legible as HELD even where a browser dims its own
          // selection paint. The trigger and its filter are a WIDGET at the range's end —
          // they are not in the document and must never become part of it — inside the
          // same real `<bdi>` the caret mode uses, for the same documented RTL reason.
          const ghost = `${trigger.char}${trigger.query}${entryTail}`
          return DecorationSet.create(state.doc, [
            Decoration.inline(trigger.from, trigger.to, { class: HELD_RANGE_CLASS }),
            Decoration.widget(
              trigger.to,
              () => {
                const el = document.createElement('bdi')
                el.className = AT_TRIGGER_CLASS
                el.textContent = ghost
                return el
              },
              // Keyed on the text so a filter keystroke really redraws it, and after the
              // position so it reads as trailing the words rather than joining them.
              { side: 1, key: `held:${ghost}`, ignoreSelection: true },
            ),
          ])
        }
        const decorations = [
          Decoration.inline(trigger.from, Math.max(trigger.to, trigger.from + 1), {
            nodeName: 'bdi',
            class: AT_TRIGGER_CLASS,
          }),
        ]
        if (entryTail) {
          // At a caret the typed trigger stays in the script (it commits out later), so
          // only the entry's tail is a widget — same `<bdi>`, same class, same key rule.
          decorations.push(
            Decoration.widget(
              trigger.to,
              () => {
                const el = document.createElement('bdi')
                el.className = AT_TRIGGER_CLASS
                el.textContent = entryTail
                return el
              },
              { side: 1, key: `entry:${entryTail}`, ignoreSelection: true },
            ),
          )
        }
        return DecorationSet.create(state.doc, decorations)
      },
    },
  })
}
