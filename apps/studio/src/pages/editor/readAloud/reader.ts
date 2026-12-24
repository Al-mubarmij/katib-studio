/**
 * READ ALOUD'S READER (VD-7, ADR 0257): the page, the browser's speech engine, and the place
 * between them. No React here; `useReadAloud.ts` holds one while the controls are up.
 *
 * ONE STRETCH AT A TIME. Each stretch (`@katib/core`'s `spokenText.ts`: at most a sentence, in one
 * language) is cut from the page as it stands when the one before it ends, so a word changed
 * further on is never read as it was, and no engine is given enough to cut it off.
 *
 * PAUSE STOPS THE VOICE AND KEEPS THE WORD. The engine belongs to the whole browser: held in its
 * own pause it is held for every tab, and in Chromium a `cancel()` with nothing of this tab's to
 * stop silences another tab (measured 2026-12-23). So the reader cancels only its own live
 * speech, and Play speaks again from the word it stopped at.
 *
 * THE MARK IS DRAWN, NOT WRITTEN: the browser's custom highlight over the word, or a decoration
 * where there is none, from a plugin put on the view while the controls are up. No transaction,
 * so nothing to undo, nothing unsaved and nothing sent to anyone in a shared project.
 *
 * AN EDIT, as `reference/patterns/hearing-the-writing-read-aloud.md` states it: outside the words
 * being said they are followed to where they now stand; inside them the voice stops at once and
 * the place becomes the start of that sentence.
 */
import {
  pointAfterEdit,
  rangeAfterEdit,
  spokenStretches,
  spokenWordAt,
  stretchFrom,
  writtenRangeOf,
  type PassageLanguage,
  type SpokenField,
  type SpokenOptions,
  type SpokenStretch,
  type StudioDocument,
  type WrittenRange,
} from '@katib/core'
import type { Node as PMNode } from 'prosemirror-model'
import { Plugin } from 'prosemirror-state'
import { Decoration, DecorationSet, type EditorView } from 'prosemirror-view'
import { matchRanges, type CanvasMatch } from '../canvas/find'
import { snapshotProse, type CanvasSnapshotSection } from '../canvas/sync'
import { bodyOffsetAt } from '../canvas/useProseCanvas'
import { chosenVoice, type ReadAloudSettings } from './voices'

/** The highlight's name in `readAloud.css`, and the decoration's class beside it. */
export const HIGHLIGHT = 'read-aloud'
const DECORATION = 'pc-read-aloud'

/** How long a voice may say nothing of its words before its sentence is marked instead. */
const WORDLESS_MS = 1500
/** How long before a voice that has not started is taken to be waiting for a press. */
const UNSTARTED_MS = 2500
/** How long the browser has to list its voices before there are taken to be none. */
const VOICES_MS = 2500

export interface ReaderState {
  /** The browser has said which voices it has. */
  ready: boolean
  playing: boolean
  /** Something here can be read with a voice on this device. */
  canRead: boolean
  canGoBack: boolean
  canGoOn: boolean
  /** The languages of the writing, in the order they come. */
  languages: readonly PassageLanguage[]
  /** Those of them with no voice on this device. */
  missing: readonly PassageLanguage[]
  /** The device's voice failed the last time it was asked. */
  failed: boolean
}

export const NOT_YET: ReaderState = {
  ready: false,
  playing: false,
  canRead: false,
  canGoBack: false,
  canGoOn: false,
  languages: [],
  missing: [],
  failed: false,
}

export interface ReaderOptions {
  view: EditorView
  settings: ReadAloudSettings
  /** A Format whose headings are words to read, not cues to a presenter. */
  titles: boolean
  speakAs?: SpokenOptions['speakAs']
  /** Which Arabic the script is in, where the writer said (ADR 0257 VD-18). */
  variety: () => string | undefined
  /** Start at the first words on screen where the caret is not. */
  fromScreen: boolean
  /** The part of the window the writing shows in. */
  room: () => { top: number; bottom: number }
  onState: (state: ReaderState) => void
  /** The page went away. */
  onGone: () => void
}

