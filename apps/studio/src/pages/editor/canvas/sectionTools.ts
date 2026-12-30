/**
 * The per-section hover tools for the document canvas (ADR 0014).
 *
 * On the old canvas each section was its own React component, so its little tool row —
 * add a section after this one, remove this one, the "Short" mark, the "3 takes" count —
 * could just be JSX inside it. The new canvas has no per-section components: the whole
 * page is ONE document drawn by the editor. So the row is built here, as plain DOM, and
 * handed to the heading's node view, which draws it in the heading's line and never
 * treats it as part of the writing (`headingLine.ts`, ADR 0242). Nothing can type into
 * it, and it cannot be deleted by a Backspace at the wrong moment.
 *
 * It uses the established section-tool classes (`ed-section-tools`, `ed-takes-chip`,
 * `ed-reel-chip`) so the controls retain their hover reveal and keyboard reach; the
 * marks themselves are drawn by the shared chip (`ed-chip`, editor.css).
 */
import { autoDir } from '@katib/ui'
import { apart } from '@/shared/words'
import type { ComponentType } from 'react'
import type { Section } from '@katib/core'
import type { CanvasOutlineSheetProps } from '../OutlineSheet'
import type { OutlineFilter } from '../outlineFilter'
import { writesUnder } from '@/shared/projectLimit'

/**
 * Furniture standing INSIDE the writing speaks the interface's language, not the
 * passage's. A paragraph may carry `lang="ar"` (`passageLanguage.ts`, ADR 0240 §5), and a
 * button inside it inherits that: its English name would then be read with Arabic rules,
 * the very defect that plugin closes. So each marker and badge says the page's own
 * language outright.
 */
export function speaksTheInterface(element: HTMLElement): void {
  const lang = document.documentElement.lang
  if (lang) element.lang = lang
}

/**
 * A mark that stands in a line of the writing, after the word or at the place it is about: a
 * pronunciation guide, a breath mark, "[needs a source]". It is text and not a `<button>`,
 * because a line may break on either side of one of those, and the comma after the mark fell
 * alone to the next line. The mark keeps the LINE's direction, so its gap is on the word's side
 * in both, and the words in it take their own (`.tp-guide` in `teleprompter.css` is the same).
 */
export function markInTheLine(className: string, words: string, label: string, onPress: (event: MouseEvent) => void): HTMLElement {
  const mark = Object.assign(document.createElement('span'), { className, tabIndex: -1, title: label })
  mark.setAttribute('role', 'button')
  speaksTheInterface(mark)
  mark.append(Object.assign(document.createElement('bdi'), autoDir(words), { textContent: words }))
  mark.setAttribute('aria-label', label)
  mark.addEventListener('mousedown', (event) => {
    // Never let the press throw the caret out of a sentence.
    event.preventDefault()
    onPress(event)
  })
  return mark
}

/** Greys a control drawn on the page for someone who may not change the project (`projectLimit.ts`). */
function wearLimit(element: HTMLElement): void {
  for (const [name, value] of Object.entries(writesUnder('').marks)) element.setAttribute(name, String(value))
}

/** What the row needs to know about one section. All of it comes from the provider. */
export interface SectionToolsInfo {
  /** The section's title, or "Untitled section" — used for the spoken labels. */
  label: string
  /** Is this section marked for a reel? */
  reel: boolean
  /** How many versions of this section are kept (0 when there is nothing to flip between). */
  takes: number
  /** Titles of the materials this section rests on, in document order. */
  sources: readonly string[]
  /** Is a lane soloed with this section outside it? */
  offLane: boolean
  /**
   * The role's word as the heading shows it (`ProseCanvas`'s `marker`): empty when the title
   * already says it. Read by the phone's small line only; the desk draws the schema's own
   * marker inside the heading.
   */
  roleWord?: string
  /** A capped section's count, in the Inspector's words ("6 characters left of 30."). */
  capLine?: string
  /** What the project's type says of the part there (`TypeOnPage.smallLine`). */
  typeLine?: string
  /**
   * False on a commenter's or a viewer's page: add and remove stay, greyed, as the menus'
   * section rows do (`needs: 'edit'`, ADR 0236 §1.8).
   */
  canChange?: boolean
}

