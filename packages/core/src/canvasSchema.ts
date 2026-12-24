/**
 * The manuscript SHAPE, described to the editor engine (ADR 0014, stage 1).
 *
 * Moved into `@katib/core` by S-3 (ADR 0236 §4): the project server runs ProseMirror in a
 * Worker with no DOM and must build, step and check a shared project's documents against
 * the very schema the studio's canvas uses, so the schema lives where both can import it,
 * as the subpath `@katib/core/canvasSchema`. It imports only `prosemirror-model` and
 * `textMarks.ts` and `paragraphDirection.ts`, and nothing here runs a DOM call when the module loads: every `toDOM`
 * is a function inside a data object, called only when a view renders
 * (`reference/shared-projects-grounding-2026-09-23.md` part C §3). The studio's
 * `shared/canvas/schema.ts` re-exports this file, so no studio import changed.
 *
 * Before S-3 it lived in the studio: first at `pages/editor/canvas/schema.ts`, then at
 * `shared/canvas/schema.ts` (T1-3b, ADR 0235), so the guest's page could share it.
 *
 * Until the canvas the page was N separate `<textarea>`s — one per section — and the
 * browser had no idea they were one piece of writing. This file tells ProseMirror what a
 * Katib manuscript actually IS, so the whole page becomes one real document:
 *
 *     doc      → title, section+
 *     section  → heading, paragraph+          (attrs: id, role)
 *
 * The section's `id` rides along as a node attribute, which is the whole trick: the
 * binder, the anchors, the takes and the saved file all key off that id, so none of
 * them has to change when the canvas underneath them does (ADR 0014).
 *
 * Two deliberate choices worth knowing:
 *  - `isolating` on a section. Stage 1 is the FOUNDATION only: text edits, no structural
 *    ones. Isolating stops a Backspace from quietly merging two sections into one before
 *    the code that would keep the model in step exists (stage 2).
 *  - A paragraph remembers the blank line that FOLLOWED it (`sep`). A body is stored as
 *    one string; splitting it on blank lines and joining it back must give back the very
 *    same string, so nothing a writer typed is quietly reformatted (Charter: nothing is
 *    lost). See the studio's `sync.ts`.
 */
import { paragraphSettings } from './paragraphDirection'
import { markClassName, TEXT_MARK_KINDS, type TextMarkKind } from './textMarks'
import {
  Schema,
  type DOMOutputSpec,
  type Mark,
  type MarkSpec,
  type Node as PMNode,
  type NodeSpec,
} from 'prosemirror-model'

/** The blank line between two paragraphs of a stored section body. */
export const PARAGRAPH_BREAK = '\n\n'

export type CanvasNodeName =
  | 'doc'
  | 'title'
  | 'section'
  | 'heading'
  | 'paragraph'
  | 'text'
  | 'hardBreak'

/** The seven formatting/delivery marks (ADR 0035 + addendum; ADR 0091), whose names are
 *  core's `TextMarkKind` verbatim, and the two marks of a suggestion (S-17, ADR 0236). */
export type CanvasMarkName = TextMarkKind | SuggestionMarkName

/**
 * A SUGGESTION (S-17; `reference/suggesting-mode-grounding-2026-10-16.md` part C): text a
 * person suggested adding (`insertion`) or removing (`deletion`), in a shared project, kept on
 * the page until someone who may edit accepts or rejects it. Each carries one value naming the
 * suggestion (`suggestions.ts`). They live only on the page and on the server: the rest of the
 * studio reads the text without them (`sync.ts`), and nothing pasted becomes one, so neither
 * mark has a `parseDOM`.
 */
export type SuggestionMarkName = 'insertion' | 'deletion'

/**
 * Read a node attribute as a string. ProseMirror types attributes as `any`, so every
 * read goes through here and comes back as something the compiler can trust.
 */
export function attrString(node: PMNode, key: string): string {
  const value = (node.attrs as Record<string, unknown>)[key]
  return typeof value === 'string' ? value : ''
}

/** Whether a mark is a suggestion's (S-17): `insertion` or `deletion`. */
export function isSuggestionMark(mark: Mark): boolean {
  return mark.type.name === 'insertion' || mark.type.name === 'deletion'
}