interface Point {
  sectionId: string
  field: SpokenField
  at: number
}

interface Place extends Point {
  /** The sentence the place is in, where the voice goes back to after a change to it. */
  sentence: WrittenRange
  /** The sections after it, for a place whose section is removed. */
  after: readonly string[]
}

interface Live {
  stretch: SpokenStretch
  /** Held here because an engine may drop, and never end, an utterance nothing else holds. */
  saying: SpeechSynthesisUtterance
  started: boolean
  words: number
  timers: number[]
}

const FIELDS: readonly SpokenField[] = ['title', 'body']
const highlights = (): HighlightRegistry | null => (typeof Highlight === 'function' && CSS.highlights) || null

export class Reader {
  private readonly options: ReaderOptions
  private readonly plugin: Plugin
  private readonly channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('katib-read-aloud') : null
  private readonly snapshots = new WeakMap<PMNode, CanvasSnapshotSection[]>()
  private readonly wordless = new Set<string>()
  private settings: ReadAloudSettings
  private voices: SpeechSynthesisVoice[] = []
  private ready = false
  private failed = false
  private live: Live | null = null
  private place: Place | null = null
  /** The end was reached, so Play starts over from the caret. */
  private ended = false
  /** Where the caret was when the voice stopped, to tell whether the writer moved it since. */
  private caretThen: Point | null = null
  private marked: CanvasMatch | null = null
  private closed = false
  private timers: number[] = []
  private refreshing = 0

  constructor(options: ReaderOptions) {
    this.options = options
    this.settings = options.settings
    this.plugin = new Plugin({
      props: { decorations: (state) => (highlights() ? null : this.decorations(state.doc)) },
      view: () => ({
        update: (view, before) => this.pageChanged(before.doc, view.state.doc),
        destroy: () =>
          queueMicrotask(() => {
            if (options.view.isDestroyed && !this.closed) options.onGone()
          }),
      }),
    })
    const { view } = options
    view.setProps({ plugins: [...(view.props.plugins ?? []), this.plugin] })
    if (this.channel) this.channel.onmessage = () => this.pause()
    window.addEventListener('pagehide', this.pause)
    document.addEventListener('visibilitychange', this.backOnScreen)
    speechSynthesis.addEventListener('voiceschanged', this.listVoices)
    this.timers.push(window.setTimeout(() => this.voicesListed(), VOICES_MS))
    this.listVoices()
  }

  close(): void {
    if (this.closed) return
    this.closed = true
    this.silence()
    this.mark(null)
    for (const timer of [...this.timers, this.refreshing]) window.clearTimeout(timer)
    this.channel?.close()
    window.removeEventListener('pagehide', this.pause)
    document.removeEventListener('visibilitychange', this.backOnScreen)
    speechSynthesis.removeEventListener('voiceschanged', this.listVoices)
    const { view } = this.options
    if (!view.isDestroyed) view.setProps({ plugins: (view.props.plugins ?? []).filter((plugin) => plugin !== this.plugin) })
  }

  /* ---- What the controls do ------------------------------------------------------------- */

  play = (): void => {
    if (this.live || !this.ready) return
    this.failed = false
    const from = this.whereToPlay()
    const next = from && this.stretchAt(from)
    if (next) this.speak(next, true)
    else this.tell()
  }

  pause = (): void => {
    if (!this.live) return
    this.silence()
    this.caretThen = this.caret()
    this.tell()
  }

  /** To the start of this section, or of the one before (−1); to the next (1). */
  go = (by: -1 | 1): void => {
    const head = this.sectionHead(by)
    if (!head) return
    const playing = this.live !== null
    this.silence()
    this.failed = false
    this.takePlace(head)
    this.caretThen = this.caret()
    if (playing) this.speak(head, true)
    else {
      this.mark(this.firstWord(head), true)
      this.tell()
    }
  }