/** Which promise marks and Held Beats a section carries, for the phone's small line. */
export interface SectionLineMarks {
  setup: boolean
  payoff: boolean
  heldBeats: number
}

/** What the row does. Every one of these is the provider action the old row called. */
export interface SectionToolsHandlers {
  onAddAfter: (id: string) => void
  onRemove: (id: string) => void
  /** Put the writer in this section, so the Inspector is looking at it. */
  onPick: (id: string) => void
  /**
   * Take the writer to this section's ROLE, from the marker that prints it in the
   * canvas (N1). It is not a second control: it reveals and focuses the Inspector's
   * existing Role select, because a role has one home (ADR 0013). Optional, so a canvas
   * mounted without the Inspector simply has an inert marker rather than a broken one.
   */
  onEditRole?: (id: string) => void
  /**
   * Take the writer to a shot ROW in the shot list, from the delivery marker standing
   * at that row's own passage — the one home that field has (ADR 0013; `FR-U264` on the
   * row per ADR 0058). The id is the ROW's, not a section's. Optional, so a canvas
   * mounted in a project with no deliverables simply draws no marker.
   */
  onOpenDelivery?: (rowId: string) => void
  /**
   * Take the writer to a pronunciation TERM in the Pronunciation list, from the inline
   * guide standing after its first mention (ADR 0073) — the one home that record has
   * (ADR 0013). The id is the TERM's. Optional, so a canvas mounted without the
   * Deliverables view simply has an inert guide rather than a broken one.
   */
  onOpenPronunciation?: (termId: string) => void
  /**
   * Remove the breath mark standing at this point (ADR 0091 piece 2). Unlike the two
   * markers above, there is no record to OPEN — a breath mark has no other home
   * (`Section.breathMarks`, not a Deliverables list) — so a click removes it directly,
   * the studio's own "direct, reversible manipulation" rule (ADR 0003). Optional, so a
   * canvas mounted without the provider simply has an inert mark rather than a broken one.
   */
  onRemoveBreathMark?: (id: string) => void
  /**
   * Take the writer to the Inspector's Promises card, from the Setup/Payoff badge in a
   * marked section's heading (ADR 0133 addendum) — the one home a promise mark has
   * (ADR 0013). The id is the SECTION's. Optional, so a canvas mounted without the
   * Inspector simply has an inert badge rather than a broken one.
   */
  onOpenPromises?: (sectionId: string) => void
  /**
   * Take the writer to the Inspector's Held Beats card, from the badge in a section's
   * own heading (register row 49) — the one home a Held Beat has (ADR 0013, ADR 0017).
   * The id is the SECTION's, never one beat's: the badge names how many the section
   * holds, and the card is where each one is read or changed. Optional, so a canvas
   * mounted without the Inspector simply has an inert badge rather than a broken one.
   */
  onOpenHeldBeats?: (sectionId: string) => void
  /**
   * The section's menu, from the phone heading's ⋯ (the phone design's §6.3 and §6.7). The
   * button is handed over so the menu can go back to it when it closes. Optional: a canvas
   * mounted without the page draws no ⋯.
   */
  onOpenSectionMenu?: (sectionId: string, button: HTMLElement) => void
}

/**
 * A short signature of what the row is SHOWING. The editor reuses a widget whose key is
 * unchanged, so this is what makes the row redraw when a take is recorded or a reel mark
 * comes off — and stay perfectly still while the writer types.
 */
export function sectionToolsKey(id: string, info: SectionToolsInfo): string {
  return `tools:${id}:${info.label}:${info.reel}:${info.takes}:${JSON.stringify(info.sources)}:${info.canChange !== false}`
}

/** The delivery marker's own widget key — it redraws when its row's mark changes and
 *  not before. The id is the shot ROW's (ADR 0058). */
