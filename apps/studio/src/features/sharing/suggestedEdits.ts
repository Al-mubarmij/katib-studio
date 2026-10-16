/**
 * SUGGESTED EDITS ON A SHARED PROJECT'S PAGE (S-17; ADR 0236 §6; `reference/patterns/suggesting-edits.md`).
 * Everything a suggestion needs that the rest of a shared project does not: the page's typing
 * made into suggestions, Accept and Reject, how the page draws them and their cards. The shared
 * projects' door fetches this file only when someone here suggests: a commenter's project, a
 * document that holds a suggestion, or an editor who picks Suggesting (`sharedProjectsEngine.ts`,
 * `loadSuggestedEdits`).
 *
 * How the page draws them (rows 13 to 17 and 37 to 40), as a decoration plugin over the marks
 * `@katib/core/sharedProject/suggestions` puts in the text:
 *  - each suggestion's words carry `data-comment-id` with the suggestion's id, so its card in the
 *    margin stands beside them the way a comment's does (`CommentMargin.tsx`), and a click on them
 *    picks it (`canvas/chrome.ts`);
 *  - its first piece carries `pc-sg-start` and its last `pc-sg-end`, for the small marks at each
 *    end (row 15);
 *  - each person's suggestions are drawn in their colour (row 13): their colour in the project,
 *    the one their caret, their face and their changes in the history have (`person_color`,
 *    S-14), which the server gives the shared project (`SuggestionHost.colourIndex`); the card's face
 *    is ringed in it too;
 *  - a suggested new paragraph, and a suggestion to join two, shows as a pilcrow at the end of
 *    the paragraph, inserted or deleted like the text;
 *  - the page's class says what it shows: the suggestions, or the text as if all were accepted
 *    or rejected (rows 37 to 40); Viewing shows the text without them (row 6).
 *
 * The added text is the mark's own `<ins>` and the deleted text its `<del>`, which a screen reader
 * presents as inserted and deleted (rows 16 and 17). The look is in `sharing.css`.
 */
import type { Node as PMNode } from 'prosemirror-model'
import { Plugin, PluginKey, TextSelection, type EditorState, type Transaction } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'
import { isHistoryTransaction } from 'prosemirror-history'
import type { CommentAuthor, RangeComment, StudioDocument } from '@katib/core'
import { isSuggestionMark } from '@katib/core/canvasSchema'
import type { SharedProjectClient } from '@katib/core/sharedProject'
import { may } from '@katib/core/sharedProject/roles'
import {
  onlySuggestionsBy,
  pageSuggestions,
  plainTransaction,
  readSuggestion,
  settleSuggestions,
  suggestTransaction,
  type PageSuggestion,
  type SuggestionMeta,
} from '@katib/core/sharedProject/suggestions'
import type { LiveSuggesting, SuggestionPreview } from '@/shared/persistence/studioStorage'
import { roleLimit } from './roleLimits'
import './suggestedEdits.css'
import type { SuggestionCardItem } from './suggestionBoard'

/** Why a commenter may not reject a suggestion someone else made (`LiveSuggesting.settleLimit`). */
export const OWN_SUGGESTIONS_ONLY = 'You can reject only your own suggestions.'

/** A person's colour as one of the carets' five (`sharing.css`), `null` before the server has
 *  said it (`SuggestionHost.colourIndex`). */
export type ColourOf = (userId: string) => number | null

const colourAttrs = (colour: number | null): Record<string, string> => (colour === null ? {} : { 'data-color-index': String(colour) })

function suggestionOf(node: PMNode): SuggestionMeta | null {
  for (const mark of node.marks) {
    if (isSuggestionMark(mark)) return readSuggestion(mark.attrs.value)
  }
  return null
}

function pilcrow(tag: 'ins' | 'del', meta: SuggestionMeta, colour: number | null): () => HTMLElement {
  return () => {
    const el = document.createElement(tag)
    el.className = `pc-${tag} pc-sg pc-sg-start pc-sg-end pc-pilcrow`
    el.dataset.commentId = meta.id
    if (colour !== null) el.dataset.colorIndex = String(colour)
    el.textContent = '¶'
    return el
  }
}