  set(settings: ReadAloudSettings): void {
    if (settings === this.settings) return
    this.settings = settings
    if (this.live && this.place) {
      const again = this.stretchAt(this.place)
      this.silence()
      if (again) {
        this.speak(again)
        return
      }
    }
    this.tell()
  }

  /* ---- The voice ------------------------------------------------------------------------ */

  private speak(stretch: SpokenStretch, shown = false): void {
    const voice = this.voiceOf(stretch.language, stretch.variety)
    if (!voice) return
    const saying = new SpeechSynthesisUtterance(stretch.text)
    const live: Live = { stretch, saying, started: false, words: 0, timers: [] }
    this.live = live
    this.ended = false
    this.takePlace(stretch)
    if (shown) this.follow(writtenRangeOf(stretch), stretch)
    saying.voice = voice
    saying.lang = voice.lang
    saying.rate = this.settings.speed
    const markAll = () => {
      if (this.live === live && live.words === 0) this.mark({ ...this.ownerOf(live.stretch), ...writtenRangeOf(live.stretch) })
    }
    saying.onstart = () => {
      if (this.live !== live) return
      live.started = true
      if (this.wordless.has(voice.voiceURI)) markAll()
      else live.timers.push(window.setTimeout(markAll, WORDLESS_MS))
    }
    saying.onboundary = (event) => {
      if (this.live !== live || (event.name && event.name !== 'word')) return
      const word = spokenWordAt(live.stretch, event.charIndex, event.charLength)
      if (!word) return
      live.words += 1
      if (this.place) this.place.at = word.start
      this.mark({ ...this.ownerOf(live.stretch), ...word })
    }
    saying.onend = () => {
      if (this.live !== live) return
      if (live.words === 0 && live.stretch.text.includes(' ')) this.wordless.add(voice.voiceURI)
      const next = this.stretchAt({ ...this.ownerOf(live.stretch), at: writtenRangeOf(live.stretch).end })
      this.letGo()
      if (next) {
        this.speak(next)
        return
      }
      this.ended = true
      this.mark(null)
      this.tell()
    }
    saying.onerror = (event) => {
      if (this.live !== live) return
      this.letGo()
      this.caretThen = this.caret()
      // Stopped by the device or another page: paused. Anything else and this voice cannot say it.
      this.failed = !['interrupted', 'canceled', 'not-allowed'].includes(event.error)
      this.tell()
    }
    // Safari takes speech asked for outside a press and never starts it, so Play is given back.
    live.timers.push(
      window.setTimeout(() => {
        if (this.live === live && !live.started && !speechSynthesis.pending) this.pause()
      }, UNSTARTED_MS),
    )
    this.channel?.postMessage('reading')
    speechSynthesis.speak(saying)
    this.tell()
  }

  private letGo(): void {
    for (const timer of this.live?.timers ?? []) window.clearTimeout(timer)
    this.live = null
  }

  /** Stop this tab's own speech, and only that. */
  private silence(): void {
    if (!this.live) return
    this.letGo()
    speechSynthesis.cancel()
  }

  /** A phone that locked its screen may have stopped the voice and told nobody. */
  private readonly backOnScreen = (): void => {
    if (document.visibilityState === 'visible' && this.live?.started && !speechSynthesis.speaking) this.pause()
  }

  private readonly listVoices = (): void => {
    this.voices = speechSynthesis.getVoices()
    if (this.voices.length > 0) this.voicesListed()
  }

  private voicesListed(): void {
    if (this.ready) {
      this.tell()
      return
    }
    this.ready = true
    this.play()
  }

  /** `variety` is the passage's own; without one it is in the script's. */
  voiceOf(language: PassageLanguage, variety = this.options.variety()): SpeechSynthesisVoice | null {
    return chosenVoice(this.voices, language, this.settings, variety)
  }

  allVoices(): readonly SpeechSynthesisVoice[] {
    return this.voices
  }