/** Whether a node carries a suggestion (S-17): one of its marks, or a paragraph's `split` or `join`. */
export function holdsSuggestion(node: PMNode): boolean {
  return Boolean(node.attrs.split || node.attrs.join) || node.marks.some(isSuggestionMark)
}

/** Whether an inline node is suggested text (S-17): on the page, not yet in the writing. */
export function isSuggested(node: PMNode): boolean {
  return node.marks.some((mark) => mark.type.name === 'insertion')
}

/** The characters of the writing the boundary after a paragraph stands for: its blank line,
 *  or none while it is a suggested new paragraph (S-17). */
export function boundaryLength(block: PMNode): number {
  return attrString(block, 'split') ? 0 : (attrString(block, 'sep') || PARAGRAPH_BREAK).length
}

/** The writing's length in a block up to `inner`, a position inside it, suggested text left out. */
export function writtenLength(block: PMNode, inner = block.content.size): number {
  let length = inner
  block.forEach((child, at) => {
    if (at < inner && isSuggested(child)) length -= Math.min(child.nodeSize, inner - at)
  })
  return length
}

/** The position inside a block of an offset in its writing: past the suggested text before it,
 *  and past suggested text standing at it too when `after`. */
export function innerOf(block: PMNode, offset: number, after = false): number {
  let inner = offset
  block.forEach((child, at) => {
    if ((at < inner || (after && at === inner)) && isSuggested(child)) inner += child.nodeSize
  })
  return inner
}