/** Every suggestion's pieces on the page, as decorations, each in its suggester's colour. */
export function suggestionDecorations(doc: PMNode, colourOf: ColourOf): Decoration[] {
  const decorations: Decoration[] = []
  doc.descendants((node, pos) => {
    if (node.type.name !== 'paragraph') return node.type.name === 'doc' || node.type.name === 'section'
    const start = pos + 1
    // Runs of pieces of one suggestion: a replacement's deleted words and its added words are one.
    const pieces: { from: number; to: number; meta: SuggestionMeta }[] = []
    node.forEach((child, offset) => {
      const meta = suggestionOf(child)
      if (meta) pieces.push({ from: start + offset, to: start + offset + child.nodeSize, meta })
    })
    pieces.forEach((piece, index) => {
      const before = pieces[index - 1]
      const after = pieces[index + 1]
      const first = !before || before.to !== piece.from || before.meta.id !== piece.meta.id
      const last = !after || after.from !== piece.to || after.meta.id !== piece.meta.id
      decorations.push(
        Decoration.inline(piece.from, piece.to, {
          class: `pc-sg${first ? ' pc-sg-start' : ''}${last ? ' pc-sg-end' : ''}`,
          'data-comment-id': piece.meta.id,
          ...colourAttrs(colourOf(piece.meta.by)),
        }),
      )
    })
    const end = start + node.content.size
    const split = readSuggestion(node.attrs.split)
    if (split) decorations.push(Decoration.widget(end, pilcrow('ins', split, colourOf(split.by)), { side: 1, key: `split:${split.id}`, ignoreSelection: true }))
    const join = readSuggestion(node.attrs.join)
    if (join) decorations.push(Decoration.widget(end, pilcrow('del', join, colourOf(join.by)), { side: 1, key: `join:${join.id}`, ignoreSelection: true }))
    return false
  })
  return decorations
}

/** The plugin, given what the page shows now: the suggestions, or the text as if all were
 *  accepted or rejected (the door redraws the page when that changes). */
export function suggestionsPlugin(shown: () => SuggestionPreview, colourOf: ColourOf): Plugin<DecorationSet> {
  return new Plugin<DecorationSet>({
    key: new PluginKey('suggestions'),
    state: {
      init: (_config, state) => DecorationSet.create(state.doc, suggestionDecorations(state.doc, colourOf)),
      apply: (tr, set) => (tr.docChanged ? DecorationSet.create(tr.doc, suggestionDecorations(tr.doc, colourOf)) : set),
    },
    props: {
      decorations(state) {
        return this.getState(state)
      },
      attributes: (): Record<string, string> => {
        const preview = shown()
        return preview === 'show' ? {} : { class: `pc-preview-${preview}` }
      },
    },
  })
}

/** The suggestion the caret is in or beside, if any. */
export function suggestionAtCaret(state: EditorState): string | null {
  const $head = state.selection.$head
  for (const node of [$head.nodeAfter, $head.nodeBefore]) {
    const meta = node ? suggestionOf(node) : null
    if (meta) return meta.id
  }
  const paragraph = $head.parent
  if (paragraph.type.name !== 'paragraph' || $head.parentOffset !== paragraph.content.size) return null
  return (readSuggestion(paragraph.attrs.split) ?? readSuggestion(paragraph.attrs.join))?.id ?? null
}

/** A suggestion's card for the margin: a comment's shape, standing beside the suggestion's words,
 *  with its suggester's colour. */
export function suggestionCard(suggestion: PageSuggestion, colour: number | null): SuggestionCardItem {
  const quote = suggestion.removed || suggestion.added
  return {
    id: suggestion.id,
    anchor: { id: suggestion.id, sectionId: suggestion.sectionId, start: 0, end: quote.length, quote, prefix: '', suffix: '', state: 'attached' },
    body: '',
    state: 'open',
    createdAt: suggestion.at,
    updatedAt: suggestion.at,
    author: { id: suggestion.by, name: suggestion.name },
    suggested: suggestion,
    colour,
  }
}