  /* ---- The place ------------------------------------------------------------------------ */

  private sections(doc: PMNode = this.options.view.state.doc): CanvasSnapshotSection[] {
    let sections = this.snapshots.get(doc)
    if (!sections) {
      sections = snapshotProse(doc).sections
      this.snapshots.set(doc, sections)
    }
    return sections
  }

  private stretches(): SpokenStretch[] {
    const writing = { sections: this.sections() } as unknown as StudioDocument
    return spokenStretches(writing, { titles: this.options.titles, speakAs: this.options.speakAs })
  }

  private readable(): SpokenStretch[] {
    return this.stretches().filter((stretch) => this.voiceOf(stretch.language) !== null)
  }

  private ownerOf(stretch: SpokenStretch): { sectionId: string; field: SpokenField } {
    return { sectionId: stretch.sectionId, field: stretch.field }
  }

  /** What to say from a point on, or null when nothing readable is left. */
  private stretchAt(point: Point): SpokenStretch | null {
    const order = this.sections().map((section) => section.id)
    let from = order.indexOf(point.sectionId)
    let gone = false
    if (from < 0) {
      gone = true
      from = order.indexOf(this.place?.after.find((id) => order.includes(id)) ?? '')
      if (from < 0) return null
    }
    for (const stretch of this.readable()) {
      const at = order.indexOf(stretch.sectionId)
      if (at < from) continue
      if (at > from || gone) return stretch
      const field = FIELDS.indexOf(stretch.field) - FIELDS.indexOf(point.field)
      if (field < 0) continue
      const rest = field > 0 ? stretch : stretchFrom(stretch, point.at)
      if (rest) return rest
    }
    return null
  }

  private takePlace(stretch: SpokenStretch): void {
    const ids = this.sections().map((section) => section.id)
    const range = writtenRangeOf(stretch)
    this.place = {
      ...this.ownerOf(stretch),
      at: range.start,
      sentence: { start: stretch.sentenceStart, end: range.end },
      after: ids.slice(ids.indexOf(stretch.sectionId) + 1),
    }
  }

  private whereToPlay(): Point | null {
    const caret = this.caret()
    const place = this.ended ? null : this.place
    if (!place) return this.startingPoint(caret)
    const then = this.caretThen
    const moved = caret && !(then && then.sectionId === caret.sectionId && then.field === caret.field && then.at === caret.at)
    if (!moved) return place
    if (caret.sectionId === place.sectionId && caret.field === place.field && caret.at >= place.sentence.start && caret.at <= place.sentence.end) return place
    // The caret is somewhere else now: the sentence it is in, from its start.
    const there = this.readable().find((stretch) => {
      const range = writtenRangeOf(stretch)
      return stretch.sectionId === caret.sectionId && stretch.field === caret.field && caret.at >= range.start && caret.at <= range.end
    })
    return there ? { ...this.ownerOf(there), at: there.sentenceStart } : this.startingPoint(caret)
  }

  /** The caret or the selection's start; on a phone, the first words on screen when that is not. */
  private startingPoint(caret: Point | null): Point | null {
    const first = this.readable()[0]
    if (!first) return null
    const top: Point = { ...this.ownerOf(first), at: 0 }
    if (this.options.fromScreen && !(caret && this.onScreen(this.boxOf({ ...caret, start: caret.at, end: caret.at + 1 })))) {
      const room = this.options.room()
      for (const stretch of this.readable()) {
        const { start } = writtenRangeOf(stretch)
        const box = this.boxOf({ ...this.ownerOf(stretch), start, end: start + 1 })
        if (box && box.top >= room.top) return { ...this.ownerOf(stretch), at: start }
      }
      return top
    }
    return caret && this.stretchAt(caret) ? caret : top
  }

