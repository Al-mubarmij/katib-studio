/**
 * The other people's carets and selections in a shared project (ADR 0236 §1.4) — a
 * decoration plugin, no schema of its own, no network of its own. `sharedProjectsEngine.ts`
 * is the only caller: it feeds this plugin the people it can place on this page and pushes an
 * update through the plugin's own meta key whenever someone moves, arrives or leaves. Written
 * for the co-writing link of ADR 0235 (T1-3a) and kept when S-10 removed that link, since
 * shared projects draw their carets with it (S-6b).
 *
 * POSITIONS ARE MAPPED THROUGH EVERY TRANSACTION, NEVER REBUILT FROM SCRATCH. Another
 * person's `anchor`/`head` arrive as plain integers valid at the moment THEY were sent; the
 * only way they stay meaningful as this document keeps changing under them is the same
 * technique ProseMirror's own decorations and `prosemirror-collab`'s own selection mapping
 * use everywhere else — carry the stored position through `tr.mapping` on every apply,
 * never recompute it from some cached copy of the old document
 * (`docs/studio/research/editor-large-document-performance.md` §1: rebuilding a large
 * decoration set from scratch on every keystroke is exactly the cost that guidance warns
 * against, and it would ALSO be wrong here, not merely slow — a studio sends only its own
 * person's place, so anyone else's stored position has nothing else to correct it between
 * updates).
 *
 * THE LOOK lives in `features/sharing/sharing.css`, not here: the three classes below carry
 * `data-color-index` (0-4, the engine's `CARET_COLOURS`) so the stylesheet can map each onto
 * one of five existing highlight tokens — no colour decision is made in this file. Precedent:
 * Google Docs' own coloured caret with a name flag,
 * `docs/studio/research/several-people-on-one-piece-of-writing.md` §9 ("Presence is its
 * own channel... a second, ephemeral layer").
 */
import { DOMSerializer } from 'prosemirror-model'
import { Plugin, PluginKey } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'

export interface RemoteCaretState {
  name: string
  colorIndex: number
  anchor: number
  head: number
}

/** One entry lands or updates; the other removes a person who left or went out of range. */
export type RemoteCaretUpdate =
  | { kind: 'set'; peer: string; state: RemoteCaretState }
  | { kind: 'remove'; peer: string }

export const REMOTE_CARETS_META = new PluginKey<Map<string, RemoteCaretState>>('remote-carets')

const CARET_CLASS = 'people-caret'
const CARET_NAME_CLASS = 'people-caret-name'
const SELECTION_CLASS = 'people-selection'

function clampToDoc(pos: number, size: number): number {
  return Math.max(0, Math.min(pos, size))
}

/** The attributes the caret and the selection share: whose they are, and their colour. */
function whose(peer: string, state: RemoteCaretState): Record<string, string> {
  return { 'data-peer': peer, 'data-color-index': String(state.colorIndex) }
}

/** The caret with its name flag. The name stands in a `<bdi>`: a paragraph's `dir="auto"`
 *  reads the first letter inside it and skips a `<bdi>`'s, so a name in the other script
 *  never turns the paragraph. */
function caretWidget(peer: string, state: RemoteCaretState): () => Node {
  return () =>
    DOMSerializer.renderSpec(document, [
      'span',
      { class: CARET_CLASS, ...whose(peer, state) },
      ['span', { class: CARET_NAME_CLASS }, ['bdi', state.name]],
    ]).dom
}

/**
 * The plugin the engine puts on a shared document's page beside `collab()`. `read` is asked
 * only when the plugin needs a STARTING table (its own `init`); after that, every change
 * arrives as a `REMOTE_CARETS_META` update on a transaction, exactly the way `chrome.ts`
 * feeds the canvas's own drawing plugins (see `useProseCanvas.ts`'s header, "the third
 * thing") — a push the engine makes, not a value pulled fresh on every redraw.
 */
export function remoteCaretsPlugin(read: () => ReadonlyMap<string, RemoteCaretState>): Plugin {
  return new Plugin({
    key: REMOTE_CARETS_META,
    state: {
      init: () => new Map(read()),
      apply(tr, value) {
        let next = value
        const update = tr.getMeta(REMOTE_CARETS_META) as RemoteCaretUpdate | undefined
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
        const value = REMOTE_CARETS_META.getState(state)
        if (!value || value.size === 0) return null
        const decorations: Decoration[] = []
        for (const [peer, remote] of value) {
          const from = Math.min(remote.anchor, remote.head)
          const to = Math.max(remote.anchor, remote.head)
          if (to > from) {
            decorations.push(
              Decoration.inline(from, to, {
                class: SELECTION_CLASS,
                ...whose(peer, remote),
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