const nodes: Record<CanvasNodeName, NodeSpec> = {
  doc: { content: 'title section+' },

  /**
   * The document's own title — the editable first line of the manuscript (the same
   * Notion/Bear model the textarea canvas uses), in the display serif.
   */
  title: {
    content: 'inline*',
    defining: true,
    toDOM: (): DOMOutputSpec => ['h1', { class: 'pc-title', dir: 'auto' }, 0],
  },

  section: {
    content: 'heading paragraph+',
    attrs: { id: { default: '' }, role: { default: '' } },
    defining: true,
    // Stage 1 is text edits only — see the file comment.
    isolating: true,
    toDOM: (node): DOMOutputSpec => {
      const role = attrString(node, 'role')
      const attrs: Record<string, string> = {
        class: 'pc-section',
        'data-section-id': attrString(node, 'id'),
      }
      if (role) attrs['data-role'] = role
      return ['section', attrs, 0]
    },
  },

  /**
   * The writer's section title, rendered as the manuscript's scene-marker heading: the
   * role marker (HOOK, COLD OPEN) and the title share ONE line.
   *
   * The marker is non-editable ornament, so it sits OUTSIDE the content hole — the
   * editable text lives in `.pc-heading-text` and the engine never sees the marker as
   * part of the document. It is display-only as a VALUE: `role` is the real attribute
   * (on the section), `marker` is just the label resolved from it at build time.
   *
   * It is a `<button>` rather than a `<span>` since N1: the word that says what a beat
   * IS is exactly what a writer reaches for to change it, and before this it did
   * nothing at all (QA 8). Pressing it takes them to the Inspector's Role select — the
   * one home a role has (ADR 0013) — through the plugin's own mousedown handler in
   * `chrome.ts`, since a node's `toDOM` has nowhere to hang a listener. `tabindex="-1"`
   * keeps it off the Tab path THROUGH the manuscript, the same posture the section tool
   * row's chips take: it is furniture beside the writing, reachable by pointer, and its
   * keyboard route is the Inspector row it opens.
   */
  heading: {
    content: 'inline*',
    attrs: { marker: { default: '' } },
    defining: true,
    toDOM: (node): DOMOutputSpec => {
      const text: DOMOutputSpec = ['span', { class: 'pc-heading-text', dir: 'auto' }, 0]
      const marker = attrString(node, 'marker')
      if (!marker) return ['h2', { class: 'pc-heading' }, text]
      return [
        'h2',
        { class: 'pc-heading' },
        [
          'button',
          {
            type: 'button',
            class: 'pc-marker',
            contenteditable: 'false',
            tabindex: '-1',
            title: `${marker} — change this section's role`,
            'aria-label': `${marker} — change this section's role`,
          },
          marker,
        ],
        text,
      ]
    },
  },

  /**
   * One paragraph of body prose. `sep` is the exact blank run that followed it, and
   * `dir` is the writer's own text direction for it (ADR 0175) — `''` means they have
   * not said, which renders as `dir="auto"`, the browser's first-strong-character rule
   * and the default every surveyed product ships. `lang` is which Arabic the writer says it
   * is in and `unchecked` is "Do not check" (ADR 0257 VD-18).
   *
   * All ride as node attributes, which ProseMirror carries through an edit, a split inside the
   * words and a join. Enter at a paragraph's end is `keymap.ts`'s. A copy and a paste go through
   * the DOM, so they need the rule below. It reads only what `toDOM` writes, so a paragraph from
   * another page or program sets nothing here; and `lang` goes out in the copy for the program
   * that takes it, where the page itself draws its own over it (`passageLanguage.ts`), so what
   * comes back is read from `data-lang`. `definingForContent` keeps a paragraph's settings
   * when it lands in an empty one; pasted into words that stand already, it takes theirs.
   */
  paragraph: {
    content: 'inline*',
    // `split` and `join` (S-17): the value of a suggestion that the blank line after this
    // paragraph be added, or taken away. A boundary is not a character a mark can sit on.
    attrs: { sep: { default: PARAGRAPH_BREAK }, dir: { default: '' }, lang: { default: '' }, unchecked: { default: false }, split: { default: '' }, join: { default: '' } },
    definingForContent: true,
    parseDOM: [{ tag: 'p.pc-para', getAttrs: ({ dir, dataset }: { dir: string; dataset: { lang?: string; unchecked?: string } }) => paragraphSettings({ dir, lang: dataset.lang, unchecked: dataset.unchecked === '' }) }],
    toDOM: (node): DOMOutputSpec => {
      const lang = attrString(node, 'lang')
      return [
        'p',
        {
          class: 'pc-para',
          dir: attrString(node, 'dir') || 'auto',
          ...(lang && { lang, 'data-lang': lang }),
          ...(node.attrs.unchecked ? { 'data-unchecked': '' } : {}),
        },
        0,
      ]
    },
  },

  text: { group: 'inline' },

  /**
   * ⇧⏎ — a line break INSIDE a paragraph (ADR 0036 §4).
   *
   * The standard second key in Word, Google Docs, Scrivener and Ulysses, and the answer
   * to "every Enter starts a new piece": the canvas offered the paragraph break and
   * nothing else. Enter's own behaviour is untouched and every refusal in `keymap.ts`
   * still stands — this adds a key, not a change to one.
   *
   * It serializes to a single `\n` inside the paragraph's stored string, which needs no
   * change to the storage at all: `splitBody` has always cut on `\n{2,}`, so two or more
   * newlines are a paragraph boundary and a lone one has always been ordinary text. A
   * blank line still means paragraph, and the round trip is still byte-identical.
   */
  hardBreak: {
    inline: true,
    group: 'inline',
    selectable: false,
    // Nothing may be inferred about it from the DOM: `pc-break` exists so that a paste
    // of somebody else's <br> and a break the writer typed are the same node.
    parseDOM: [{ tag: 'br' }],
    toDOM: (): DOMOutputSpec => ['br', { class: 'pc-break' }],
  },
}

/**
 * THE FIVE MARKS (ADR 0035). Each renders as the semantic element where there is one,
 * so a copy out of the canvas lands in another application as what it was, and the two
 * valued kinds carry the same class name every other surface in the studio uses —
 * `marks.css`, the handed-off HTML page, the prompter lens — so "Yellow" means one
 * thing everywhere.
 *
 * ── `inclusive` IS LEFT AT ITS DEFAULT (true), AND THAT IS A CORRECTION ────────
 *
 * N7 shipped `inclusive: false` on all five with the justification that typing at the
 * very end of a bold run continues in plain text "exactly as it does in Docs and Word."
 * No source says so: no Docs, Word or Pages help page says what a run does at its end.
 * The engines do say it, the other way: ProseMirror's `inclusive` defaults to true, and
 * Apple's text system gives the next letter the attributes of the one before it
 * (`reference/patterns/typing-at-the-edge-of-formatted-text.md`, PM1 and AP1; ADR 0245
 * §1). The setting also broke the thing the owner reported in F5: with `inclusive: false`
 * you can press B at a caret and get exactly ONE bold character.
 *
 * The mechanism, verified against the pinned libraries rather than assumed, because it
 * is not obvious from either one's documentation:
 *
 *   · `Transaction.addStep` sets `storedMarks` back to null (prosemirror-state 1.4.4),
 *     so a pending mark survives exactly one insertion.
 *   · The character after that takes its marks from `ResolvedPos.marks()`, which with
 *     `inclusive: false` DROPS any mark not also carried by the node after the caret
 *     (prosemirror-model 1.25.11) — so character two arrives plain.
 *
 * `inclusive: false` is ProseMirror's setting for a LINK mark, where text typed after a
 * link must not join it. ADR 0035 excludes links, so nothing here wants it. Turning a
 * mark off at the caret still splits a run correctly — `removeStoredMark` writes an
 * EMPTY stored set, and the plain character it produces then carries the caret forward.
 */