  /** The caret, or a selection's start, in the writing's own offsets; null in the title. */
  private caret(): Point | null {
    const { state } = this.options.view
    const { $from } = state.selection
    const body = bodyOffsetAt(state, $from.pos)
    if (body) return { sectionId: body.sectionId, field: 'body', at: body.offset }
    if ($from.parent.type.name !== 'heading') return null
    const id = $from.node($from.depth - 1).attrs.id as unknown
    return typeof id === 'string' ? { sectionId: id, field: 'title', at: $from.parentOffset } : null
  }

  /** The first stretch of the section one step away. */
  private sectionHead(by: -1 | 1): SpokenStretch | null {
    const order = this.sections().map((section) => section.id)
    const heads = this.readable().filter((stretch, index, all) => all[index - 1]?.sectionId !== stretch.sectionId)
    let here = this.place ? order.indexOf(this.place.sectionId) : -1
    // Its section is gone: it stands in the gap before the first one after it that is still here.
    if (this.place && here < 0) {
      const next = order.indexOf(this.place.after.find((id) => order.includes(id)) ?? '')
      here = (next < 0 ? order.length : next) - 0.5
    }
    if (by === 1) return heads.find((head) => order.indexOf(head.sectionId) > here) ?? null
    const back = heads.filter((head) => {
      const at = order.indexOf(head.sectionId)
      return at < here || (at === here && !this.inHead(head))
    })
    return back.at(-1) ?? null
  }

  private inHead(head: SpokenStretch): boolean {
    return this.place !== null && this.place.field === head.field && this.place.at < writtenRangeOf(head).end
  }

  private firstWord(stretch: SpokenStretch): CanvasMatch {
    const word = spokenWordAt(stretch, /[\p{L}\p{N}]/u.exec(stretch.text)?.index ?? 0) ?? writtenRangeOf(stretch)
    return { ...this.ownerOf(stretch), ...word }
  }

  /* ---- The page ------------------------------------------------------------------------- */

  private pageChanged(before: PMNode, after: PMNode): void {
    if (this.closed || before === after) return
    const was = this.sections(before)
    const now = this.sections(after)
    const textsOf = (point: { sectionId: string; field: SpokenField }) => {
      const from = was.find((section) => section.id === point.sectionId)
      const to = now.find((section) => section.id === point.sectionId)
      return from && to ? { from: from[point.field], to: to[point.field] } : null
    }
    if (this.marked) {
      const texts = textsOf(this.marked)
      const moved = texts && rangeAfterEdit(texts.from, texts.to, this.marked)
      this.marked = moved === null ? null : { ...this.marked, start: this.marked.start + moved, end: this.marked.end + moved }
    }
    if (this.caretThen) {
      const texts = textsOf(this.caretThen)
      if (texts) this.caretThen.at = pointAfterEdit(texts.from, texts.to, this.caretThen.at)
    }
    let cutInto = false
    if (this.live) {
      const { stretch } = this.live
      const texts = textsOf(stretch)
      const moved = texts && rangeAfterEdit(texts.from, texts.to, writtenRangeOf(stretch))
      if (moved === null) cutInto = true
      else if (moved !== 0) this.live.stretch = { ...stretch, offsets: stretch.offsets.map((offset) => offset + moved) }
    }
    if (this.place) {
      const texts = textsOf(this.place)
      if (texts && texts.from !== texts.to) {
        const { sentence } = this.place
        const point = (at: number) => pointAfterEdit(texts.from, texts.to, at)
        const moved = rangeAfterEdit(texts.from, texts.to, sentence)
        if (moved === null) {
          // Said before it or not, the sentence is not the one that was heard.
          const start = point(sentence.start)
          this.place.sentence = { start, end: Math.max(start, sentence.end + texts.to.length - texts.from.length) }
          if (cutInto || !this.live) this.place.at = start
          else this.place.at = point(this.place.at)
        } else {
          this.place.sentence = { start: sentence.start + moved, end: sentence.end + moved }
          this.place.at += moved
        }
      }
    }
    if (cutInto) {
      this.silence()
      this.marked = null
      this.caretThen = this.caret()
      this.tell()
    }
    this.draw()
    window.clearTimeout(this.refreshing)
    this.refreshing = window.setTimeout(() => this.tell(), 200)
  }