export function deliveryMarkerKey(id: string, delivery: string): string {
  return `delivery:${id}:${delivery}`
}

/**
 * THE QUIET MARGIN MARKER (`FR-U264`; per-passage since ADR 0058).
 *
 * R3's finding is that every trade convention keeps a delivery cue STRUCTURALLY apart
 * from the spoken prose — a separate column, a separate field, a separate typographic
 * register — so that it never reaches the prompter, the captions or the word count. This
 * is that separateness drawn: a small upright label standing at the marked passage's own
 * line (it rode the section heading while delivery was per-section; ADR 0058 re-homed
 * both), never painted over one character of the script.
 *
 * It is a real `<button>` and takes the writer to the shot row that owns it, on the same
 * reasoning N1 gave the role marker: the word that says what a beat IS is exactly what a
 * writer reaches for to change it, and a marker that does nothing is a marker that lies
 * about being a control. `tabindex="-1"` keeps it off the Tab path THROUGH the
 * manuscript, like every other piece of furniture beside the writing.
 *
 * ITS OWN `dir` IS LOAD-BEARING, and its absence was a real defect (owner report,
 * 2026-09-03: "the shotlist ... shows a mark like 'camera 1' next to the line, but the
 * issue is arabic break what that happens ... it breaks and goes ltr instead"). The
 * canvas draws every paragraph `dir="auto"` (`schema.ts`), which resolves direction from
 * the FIRST strong character in the paragraph's own text — and this widget is inserted at
 * the passage's START (`chrome.ts`, `side: -1`), so an English delivery mark became that
 * first strong character and turned the whole Arabic line left-to-right. Measured in real
 * Chromium 2026-09-03, with an unmarked Arabic paragraph and an English one as controls:
 * no `dir` → the marked Arabic paragraph computes `ltr` (controls `rtl` / `ltr`); with a
 * `dir` of its own → `rtl`, the control's own answer. It takes `auto` rather than the
 * `ltr` the promise and Held Beat badges take, because unlike their hardcoded English
 * words a delivery mark is pack DATA and has a full Arabic catalogue
 * (`deliverablesVocab.ts` — "إلى الكاميرا 2"), so the mark reads in its own direction
 * while the line keeps the writer's. Same guard, same reason as those two badges and the
 * pronunciation marker below (the confirmed @-mention bidi hazard,
 * `research/inline-slash-commands.md` §7).
 */
export function buildDeliveryMarker(
  rowId: string,
  delivery: string,
  onOpen?: (rowId: string) => void,
): HTMLElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'ed-delivery-marker'
  button.tabIndex = -1
  speaksTheInterface(button)
  button.dir = 'auto'
  button.textContent = delivery
  const label = `${delivery} — open the shot list row for this passage`
  button.title = label
  button.setAttribute('aria-label', label)
  button.addEventListener('mousedown', (event) => {
    // Never let the press throw the caret out of a sentence.
    event.preventDefault()
    onOpen?.(rowId)
  })
  return button
}

/** The inline pronunciation guide's own widget key — it redraws when its term's respelling
 *  or variant changes and not before. The id is the pronunciation TERM's (ADR 0073). */
export function pronunciationMarkerKey(termId: string, label: string): string {
  return `pronunciation:${termId}:${label}`
}

/**
 * THE INLINE PRONUNCIATION GUIDE (ADR 0073).
 *
 * The broadcast/VO trade prints the pronouncer INLINE, in parentheses, directly after the
 * word at first mention — `PRIME MINISTER IZATOOTE (ee-za-TOO-tee)` — an eyes-only
 * annotation the presenter reads to calibrate, never voices (`research/pronunciation-
 * guides.md` §A2). This is that: a small parenthetical standing right after the anchored
 * word, built exactly like the delivery marker above — its OWN widget, standing, never
 * revealed on hover, furniture beside the writing, never painted over one character of the
 * script. So it needs no marks-ladder rung (the ladder is full; §C1 of the corpus).
 *
 * It is a button (`markInTheLine`) and opens the pronunciation TERM it points at, on the same
 * reasoning the delivery marker opens its shot row: a guide that does nothing is a guide
 * that lies about being a control. `tabindex="-1"` keeps it off the Tab path THROUGH the
 * manuscript, like every other piece of furniture. The label is the respelling in
 * parentheses; a variety label rides in the tooltip, never the spoken line.
 */