function markSpec(kind: TextMarkKind, tag: string, valued: boolean): MarkSpec {
  return {
    attrs: valued ? { value: { default: '' } } : {},
    parseDOM: [{ tag }],
    toDOM: (mark): DOMOutputSpec => {
      const value = typeof mark.attrs.value === 'string' ? mark.attrs.value : ''
      const className = markClassName(
        value ? { kind, start: 0, end: 0, value } : { kind, start: 0, end: 0 },
      )
      return [tag, { class: className }, 0]
    },
  }
}

const marks: Record<CanvasMarkName, MarkSpec> = {
  bold: markSpec('bold', 'strong', false),
  italic: markSpec('italic', 'em', false),
  underline: markSpec('underline', 'u', false),
  strikethrough: markSpec('strikethrough', 's', false),
  // No dedicated HTML element means "vocal stress" (`markSemanticTag` returns `null` for
  // it too, core's own `textMarks.ts`), so it draws as a plain `<span>` — the same tag
  // `color` uses below for the same reason (ADR 0091).
  emphasis: markSpec('emphasis', 'span', false),
  highlight: markSpec('highlight', 'mark', true),
  color: markSpec('color', 'span', true),
  insertion: { attrs: { value: { default: '' } }, inclusive: false, toDOM: (): DOMOutputSpec => ['ins', { class: 'pc-ins' }, 0] },
  deletion: { attrs: { value: { default: '' } }, inclusive: false, toDOM: (): DOMOutputSpec => ['del', { class: 'pc-del' }, 0] },
}

/** The formatting marks in the one declared order — the bar's order and the Format menu's; a suggestion's marks are not formatting. */
export const CANVAS_MARK_NAMES: readonly TextMarkKind[] = TEXT_MARK_KINDS

/**
 * The one schema the canvas uses.
 *
 * It carried `never` for marks from stage 1 until N7, with the reason written here: the
 * manuscript model stores plain strings, so bold and italic had nowhere to be saved, and
 * the Charter forbids offering something the file cannot keep. ADR 0035 gave them
 * somewhere — a parallel span array over an UNMODIFIED plain string, the substrate
 * comments and exact source links have used since ADR 0019 — so the refusal is closed by
 * a decision rather than relaxed. `Section.body` is still one plain string, and Find,
 * Replace, the concordance and every count still read exactly what they always read.
 */
export const canvasSchema = new Schema<CanvasNodeName, CanvasMarkName>({ nodes, marks })

// ---------------------------------------------------------------------------
// The schema's version, and the upgrade of what was stored under an older one (G-1; ADR 0240
// §1, D-1). ProseMirror's own guidance: "store schema versions with your documents, and
// automatically upgrade them as they are read" (Marijn Haverbeke, discuss.prosemirror.net
// thread 321). A shared project's checkpoints and steps on the server, its history snapshots
// and each device's copy carry the version they were written at, and are read through
// `upgradeCanvasJSON`.
// ---------------------------------------------------------------------------

/**
 * The version of `nodes` and `marks` above. Raised with any change to them, together with
 * `SHARED_PROJECT_PROTOCOL` (`sharedProject/frames.ts`); `sharedProject/protocol.test.ts`
 * fails until both are. A change that only adds nodes, marks or attributes with defaults reads
 * every older document as it is (ProseMirror fills a missing attribute from its `default`), so
 * its upgrade below is the identity.
 */