  /* ---- The mark ------------------------------------------------------------------------- */

  private mark(match: CanvasMatch | null, always = false): void {
    if (match) this.follow(match, match, always)
    this.marked = match
    this.draw()
    if (!highlights() && !this.options.view.isDestroyed) this.options.view.setProps({})
  }

  private draw(): void {
    const registry = highlights()
    if (!registry) return
    const ranges = this.marked && !this.options.view.isDestroyed ? this.domRanges(this.marked) : []
    if (ranges.length > 0) registry.set(HIGHLIGHT, new Highlight(...ranges))
    else registry.delete(HIGHLIGHT)
  }

  private decorations(doc: PMNode): DecorationSet | null {
    if (!this.marked) return null
    return DecorationSet.create(
      doc,
      matchRanges(doc, this.marked).map(({ from, to }) => Decoration.inline(from, to, { class: DECORATION })),
    )
  }

  private domRanges(match: CanvasMatch): Range[] {
    const { view } = this.options
    return matchRanges(view.state.doc, match).flatMap(({ from, to }) => {
      const start = view.domAtPos(from, 1)
      const end = view.domAtPos(to, -1)
      const whole = document.createRange()
      whole.setStart(start.node, start.offset)
      whole.setEnd(end.node, end.offset)
      if (whole.startContainer === whole.endContainer && whole.startContainer instanceof Text) return whole
      // The letters alone: another person's caret and name can stand inside the word.
      const letters = document.createTreeWalker(whole.commonAncestorContainer, NodeFilter.SHOW_TEXT)
      const ranges: Range[] = []
      for (let node = letters.nextNode(); node; node = letters.nextNode()) {
        if (!whole.intersectsNode(node) || node.parentElement?.closest('.ProseMirror-widget')) continue
        const part = document.createRange()
        part.selectNodeContents(node)
        if (node === end.node) part.setEnd(node, end.offset)
        if (node === start.node) part.setStart(node, start.offset)
        if (!part.collapsed) ranges.push(part)
      }
      return ranges
    })
  }

  private boxOf(match: CanvasMatch): DOMRect | null {
    return this.domRanges(match)[0]?.getBoundingClientRect() ?? null
  }

  private onScreen(box: DOMRect | null): boolean {
    const { top, bottom } = this.options.room()
    return box !== null && box.top >= top && box.bottom <= bottom
  }

  /** Bring the words into view, unless the writer has scrolled away from the last ones. */
  private follow(range: WrittenRange, owner: { sectionId: string; field: SpokenField }, always = true): void {
    if (!always && this.marked && !this.onScreen(this.boxOf(this.marked))) return
    if (!always && !this.marked) return
    const box = this.boxOf({ ...owner, start: range.start, end: Math.min(range.end, range.start + 1) })
    if (!box || this.onScreen(box)) return
    const { top, bottom } = this.options.room()
    const by = box.top - top - (bottom - top) / 3
    const pane = this.options.view.dom.closest('.ed-ms-scroll')
    const scroller = pane && pane.scrollHeight > pane.clientHeight + 1 && getComputedStyle(pane).overflowY !== 'visible' ? pane : window
    scroller.scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  /* ---- What the controls show ----------------------------------------------------------- */

  private tell(): void {
    if (this.closed) return
    const languages = [...new Set(this.stretches().map((stretch) => stretch.language))]
    const missing = languages.filter((language) => this.voiceOf(language) === null)
    this.options.onState({
      ready: this.ready,
      playing: this.live !== null,
      canRead: languages.length > missing.length,
      canGoBack: this.sectionHead(-1) !== null,
      canGoOn: this.sectionHead(1) !== null,
      languages,
      missing,
      failed: this.failed,
    })
  }
}