export function buildPronunciationMarker(
  termId: string,
  respelling: string,
  variant: string | undefined,
  onOpen?: (termId: string) => void,
): HTMLElement {
  const variety = variant?.trim() ? ` [${variant.trim()}]` : ''
  return markInTheLine('ed-pronunciation-marker', `(${respelling})`, `Say it like ${respelling}${variety} — open the pronunciation entry`, () => onOpen?.(termId))
}

/** The breath mark's own widget key — one per mark, so it redraws only when the set changes, or
 *  when the reader's role does. */
export function breathMarkKey(id: string, limited = false): string {
  return `breath:${id}${limited ? ':limited' : ''}`
}

/**
 * THE BREATH MARK (ADR 0091, piece 2 of 3).
 *
 * The trade's own convention for a reader's pause is a plain diagonal stroke where the
 * breath falls — never an underline (the marks-ladder is full, ADR 0091 piece 1) and
 * never a change to the words themselves (`research/broadcast-rundowns-status-and-
 * delivery-marks.md` §3: "underline for stress/emphasis, `/` / `//` for pause"). Built
 * exactly like the delivery marker and the pronunciation guide above: its OWN widget,
 * standing, furniture beside the writing, never painted over one character of the
 * script. The one difference: a click here REMOVES the mark directly (ADR 0003) rather
 * than opening a record, because a breath mark has no other home to open.
 */
export function buildBreathMarkMarker(id: string, onRemove?: (id: string) => void): HTMLElement {
  const mark = markInTheLine('ed-breath-marker', '/', onRemove ? 'Breath mark — click to remove' : 'Breath mark', () => onRemove?.(id))
  if (!onRemove) {
    // Someone who may only view or comment: the mark stands, and says why (`projectLimit.ts`).
    mark.removeAttribute('title')
    wearLimit(mark)
  }
  return mark
}

/** One promise badge's own widget key — per section and kind, so a badge redraws only
 *  when its section gains or loses that kind of mark. */
export function promiseBadgeKey(sectionId: string, kind: 'setup' | 'payoff'): string {
  return `promise:${kind}:${sectionId}`
}

const leftToRight = (word: string): HTMLElement => {
  const span = document.createElement('span')
  span.dir = 'ltr'
  span.textContent = word
  return span
}

/**
 * THE PROMISE BADGE (ADR 0133 addendum; owner register issue 6, second half).
 *
 * A section that carries a promise mark says so on its own heading: the word "Setup"
 * when it sets one or more promises up, "Payoff" when it pays one or more off — the
 * feature's own shipped button words (InspectorTab's "Mark as setup" / "Payoff here"),
 * which is what lets the badge ship while the bare word "Promise" is still an open
 * naming call (OPEN-QUESTIONS §A17). The WORD carries the whole meaning, in the quiet
 * ink rather than a second accent hue: `--w-accent-nile` is the role marker's claimed
 * accent, and colour is never the only carrier (the Warraq law).
 *
 * It is a real `<button>` in the `.pc-marker` family — same small-caps caption type,
 * standing in the same heading line — and takes the writer to the Inspector's Promises
 * card, the one home a promise mark has (ADR 0013), on the role marker's own reasoning
 * (N1): the word that says what a section carries is exactly what a writer reaches for
 * to see it. `tabindex="-1"` keeps it off the Tab path THROUGH the manuscript, like
 * every other piece of furniture beside the writing. Its own `dir` keeps the English
 * word out of the heading's `dir="auto"` first-strong scan, so a badge at the start of
 * an Arabic heading cannot flip the whole line's direction (the confirmed @-mention
 * bidi hazard, `research/inline-slash-commands.md` §7). The word carries it, not the button,
 * whose own direction is the title's: the space at its end stands towards the title.
 */