/** What this file needs of the shared project it works in (`sharedProjectsEngine.ts`). */
export interface SuggestionHost {
  userId: string
  name: string
  /** The shared project's client: this person's role, a page's state, and a transaction the page
   *  did not make (Accept, Reject, a move of the caret) applied and sent. */
  client: Pick<SharedProjectClient, 'role' | 'documentState' | 'dispatch' | 'colorOf'>
  /** A person's colour in the project (`client.colorOf`, `person_color`, S-14) as one of the
   *  carets' five, as their caret and their face draw it. A suggester's colour is always known
   *  before their suggestion arrives: the join's answer has everyone's, and someone who joins
   *  later says theirs before their first step. */
  colourIndex: (color: number) => number
  /** The page shows the shared state as it is now. */
  follow: (documentId: string) => void
  /** The studio reads the document again, as it does after someone else's change, and the page
   *  shows it. */
  reread: (documentId: string) => void
  read: (documentId: string) => StudioDocument | null
  /** Writes a document's records (its comments), not its manuscript. */
  writeRecords: (document: StudioDocument) => void
  newId: () => string
}

/** The work, for one shared project. */
export interface SuggestedEdits {
  /** The page's transaction as a suggestion (Suggesting) or a plain edit (Editing); `null` when
   *  this person may not make it. An undo or a redo is the person's own step back. */
  rewrite: (documentId: string, tr: Transaction, suggesting: boolean) => Transaction | null
  plugin: (shown: () => SuggestionPreview) => Plugin
  /** The page's cards: the same list for the same document, and while they read the same. */
  cards: (doc: PMNode) => readonly SuggestionCardItem[]
  live: (documentId: string) => Pick<LiveSuggesting, 'settleLimit' | 'settle' | 'atCaret' | 'step' | 'startThread'>
}

