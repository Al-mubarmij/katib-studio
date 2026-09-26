/**
 * EVERY PASSAGE ON THE PAGE SAYS WHICH LANGUAGE IT IS IN (WCAG 2.2 SC 3.1.2; ADR 0240 §5).
 *
 * The canvas has always drawn each paragraph `dir="auto"`, so an Arabic paragraph runs
 * right to left on an English page. Direction is what a reader sees. A screen reader
 * picks its pronunciation from `lang`, and the page said `lang` once, on `<html>`, so
 * an Arabic paragraph was read out with English phonetics. This plugin draws `lang` on
 * the title and on each paragraph whose script differs from what it inherits, by core's
 * one rule, `languageOfText` (ADR 0164): the same rule the hand-off page and every other
 * surface of the studio use.
 *
 * DRAWN, NEVER STORED. The mark is a decoration: nothing enters the document, the undo
 * history, the clipboard (decorations are not serialised) or the wire of a shared
 * project, and the schema is unchanged. The fact is already in the text; a stored value
 * would be a second copy of it.
 *
 * WHERE EACH MARK SITS.
 *  · The title and each paragraph: a node decoration, so `<h1>` and `<p>` carry `lang`.
 *  · A section heading: an inline decoration over its TEXT only. The heading's `<h2>`
 *    also holds the role's word, which says its own language (`headingLine.ts`, ADR 0243
 *    §2) and must not take the title's: an English role beside an Arabic title stays
 *    English, and an Arabic role beside an English title stays Arabic.
 *
 * WHAT IT COSTS PER KEYSTROKE (ADR 0153). The set is built once, over the whole page,
 * when the page opens. After that a transaction re-reads only the textblocks its steps
 * touched (each step map's changed ranges, carried into the final document) and maps
 * every other mark unchanged. `arabicLetterCounts` underneath is cached by content.
 *
 * WHAT IT INHERITS. The page's language, read first from `<html lang>` and then, once the
 * view exists, from the nearest `[lang]` around the editor (`view.dom.closest`). When the
 * two differ, the plugin rebuilds once for the nearer one.
 */
import { type Node as PMNode } from 'prosemirror-model'
import { Plugin, PluginKey, type Transaction } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'
import { languageOfText } from '@katib/core'

interface PassageLanguageState {
  /** The language every mark below was decided against. */
  inherited: string
  set: DecorationSet
}

export const passageLanguageKey = new PluginKey<PassageLanguageState>('passageLanguage')

/** The spec every mark carries, so a test can ask the set what it holds. */
export interface PassageLanguageSpec {
  passageLanguage: string
}

function pageLanguage(): string {
  return typeof document === 'undefined' ? '' : document.documentElement.lang
}

/** The mark one textblock needs at `pos`, or none. */
function marksFor(block: PMNode, pos: number, inherited: string): Decoration[] {
  const lang = languageOfText(block.textContent, inherited)
  if (!lang) return []
  const spec: PassageLanguageSpec = { passageLanguage: lang }
  if (block.type.name === 'heading') {
    return [Decoration.inline(pos + 1, pos + 1 + block.content.size, { lang }, spec)]
  }
  return [Decoration.node(pos, pos + block.nodeSize, { lang }, spec)]
}

/** The whole page's marks: once, when the page opens or what it inherits changes. */
function buildAll(doc: PMNode, inherited: string): DecorationSet {
  const decorations: Decoration[] = []
  doc.descendants((node, pos) => {
    if (!node.isTextblock) return true
    decorations.push(...marksFor(node, pos, inherited))
    return false
  })
  return DecorationSet.create(doc, decorations)
}

/**
 * The textblocks a transaction's steps touched, in the final document, each once. A
 * range is widened by one position either side so a change exactly at a block's edge (a
 * join, a split) reaches the block on each side of it.
 */
export function touchedTextblocks(tr: Transaction): { node: PMNode; pos: number }[] {
  const { doc, mapping } = tr
  const size = doc.content.size
  const found = new Map<number, PMNode>()
  mapping.maps.forEach((map, index) => {
    const after = mapping.slice(index + 1)
    map.forEach((_oldStart, _oldEnd, newStart, newEnd) => {
      const from = Math.max(0, after.map(newStart, -1) - 1)
      const to = Math.min(size, after.map(newEnd, 1) + 1)
      doc.nodesBetween(from, Math.max(from, to), (node, pos) => {
        if (!node.isTextblock) return true
        found.set(pos, node)
        return false
      })
    })
  })
  return [...found].map(([pos, node]) => ({ node, pos }))
}

function applyTransaction(tr: Transaction, value: PassageLanguageState): PassageLanguageState {
  const asked = tr.getMeta(passageLanguageKey) as string | undefined
  const inherited = asked ?? value.inherited
  if (inherited !== value.inherited) return { inherited, set: buildAll(tr.doc, inherited) }
  if (!tr.docChanged) return value
  let set = value.set.map(tr.mapping, tr.doc)
  const touched = touchedTextblocks(tr)
  if (touched.length === 0) return { inherited, set }
  const stale: Decoration[] = []
  const fresh: Decoration[] = []
  for (const { node, pos } of touched) {
    const end = pos + node.nodeSize
    // `find` also returns marks that only TOUCH the range; a neighbour's mark ends
    // exactly where this block starts, so only a real overlap is this block's.
    for (const mark of set.find(pos, end)) if (mark.from < end && mark.to > pos) stale.push(mark)
    fresh.push(...marksFor(node, pos, inherited))
  }
  set = set.remove(stale).add(tr.doc, fresh)
  return { inherited, set }
}

export function passageLanguagePlugin(): Plugin<PassageLanguageState> {
  return new Plugin<PassageLanguageState>({
    key: passageLanguageKey,
    state: {
      init: (_config, state) => {
        const inherited = pageLanguage()
        return { inherited, set: buildAll(state.doc, inherited) }
      },
      apply: (tr, value) => applyTransaction(tr, value),
    },
    props: {
      decorations: (state) => passageLanguageKey.getState(state)?.set ?? null,
    },
    view: (view) => {
      // The nearer `[lang]` wins over `<html lang>`. Asked for on the next microtask:
      // the page's own `dispatchTransaction` is not wired until the view is built.
      const nearest = view.dom.closest('[lang]')?.getAttribute('lang') ?? ''
      if (nearest !== passageLanguageKey.getState(view.state)?.inherited) {
        queueMicrotask(() => {
          if (view.isDestroyed) return
          view.dispatch(view.state.tr.setMeta(passageLanguageKey, nearest).setMeta('addToHistory', false))
        })
      }
      return {}
    },
  })
}