export function buildPromiseBadge(
  sectionId: string,
  kind: 'setup' | 'payoff',
  onOpen?: (sectionId: string) => void,
): HTMLElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = `pc-promise pc-promise--${kind}`
  button.tabIndex = -1
  speaksTheInterface(button)
  const word = kind === 'setup' ? 'Setup' : 'Payoff'
  button.append(leftToRight(word))
  const label = `${word} — open the Promises card`
  button.title = label
  button.setAttribute('aria-label', label)
  button.addEventListener('mousedown', (event) => {
    // Never let the press throw the caret out of a sentence.
    event.preventDefault()
    onOpen?.(sectionId)
  })
  return button
}

/**
 * One Held Beat badge's own widget key — per section AND count, unlike the promise
 * badge's key. A promise badge's WORD never changes for a given key (a kind is either
 * present or absent, and its text is always exactly "Setup"/"Payoff"); a Held Beat
 * badge's word changes WITH the count for the SAME section ("Held Beat" → "Held Beats
 * · 2"), so the count has to ride the key the same way `sectionToolsKey` already rides
 * `info.takes` — otherwise ProseMirror's widget-reuse would keep showing the stale
 * count's DOM node instead of rebuilding it.
 */
export function heldBeatBadgeKey(sectionId: string, count: number): string {
  return `held-beat:${sectionId}:${count}`
}

/**
 * THE HELD BEAT BADGE (register row 49, grounded in
 * `research/annotated-text-interaction.md`'s Held Beat addendum).
 *
 * A section that holds one or more Held Beats says so on its own heading — the same
 * `.pc-marker` family the role marker and the promise badge already stand in, because
 * `HeldBeat.sectionId` is a SECTION-level fact, never a sentence, paragraph, or inline
 * position (`packages/core/src/document.ts`'s own doc comment). Unlike Promise's binary
 * Setup/Payoff, a section can hold SEVERAL Held Beats in an order (`reorderHeldBeat`),
 * so the badge is COUNT-BEARING: "Held Beat" for exactly one, "Held Beats · N" for
 * several — the word still carries the meaning on its own, and the colour (`--w-chart-3`,
 * reasoned in `canvas.css`) is never the only carrier.
 *
 * It is a real `<button>` and takes the writer to the Inspector's Held Beats card, the
 * one home a Held Beat mark has (ADR 0013), on the role marker's own reasoning (N1): the
 * word that says what a section carries is exactly what a writer reaches for to see it.
 * `tabindex="-1"` keeps it off the Tab path THROUGH the manuscript, like every other
 * piece of furniture beside the writing. Its own `dir` keeps the English words out of
 * the heading's `dir="auto"` first-strong scan, the same bidi guard the promise badge
 * already takes.
 */
export function buildHeldBeatBadge(
  sectionId: string,
  count: number,
  onOpen?: (sectionId: string) => void,
): HTMLElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'pc-held-beat'
  button.tabIndex = -1
  speaksTheInterface(button)
  const word = count === 1 ? 'Held Beat' : `Held Beats · ${count}`
  button.append(leftToRight(word))
  const label = `${word} — open the Held Beats card`
  button.title = label
  button.setAttribute('aria-label', label)
  button.addEventListener('mousedown', (event) => {
    // Never let the press throw the caret out of a sentence.
    event.preventDefault()
    onOpen?.(sectionId)
  })
  return button
}

const PLUS_PATH = 'M12 6v12M6 12h12'
const REMOVE_PATH = 'M7 7l10 10M17 7L7 17'

export function icon(path: string): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '1.8')
  svg.setAttribute('aria-hidden', 'true')
  const d = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  d.setAttribute('d', path)
  d.setAttribute('stroke-linecap', 'round')
  svg.append(d)
  return svg
}