export function suggestedEdits(host: SuggestionHost): SuggestedEdits {
  /** Each document's cards, and the last list given, kept while the cards read the same. */
  const byDoc = new WeakMap<PMNode, readonly SuggestionCardItem[]>()
  let lastCards: readonly SuggestionCardItem[] = []
  const colourOf: ColourOf = (userId) => {
    const color = host.client.colorOf(userId)
    return color === null ? null : host.colourIndex(color)
  }

  /** May this person settle this suggestion: one who may edit, any; a commenter, only reject their own. */
  const maySettle = (by: string, accept: boolean): boolean => {
    const role = host.client.role()
    return role !== null && (may(role, 'edit') || (!accept && may(role, 'suggest') && by === host.userId))
  }

  const find = (documentId: string, id: string): PageSuggestion | undefined => {
    const state = host.client.documentState(documentId)
    return state ? pageSuggestions(state.doc).find((one) => one.id === id) : undefined
  }

  /**
   * Accept or Reject (rows 23, 24, 35, 36): plain steps on the shared state, kept in the page's
   * history so Undo takes them back (Steps 7), and read back into the studio as someone else's
   * change is. A suggestion's thread is resolved with it, where this person may.
   */
  const settle = (documentId: string, ids: readonly string[] | null, accept: boolean): void => {
    const state = host.client.documentState(documentId)
    if (!state) return
    const chosen = pageSuggestions(state.doc).filter((one) => (ids === null || ids.includes(one.id)) && maySettle(one.by, accept))
    if (chosen.length === 0) return
    const settled = new Set(chosen.map((one) => one.id))
    const tr = settleSuggestions(state.tr, settled, accept)
    if (!tr.docChanged) return
    host.client.dispatch(documentId, tr)
    host.reread(documentId)
    const document = host.read(documentId)
    const role = host.client.role()
    if (!document?.comments || role === null) return
    let resolved = false
    const comments = document.comments.map((comment) => {
      if (!comment.suggestion || !settled.has(comment.suggestion) || comment.state !== 'open') return comment
      if (!may(role, 'edit') && comment.author?.id !== host.userId) return comment
      resolved = true
      return { ...comment, state: 'resolved' as const, updatedAt: new Date().toISOString() }
    })
    if (resolved) host.writeRecords({ ...document, comments })
  }

  /** The suggestion after the caret, or before it, with the caret put at its start (rows 27, 28, 33, 34). */
  const step = (documentId: string, direction: 1 | -1): string | null => {
    const state = host.client.documentState(documentId)
    if (!state) return null
    const all = pageSuggestions(state.doc).sort((a, b) => a.from - b.from)
    const head = state.selection.head
    const target = direction === 1 ? (all.find((one) => one.from > head) ?? all[0]) : ([...all].reverse().find((one) => one.to < head) ?? all[all.length - 1])
    if (!target) return null
    host.client.dispatch(documentId, state.tr.setSelection(TextSelection.near(state.doc.resolve(target.from), 1)).scrollIntoView())
    host.follow(documentId)
    return target.id
  }

  /**
   * The first message under a suggestion (rows 25, 26): a comment on it, its thread, in the
   * comments' own collection, so its replies, its emails and the Comments tab are a comment's.
   * Its words are the suggestion's, on a detached anchor: they are not in the writing.
   */
  const startThread = (documentId: string, id: string, text: string, mentions: readonly CommentAuthor[]): void => {
    const document = host.read(documentId)
    const suggestion = find(documentId, id)
    if (!document || !suggestion || !text.trim()) return
    const quote = suggestion.removed || suggestion.added
    const now = new Date().toISOString()
    const comment: RangeComment = {
      id: crypto.randomUUID(),
      anchor: { id: crypto.randomUUID(), sectionId: suggestion.sectionId, start: 0, end: quote.length, quote, prefix: '', suffix: '', state: 'detached' },
      body: text.trim(),
      state: 'open',
      createdAt: now,
      updatedAt: now,
      author: { id: host.userId, name: host.name },
      ...(mentions.length > 0 ? { mentions: [...mentions] } : {}),
      suggestion: id,
    }
    host.writeRecords({ ...document, comments: [...(document.comments ?? []), comment] })
  }

  return {
    rewrite: (documentId, tr, suggesting) => {
      const state = host.client.documentState(documentId)
      if (!state) return null
      if (isHistoryTransaction(tr)) {
        const role = host.client.role()
        return (role !== null && may(role, 'edit')) || onlySuggestionsBy(state.doc, tr.doc, host.userId) ? tr : null
      }
      if (suggesting) return suggestTransaction(state, tr, { id: host.userId, name: host.name }, new Date().toISOString(), host.newId)
      return plainTransaction(state, tr)
    },
    plugin: (shown) => suggestionsPlugin(shown, colourOf),
    cards: (doc) => {
      let cards = byDoc.get(doc)
      if (!cards) {
        const next = pageSuggestions(doc).map((suggestion) => suggestionCard(suggestion, colourOf(suggestion.by)))
        cards = JSON.stringify(next) === JSON.stringify(lastCards) ? lastCards : next
        byDoc.set(doc, cards)
      }
      return (lastCards = cards)
    },
    live: (documentId) => ({
      // Why not, in the words the role's other greyed controls use (`roleLimits.ts`).
      settleLimit: (id, accept) => {
        if (maySettle(find(documentId, id)?.by ?? '', accept)) return null
        return roleLimit(host.client.role(), accept ? 'edit' : 'comment') ?? OWN_SUGGESTIONS_ONLY
      },
      settle: (ids, accept) => settle(documentId, ids, accept),
      atCaret: () => {
        const state = host.client.documentState(documentId)
        return state ? suggestionAtCaret(state) : null
      },
      step: (direction) => step(documentId, direction),
      startThread: (id, text, mentions) => startThread(documentId, id, text, mentions),
    }),
  }
}
