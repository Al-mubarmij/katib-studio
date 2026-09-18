/**
 * The other people's carets and selections (T1-3a; ADR 0235) — a decoration plugin, no
 * schema of its own, no network of its own. `session.ts` is the only caller: it feeds this
 * plugin the live remote-presence table and pushes an update through the plugin's own meta
 * key whenever a `presence` frame arrives or a peer leaves.
 *
 * POSITIONS ARE MAPPED THROUGH EVERY TRANSACTION, NEVER REBUILT FROM SCRATCH. A remote
 * peer's `anchor`/`head` arrive as plain integers valid at the moment THEY were sent; the
 * only way they stay meaningful as this document keeps changing under them is the same
 * technique ProseMirror's own decorations and `prosemirror-collab`'s own selection mapping
 * use everywhere else — carry the stored position through `tr.mapping` on every apply,
 * never recompute it from some cached copy of the old document
 * (`docs/studio/research/editor-large-document-performance.md` §1: rebuilding a large
 * decoration set from scratch on every keystroke is exactly the cost that guidance warns
 * against, and it would ALSO be wrong here, not merely slow — the sender is not resending
 * `presence` on every local keystroke of ITS OWN peers, only its own, so anyone else's
 * stored position has nothing else to correct it between updates).
 *
 * THE LOOK (T1-4, ADR 0235) lives in `features/cowriting/cowriting.css`, not here: the
 * three classes below carry `data-color-index` (0-4, `session.ts`'s `COLOR_COUNT`) so the
 * stylesheet can map each onto one of five existing highlight tokens — no colour decision
 * is made in this file. Precedent: Google Docs' own coloured caret with a name flag,
 * `docs/studio/research/several-people-on-one-piece-of-writing.md` §9 ("Presence is its
 * own channel... a second, ephemeral layer") and `research/a-link-that-lets-a-guest-work.md`
 * §4 ("a live coloured cursor with whatever name the guest chooses to type").
 */
import { Plugin, PluginKey } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'

export interface RemoteCaretState {
  name: string
  colorIndex: number
  anchor: number
  head: number
}

/** One entry lands or updates; the other removes a peer who left or went out of range. */
export type RemoteCaretUpdate =
  | { kind: 'set'; peer: string; state: RemoteCaretState }
  | { kind: 'remove'; peer: string }

export const COWRITING_CARETS_META = new PluginKey<Map<string, RemoteCaretState>>('cowriting-carets')

const CARET_CLASS = 'cowriting-caret'
const CARET_NAME_CLASS = 'cowriting-caret-name'
const SELECTION_CLASS = 'cowriting-selection'

function clampToDoc(pos: number, size: number): number {
  return Math.max(0, Math.min(pos, size))
}

function caretWidget(peer: string, state: RemoteCaretState): () => HTMLElement {
  return () => {
    const el = document.createElement('span')
    el.className = CARET_CLASS
    el.dataset.peer = peer
    el.dataset.colorIndex = String(state.colorIndex)
    const name = document.createElement('span')
    name.className = CARET_NAME_CLASS
    name.textContent = state.name
    el.append(name)
    return el
  }
}

/**
 * The plugin `session.ts`'s `plugins()` includes alongside `collab()`. `read` is asked
 * only when the plugin needs a STARTING table (its own `init`); after that, every change
 * arrives as a `COWRITING_CARETS_META` update on a transaction, exactly the way `chrome.ts`
 * feeds the canvas's own drawing plugins (see `useProseCanvas.ts`'s header, "the third
 * thing") — a push this engine makes, not a value pulled fresh on every redraw.
 */
export function remoteCaretsPlugin(read: () => ReadonlyMap<string, RemoteCaretState>): Plugin {
  return new Plugin({
    key: COWRITING_CARETS_META,
    state: {
      init: () => new Map(read()),
      apply(tr, value) {
        let next = value
        const update = tr.getMeta(COWRITING_CARETS_META) as RemoteCaretUpdate | undefined
        if (tr.docChanged) {
          const mapped = new Map<string, RemoteCaretState>()
          for (const [peer, state] of next) {
            mapped.set(peer, {
              ...state,
              anchor: clampToDoc(tr.mapping.map(state.anchor), tr.doc.content.size),
              head: clampToDoc(tr.mapping.map(state.head), tr.doc.content.size),
            })
          }
          next = mapped
        }
        if (update) {
          next = new Map(next)
          if (update.kind === 'remove') next.delete(update.peer)
          else next.set(update.peer, update.state)
        }
        return next
      },
    },
    props: {
      decorations(state) {
        const value = COWRITING_CARETS_META.getState(state)
        if (!value || value.size === 0) return null
        const decorations: Decoration[] = []
        for (const [peer, remote] of value) {
          const from = Math.min(remote.anchor, remote.head)
          const to = Math.max(remote.anchor, remote.head)
          if (to > from) {
            decorations.push(
              Decoration.inline(from, to, {
                class: SELECTION_CLASS,
                'data-peer': peer,
                'data-color-index': String(remote.colorIndex),
              }),
            )
          }
          decorations.push(Decoration.widget(remote.head, caretWidget(peer, remote), { key: `caret-${peer}` }))
        }
        return DecorationSet.create(state.doc, decorations)
      },
    },
  })
}