/**
 * One button. Mousedown is swallowed so clicking a tool never yanks the caret out of
 * the sentence the writer was in — the same reason a word processor's toolbar doesn't
 * move your cursor. Tab still reaches every button, so the row stays keyboard-operable.
 */
export function toolButton(className: string, label: string, run: () => void): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = className
  button.setAttribute('aria-label', label)
  button.addEventListener('mousedown', (e) => e.preventDefault())
  button.addEventListener('click', (e) => {
    e.preventDefault()
    if (button.dataset.limited === undefined) run()
  })
  return button
}

/**
 * A phone heading's small line (the phone design's §6.3): its widget key, its builder, and its
 * words; and the Outline (§6.10), whose rows repeat those words and whose filter dims the page.
 * The code is the phone's own (`pages/phone/sectionLine.ts`), fetched only at a phone's size,
 * and handed to the canvas through its chrome, so the desk never loads it.
 */
export interface PhoneSectionLine {
  key: (id: string, info: SectionToolsInfo, marks: SectionLineMarks) => string
  build: (id: string, info: SectionToolsInfo, marks: SectionLineMarks, handlers: SectionToolsHandlers) => HTMLElement
  words: (info: SectionToolsInfo, marks: SectionLineMarks) => { role: string; tags: string[]; facts: string[] }
  /** Whether the Outline's filter keeps a section (`outlineFilter.ts`). */
  kept: (filter: OutlineFilter, section: Pick<Section, 'reel' | 'threads'>, sources: number) => boolean
  /** The Outline's sheet (`OutlineSheet.tsx`). */
  Outline: ComponentType<CanvasOutlineSheetProps>
}

/**
 * Build the row for one section. Returns the element the heading's node view places in
 * the heading's line, after the title, at the line's end (`headingLine.ts`, ADR 0242 §1).
 */
export function buildSectionTools(
  id: string,
  info: SectionToolsInfo,
  handlers: SectionToolsHandlers,
): HTMLElement {
  const row = document.createElement('div')
  row.className = 'ed-section-tools'
  // The row is furniture, not writing: the editor must not let a caret into it.
  row.contentEditable = 'false'

  if (info.reel) {
    const chip = toolButton(
      'ed-chip ed-chip--outline ed-chip--mark ed-reel-chip',
      `${info.label} is marked as a Short — show it in the Inspector`,
      () => handlers.onPick(id),
    )
    chip.textContent = 'Short'
    row.append(chip)
  }

  if (info.sources.length > 0) {
    const count = info.sources.length
    const chip = toolButton(
      'ed-chip ed-chip--outline ed-chip--mark ed-source-chip',
      `${info.label} is linked to ${count} ${count === 1 ? 'source' : 'sources'}: ${apart(info.sources)}`,
      () => handlers.onPick(id),
    )
    // "2 sources" in an Arabic heading's line still reads from the left.
    chip.textContent = `${count} ${count === 1 ? 'source' : 'sources'}`
    chip.dir = 'auto'
    row.append(chip)
  }

  if (info.takes > 0) {
    const chip = toolButton(
      'ed-chip ed-chip--outline ed-chip--mark ed-takes-chip',
      `${info.takes} takes in ${info.label} — show them in the Inspector`,
      () => handlers.onPick(id),
    )
    chip.textContent = `${info.takes} takes`
    chip.dir = 'auto'
    row.append(chip)
  }

  const add = toolButton('ed-section-tool', `Add section after ${info.label}`, () =>
    handlers.onAddAfter(id),
  )
  add.append(icon(PLUS_PATH))
  row.append(add)

  const remove = toolButton(
    'ed-section-tool ed-section-tool--remove',
    `Remove ${info.label}`,
    () => handlers.onRemove(id),
  )
  remove.append(icon(REMOVE_PATH))
  row.append(remove)
  if (info.canChange === false) for (const tool of [add, remove]) wearLimit(tool)

  return row
}