export const CANVAS_SCHEMA_VERSION = 3

/** One version's upgrade from the version before it, over JSON: each node, and each mark. */
export interface CanvasUpgrade {
  /** One node, as `Node.toJSON()` gives it; its content is upgraded after it. */
  readonly node?: (json: Record<string, unknown>) => Record<string, unknown>
  /** One mark, on a text node or in a step that adds or removes it. */
  readonly mark?: (json: Record<string, unknown>) => Record<string, unknown>
}

/** Each version's upgrade, by the version it reaches: `2` takes version-1 JSON to version 2.
 *  Version 2 (S-17) only added the two suggestion marks and the paragraph's `split` and `join`,
 *  with defaults, so its upgrade is the identity; version 3 (VD-18) the paragraph's `lang` and
 *  `unchecked`, the same way. */
const CANVAS_UPGRADES: Readonly<Record<number, CanvasUpgrade>> = { 2: {}, 3: {} }

function isJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function upgradeMark(upgrade: CanvasUpgrade, json: unknown): unknown {
  return isJsonObject(json) && upgrade.mark ? upgrade.mark(json) : json
}

function upgradeNode(upgrade: CanvasUpgrade, json: unknown): unknown {
  if (!isJsonObject(json) || typeof json.type !== 'string') return json
  const node = upgrade.node ? upgrade.node(json) : json
  const out: Record<string, unknown> = { ...node }
  if (Array.isArray(node.content)) out.content = node.content.map((child: unknown) => upgradeNode(upgrade, child))
  if (Array.isArray(node.marks)) out.marks = node.marks.map((mark: unknown) => upgradeMark(upgrade, mark))
  return out
}

/** A document's JSON or a step's (`Step.toJSON()`: a slice's nodes, a mark added or removed). */
function upgradeOne(upgrade: CanvasUpgrade, json: unknown): unknown {
  if (!isJsonObject(json) || typeof json.stepType !== 'string') return upgradeNode(upgrade, json)
  const out: Record<string, unknown> = { ...json }
  const slice = json.slice
  if (isJsonObject(slice) && Array.isArray(slice.content)) {
    out.slice = { ...slice, content: slice.content.map((node: unknown) => upgradeNode(upgrade, node)) }
  }
  if ('mark' in json) out.mark = upgradeMark(upgrade, json.mark)
  return out
}

/**
 * `json` (a document or a step) written at version `from`, brought to version `to` through
 * `upgrades`, one version at a time. At `to` itself it is the very value given. A version above
 * `to`, or one that is not a version, throws: this code cannot read what a newer one wrote.
 * `upgradeCanvasJSON` is this over the schema's own chain; the tests give one of their own.
 */
export function upgradeCanvasJSONThrough(
  json: unknown,
  from: number,
  to: number,
  upgrades: Readonly<Record<number, CanvasUpgrade>>,
): unknown {
  if (!Number.isSafeInteger(from) || from < 1) throw new RangeError(`Not a canvas schema version: ${String(from)}`)
  if (from > to) throw new RangeError(`Written at canvas schema ${from}, newer than this code's ${to}`)
  let upgraded = json
  for (let version = from + 1; version <= to; version += 1) {
    const upgrade = upgrades[version]
    if (!upgrade) throw new RangeError(`No upgrade to canvas schema ${version}`)
    upgraded = upgradeOne(upgrade, upgraded)
  }
  return upgraded
}

/** A document's or a step's JSON written at canvas schema `from`, as this schema reads it. */
export function upgradeCanvasJSON(json: unknown, from: number): unknown {
  return upgradeCanvasJSONThrough(json, from, CANVAS_SCHEMA_VERSION, CANVAS_UPGRADES)
}

/** What code that stores canvas JSON reads it back with: the version it writes, and the
 *  upgrade from an older one. The server's project object and the client's device copy take
 *  this one; a test gives a test schema's own. */
export interface CanvasVersioning {
  readonly version: number
  readonly upgrade: (json: unknown, from: number) => unknown
}

export const CANVAS_VERSIONING: CanvasVersioning = { version: CANVAS_SCHEMA_VERSION, upgrade: upgradeCanvasJSON }
