/**
 * EVERY SCREEN MEASURED AS IT IS DRAWN (ADR 0243, "What holds it"): what a guard over the source cannot
 * see. For each run of Arabic letters on the screen: which side of its box it stands on, which way it
 * runs, whether a cut took its first words, or those of a name or a number that runs the other way in it, or the tops and feet of its letters, whether a word was broken
 * on two lines, whether anything spaced the letters out, whether a name in a sentence is set apart, and
 * which face drew it.
 *
 * `STANDS` is the one list of what is meant to be as it is. A row has the walk that meets it (`met`): when
 * that walk ends without having met it, the row is out of date and the walk fails, so the list only gets
 * shorter. Not a `.spec` file.
 */
import { expect, type Page, type Request, type TestInfo } from '@playwright/test'
import { notSeen, type Part } from './arabicScreens'

export type FaultKind =
  | 'side' | 'direction' | 'start lost' | 'name cut' | 'ink cut' | 'broken word' | 'spaced' | 'capitals' | 'not set apart' | 'language' | 'face' | 'field' | 'overlap' | 'page wider'

export interface Fault {
  kind: FaultKind
  words: string
  /** What is wrong with them, for a person to read. */
  wrong: string
  /** The element, and the three it stands in. */
  place: string
}

interface Stands {
  fault: FaultKind
  /** The element the words are in, or one it stands in. */
  at: string
  why: string
  met: Part
}

/** What stands as it does on purpose. */
export const STANDS: readonly Stands[] = [
  // A name keeps to what it stands beside (point 8), in an English window: its icon, its box to tick, its stamp.
  { fault: 'side', at: '.pt-said', why: 'A row of the Navigator: the name and its small word stand beside their icon, one edge down the tree.', met: 'desk, a video' },
  { fault: 'side', at: '.share-who', why: 'A person beside the mark of who they are, in a list of people.', met: 'desk, a calendar' },
  { fault: 'side', at: '.pb-item__body', why: 'What goes in the folder, and its files’ names, beside the box that chooses it.', met: 'desk, a folder' },
  { fault: 'side', at: '.fp-row__page, .fc-place__page', why: 'The page a place is on, the first column of a list of places; the words found have a side of their own.', met: 'desk, its views' },
  { fault: 'side', at: '.phone-bar__title', why: 'The name of the screen, beside the button that goes back.', met: 'phone, its instruments' },
  { fault: 'side', at: '.w-stamp + .ed-findings-msg', why: 'A place in the list of places, beside the stamp that says which kind it is.', met: 'tablet, on its side' },
  // A heading over what it names.
  { fault: 'side', at: '.fp-head h2', why: 'A page’s name over the places found in it, beside the box that chooses them all.', met: 'desk, its views' },
  { fault: 'side', at: '.pb-head__meta', why: 'The project’s name under the page’s own heading, on the heading’s side.', met: 'desk, a folder' },
  { fault: 'side', at: '.dl-table__time', why: 'The head of a column of times stands over the times.', met: 'desk, a video' },
  { fault: 'side', at: '[aria-label="Motifs"] .phone-item__line2', why: 'The part a phrase is used in, under the time it is used at.', met: 'phone, a video' },
  { fault: 'side', at: '.ed-timeline-lane--motifs', why: 'A phrase over the line of time it is used along, which begins at the left in both languages.', met: 'desk, its views' },
  { fault: 'side', at: '.fc-fact__name', why: 'A fact’s name over what is said of it in each language, at the edge of the list.', met: 'desk, a folder' },
  { fault: 'side', at: '.acct-section', why: 'A person’s name under its heading, over the button that changes it.', met: 'desk, its windows' },
  { fault: 'side', at: '.phone-choice__label', why: 'A row’s label and its answer, one at each end of it, down a list whose other labels are the studio’s.', met: 'phone, its instruments' },
  { fault: 'side', at: '.cu-person__name', why: 'Whom questions wait for, over them and level with them: their days and their buttons have the rest of the line.', met: 'tablet, upright' },
  // One of several facts on a line.
  { fault: 'side', at: '.pb-finding', why: 'One row of the list of what a folder still needs: the rows are the studio’s, and stand at one edge.', met: 'desk, a campaign' },
  { fault: 'side', at: '.pb-run__facts, .pb-outcome__line', why: 'The folder’s name, the last of the facts on one line.', met: 'desk, a folder' },
  // A path of the device's.
  ...(['side', 'direction', 'language'] as const).map((fault) => ({ fault, at: '.pb-folder__name, .pb-outcome__paths', why: 'A file’s place in the folder: a path runs from the left whatever is in it, and is in no language.', met: 'desk, a folder' as const })),
  // Letters and nothing else, which one direction draws as the other does.
  { fault: 'direction', at: '.pc-marker', why: 'A Format’s word for a part, letters alone.', met: 'desk, a folder' },
  { fault: 'direction', at: '.ed-section-line__words', why: 'The same word under a part’s title on a phone.', met: 'phone, a podcast and stand-up' },
  { fault: 'direction', at: '.dl-table__time', why: 'A Format’s word at the head of a column, letters alone.', met: 'desk, a video' },
  ...(['direction', 'language'] as const).map((fault) => ({ fault, at: '.acct-avatar', why: 'The first letter of a name, which is said whole beside it or in its label.', met: 'desk, a video' as const })),
  // A sheet made for somebody has the sheet's side throughout, and its reader's own faces.
  { fault: 'direction', at: '.when', why: 'A post’s place on an Arabic sheet: “TikTok، فيديو” runs as the sheet does.', met: 'desk, a calendar' },
  { fault: 'face', at: 'body:not(:has(#root))', why: 'A page on a link is one file with no faces in it, and stands in those of its reader’s device.', met: 'desk, a calendar' },
]

/** Runs in the page. */
function inThePage(stands: readonly { fault: string; at: string }[]): { faults: Fault[]; met: number[] } {
  const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFC]/
  /** A figure and a comma are Arabic to look at, and turn nothing round. */
  const ARABIC_LETTER = /[\u0620-\u064A\u066E-\u06D3\u06FA-\u06FF\u0750-\u077F\u08A0-\u08C7\uFB50-\uFDFF\uFE70-\uFEFC]/
  const LATIN = /[A-Za-z\u00C0-\u024F]/
  const faults: Fault[] = []
  const met = new Set<number>()
  const nameOf = (element: Element) => element.tagName.toLowerCase() + [...element.classList].slice(0, 3).map((name) => `.${name}`).join('')
  const placeOf = (element: Element) => {
    const path: string[] = []
    for (let at: Element | null = element; at && at !== document.body && path.length < 4; at = at.parentElement) path.unshift(nameOf(at))
    return path.join(' > ')
  }
  const say = (kind: FaultKind, element: Element, words: string, wrong: string) => {
    const at = stands.findIndex((row) => row.fault === kind && element.closest(row.at))
    if (at >= 0) met.add(at)
    else faults.push({ kind, words: words.trim().replace(/\s+/g, ' ').slice(0, 90), wrong, place: placeOf(element) })
  }
  const visible = (element: Element) => {
    const box = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    return box.width > 0 && box.height > 0 && box.bottom >= 0 && box.right >= 0 && box.left <= innerWidth && element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && +style.opacity > 0.02
  }
  /** Words for a screen reader alone: a box of a pixel, or one cut to nothing. */
  const unseen = (element: Element) => {
    for (let at: Element | null = element, up = 0; at && up < 4; at = at.parentElement, up++) {
      const box = at.getBoundingClientRect()
      const style = getComputedStyle(at)
      if (box.width <= 2 || box.height <= 2 || style.clipPath.startsWith('inset(50') || style.clip.startsWith('rect(0')) return true
    }
    return false
  }
  const inPage = (element: Element) => element.closest('.ProseMirror') !== null
  /** Which way words run (ADR 0243 point 6): by most of the words, or by the first letter where they are typed. */
  const wayOf = (text: string, typed: boolean): 'rtl' | 'ltr' | null => {
    let arabic = 0
    let latin = 0
    let first: 'rtl' | 'ltr' | null = null
    for (const word of text.split(/\s+/)) {
      const letter = [...word].find((each) => ARABIC_LETTER.test(each) || LATIN.test(each))
      if (!letter) continue
      const way = ARABIC_LETTER.test(letter) ? 'rtl' : 'ltr'
      first ??= way
      if (way === 'rtl') arabic++
      else latin++
    }
    return typed || arabic === latin ? first : arabic > latin ? 'rtl' : 'ltr'
  }
  // These are apart by the standard's own style sheet, which WebKit's computed style does not tell.
  const APART = 'address, article, aside, bdi, blockquote, dd, dialog, div, dl, dt, figcaption, figure, footer, form, h1, h2, h3, h4, h5, h6, header, hr, li, main, nav, ol, output, p, pre, section, summary, table, tbody, td, tfoot, th, thead, tr, ul, [dir]'
  const isolates = (element: Element) => /isolate|plaintext/.test(getComputedStyle(element).unicodeBidi) || (element.matches(APART) && getComputedStyle(element).unicodeBidi !== 'bidi-override')
  /** A name or a number in a line that may be cut has a box of its own there, and is shown whole or not at all. */
  const PIECE = '.w-run, bdi'
  const inOnePiece = (element: Element) => element.matches(PIECE) && getComputedStyle(element).display === 'inline-block'
  const blockOf = (node: Node) => {
    let at = node.parentElement
    while (at && (/^(inline|contents)$/.test(getComputedStyle(at).display) || inOnePiece(at))) at = at.parentElement
    return at
  }
  const inMarks = /[\u2066-\u2068][^\u2069]*\u2069/g
  /** What an element says itself: without what is set apart in it, in marks, or in quotation marks; all of it where that is nothing. */
  const ownWords = (element: Element): string => {
    let words = ''
    const read = (node: Node) => {
      if (node.nodeType === 3) words += (node as Text).data
      else if (node instanceof Element && (node === element || !isolates(node))) node.childNodes.forEach(read)
      else words += ' '
    }
    read(element)
    const bare = words.replace(inMarks, ' ').replace(/“[^”]*”|«[^»]*»|"[^"]*"/g, ' ')
    const said = [bare, words].find((each) => wayOf(each, false))
    if (said) return said
    const facts = [...element.children].map(ownWords).join(' ')
    return wayOf(facts, false) ? facts : (element.textContent ?? '')
  }

  if (document.documentElement.scrollWidth > innerWidth + 1) say('page wider', document.body, document.title, `the page is ${document.documentElement.scrollWidth - innerWidth} px wider than its window`)

  const pen = document.createElement('canvas').getContext('2d')!
  const blocks = new Set<Element>()
  const bases = new Set<Element>()
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
    const inside = node.parentElement
    if (!inside || !ARABIC.test(node.data) || /^(SCRIPT|STYLE|OPTION|TEXTAREA|TITLE)$/.test(inside.tagName)) continue
    const block = blockOf(node)
    if (!block || !visible(block) || unseen(inside)) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const lines = [...range.getClientRects()].filter((line) => line.width > 0)
    if (lines.length === 0) continue
    const style = getComputedStyle(inside)
    const typed = inPage(inside)
    const way = wayOf(node.data, typed)
    const words = node.data

    if (style.letterSpacing !== 'normal' && parseFloat(style.letterSpacing) !== 0) say('spaced', inside, words, `letters ${style.letterSpacing} apart`)
    if (style.textTransform !== 'none') say('capitals', inside, words, `text-transform: ${style.textTransform}`)
    const language = inside.closest('[lang]')?.getAttribute('lang') ?? ''
    if (wayOf(words, false) === 'rtl' && !language.startsWith('ar')) say('language', inside, words, `said to be in “${language}”`)

    // The ink of the letters against each box that cuts, and the first words against a cut at the side.
    pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    const ink = pen.measureText(words.replace(/\s+/g, ' ').slice(0, 300))
    const [first, last] = [lines[0]!, lines[lines.length - 1]!]
    const drawnAtItsSize = Math.abs(first.height / (ink.fontBoundingBoxAscent + ink.fontBoundingBoxDescent) - 1) < 0.08
    const top = first.top + ink.fontBoundingBoxAscent - ink.actualBoundingBoxAscent
    const foot = last.top + ink.fontBoundingBoxAscent + ink.actualBoundingBoxDescent
    let sideCut = false
    let hidden = false
    for (let at: Element | null = inside, up = 0; at && up < 6 && at !== document.body; at = at.parentElement, up++) {
      const cuts = getComputedStyle(at)
      const box = at.getBoundingClientRect()
      if (drawnAtItsSize && !hidden && /hidden|clip/.test(cuts.overflowY) && box.height < 140) {
        const over = box.top - top
        const under = foot - box.bottom
        // More than a line's height is a line further down, which is meant to be cut, by this box and so by those round it.
        if (over > 0.6 && over < 14) say('ink cut', inside, words, `${over.toFixed(1)} px of the letters cut above by ${nameOf(at)}`)
        if (under > 0.6 && under < 14) say('ink cut', inside, words, `${under.toFixed(1)} px of the letters cut below by ${nameOf(at)}`)
        hidden = over >= 14 || under >= 14
      }
      if (!sideCut && /hidden|clip/.test(cuts.overflowX)) {
        const left = Math.min(...lines.map((line) => line.left)) < box.left - 2
        const right = Math.max(...lines.map((line) => line.right)) > box.right + 2
        sideCut = left || right
        const piece = inside.closest(PIECE)
        if (piece && piece !== at && at.contains(piece) && inOnePiece(piece) && cuts.textOverflow === 'ellipsis') continue
        if (way === 'rtl' ? right : left) say('start lost', inside, words, `cut at the ${way === 'rtl' ? 'right, where Arabic' : 'left, where English'} begins, by ${nameOf(at)}`)
      }
    }

    for (const word of words.matchAll(/[\p{L}\p{M}]{2,24}/gu)) {
      const letters = document.createRange()
      letters.setStart(node, word.index)
      letters.setEnd(node, word.index + word[0].length)
      const parts = [...letters.getClientRects()].filter((part) => part.width > 1)
      if (parts.length > 1 && parts[parts.length - 1]!.top > parts[0]!.top + parts[0]!.height * 0.6) {
        say('broken word', inside, words, `“${word[0]}” is broken on two lines`)
        break
      }
    }

    // The nearest box or run that says a direction: it runs the way its own words do.
    let base: Element = inside
    while (base !== block && !isolates(base)) base = base.parentElement!
    const apart = isolates(base)
    const whole = (block.textContent ?? '').trim()
    const bare = words.replace(inMarks, ' ')
    if (!typed && wayOf(bare, false) !== null) {
      // Beside other words in its line, or quoted inside the one run of letters.
      const others = !apart && whole !== words.trim() && ARABIC_LETTER.test(bare) && /[A-Za-z0-9]/.test(whole.replace(words.trim(), ''))
      // A box that says its own direction holds one person's words, quotation marks and all.
      const quoted = !inside.hasAttribute('dir') && [...bare.matchAll(/“([^”]*)”|"([^"]*)"/g)].some(([all, one, two]) => {
        const [its, rest] = [wayOf(one ?? two ?? '', false), wayOf(bare.replace(all, ' '), false)]
        return its === 'rtl' && rest === 'ltr'
      })
      if (others || quoted) say('not set apart', inside, words, `bare in “${whole.replace(/\s+/g, ' ').slice(0, 120)}”`)
    }
    if (!bases.has(base)) {
      bases.add(base)
      const runs = getComputedStyle(base)
      const own = wayOf(ownWords(base), typed)
      if (runs.unicodeBidi !== 'plaintext' && own !== null && runs.direction !== own) say('direction', base, base.textContent ?? '', own === 'rtl' ? 'Arabic run from the left' : 'English run from the right')
    }

    if (blocks.has(block)) continue
    blocks.add(block)
    // A line of facts stands on the side of most of them (`sideOf`), and any other line on its own words'.
    const facts = typed ? [] : whole.split(' · ').map((fact) => wayOf(fact, false)).filter(Boolean)
    if (facts.length > 1 ? facts.filter((each) => each === 'rtl').length * 2 <= facts.length : wayOf(typed ? whole : ownWords(block), typed) !== 'rtl') continue
    // The side, by the first line: the room is the widest box that holds these words and nothing else,
    // or its parent's where nothing stands beside it.
    const all = document.createRange()
    all.selectNodeContents(block)
    const drawn = [...all.getClientRects()].filter((line) => line.width > 1)
    if (drawn.length === 0) continue
    const highest = Math.min(...drawn.map((line) => line.top))
    const line = drawn.filter((each) => each.top < highest + drawn[0]!.height * 0.8)
    let room: Element = block
    const alone = (element: Element) => [...(element.parentElement?.children ?? [])].every((other) => other === element || other.getBoundingClientRect().width <= 1)
    for (let at = block.parentElement, from: Element = block, up = 0; at && up < 5 && (at.textContent ?? '').trim() === whole && alone(from); from = at, at = at.parentElement, up++) if (at.getBoundingClientRect().width > room.getBoundingClientRect().width) room = at
    const box = room.getBoundingClientRect()
    const around = room.parentElement
    const beside = [...(around?.children ?? [])].some((other) => {
      const it = other.getBoundingClientRect()
      return other !== room && it.width > 1 && it.top < box.bottom - 3 && it.bottom > box.top + 3
    })
    const edges = (element: Element) => {
      const [at, its] = [element.getBoundingClientRect(), getComputedStyle(element)]
      return { left: at.left + parseFloat(its.paddingLeft) + parseFloat(its.borderLeftWidth), right: at.right - parseFloat(its.paddingRight) - parseFloat(its.borderRightWidth) }
    }
    const within = !beside && around && /flex|grid|block/.test(getComputedStyle(around).display) && around.getBoundingClientRect().width > box.width + 20 ? edges(around) : edges(room)
    const left = Math.min(...line.map((each) => each.left)) - within.left
    const right = within.right - Math.max(...line.map((each) => each.right))
    if (left > -3 && right > left + 8 && getComputedStyle(block).textAlign !== 'center') say('side', block, whole, `at the left, ${Math.round(right)} px of room at its right`)
  }

  // A line cut at its end, where a name or a number that runs the other way begins (point 3): it is shown whole or not at all.
  const everyWord = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = everyWord.nextNode() as Text | null; node; node = everyWord.nextNode() as Text | null) {
    const inside = node.parentElement
    if (!inside || !node.data.trim() || /^(SCRIPT|STYLE|OPTION|TEXTAREA|TITLE)$/.test(inside.tagName)) continue
    let box: Element | null = inside
    let inAPiece = false
    while (box && (getComputedStyle(box).textOverflow !== 'ellipsis' || getComputedStyle(box).display === 'inline')) {
      inAPiece ||= getComputedStyle(box).display.startsWith('inline-')
      box = box.parentElement
    }
    if (!box || inAPiece || box.scrollWidth <= box.clientWidth || !visible(box) || unseen(box)) continue
    const fromRight = getComputedStyle(box).direction === 'rtl'
    const edge = box.getBoundingClientRect()
    const others = fromRight ? /[A-Za-z\u00C0-\u024F\d](?:[^\u0600-\u06FF]*[A-Za-z\u00C0-\u024F\d%])?/g : /[\u0620-\u06FF](?:[^A-Za-z]*[\u0620-\u06FF])?/g
    for (const run of node.data.matchAll(others)) {
      const all = document.createRange()
      all.setStart(node, run.index)
      all.setEnd(node, run.index + run[0].length)
      const it = all.getBoundingClientRect()
      if (fromRight ? it.left < edge.left - 1 && it.right > edge.left + 1 : it.right > edge.right + 1 && it.left < edge.right - 1) say('name cut', inside, box.textContent ?? '', `“${run[0].slice(0, 60)}” has lost its beginning in ${nameOf(box)}`)
    }
  }

  // Two neighbours on one line, drawn one over the other.
  const drawnIn = (node: ChildNode, parent: Element) => {
    const texts: Text[] = []
    const read = (each: Node) => (each.nodeType === 3 ? texts.push(each as Text) : each.childNodes.forEach(read))
    read(node)
    return texts.flatMap((text) => {
      const all = document.createRange()
      all.selectNode(text)
      return [...all.getClientRects()].flatMap((each) => {
        let { left, right, top, bottom } = each
        for (let at = text.parentElement; at && parent.contains(at); at = at.parentElement) {
          if (getComputedStyle(at).overflowX === 'visible' || getComputedStyle(at).display === 'inline') continue
          const cut = at.getBoundingClientRect()
          ;[left, right, top, bottom] = [Math.max(left, cut.left), Math.min(right, cut.right), Math.max(top, cut.top), Math.min(bottom, cut.bottom)]
        }
        return right > left + 1 && bottom > top + 1 ? [{ left, right, top, bottom }] : []
      })
    })
  }
  const inLine = (node: ChildNode) => node.nodeType === 3 ? (node as Text).data.trim() !== '' : node instanceof HTMLElement && node.innerText.trim() !== '' && visible(node) && !unseen(node) && !/absolute|fixed/.test(getComputedStyle(node).position)
  for (const parent of new Set([...blocks].flatMap((block) => [block, block.parentElement!]))) {
    if (parent.childNodes.length > 40) continue
    const beside = [...parent.childNodes].filter(inLine)
    for (const [at, one] of beside.slice(0, -1).entries()) {
      const next = beside[at + 1]!
      const over = Math.max(0, ...drawnIn(one, parent).flatMap((a) => drawnIn(next, parent).map((b) => (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.bottom - a.top, b.bottom - b.top) / 2 ? Math.min(a.right, b.right) - Math.max(a.left, b.left) : 0))))
      if (over > 2 && ARABIC.test(`${one.textContent}${next.textContent}`)) say('overlap', next instanceof Element ? next : parent, next.textContent ?? '', `${Math.round(over)} px of it over “${(one.textContent ?? '').trim().slice(0, 40)}”`)
    }
  }

  for (const field of document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')) {
    if (!visible(field) || unseen(field) || /^(checkbox|radio|range|file|color|hidden|email|url|date|time|datetime-local|number|submit|button)$/.test(field.type)) continue
    // A box for a figure or an address keeps the studio's side.
    if (/numeric|decimal|email|url/.test(field.inputMode)) continue
    const style = getComputedStyle(field)
    const name = field.getAttribute('aria-label') ?? field.labels?.[0]?.textContent ?? field.placeholder
    const held = field.value || (wayOf(field.placeholder, true) === 'rtl' ? field.placeholder : '')
    if (!field.hasAttribute('dir')) say('field', field, name, 'a box for words that does not turn to the side of what is typed')
    else if (wayOf(held, field.value !== '') === 'rtl' && style.direction !== 'rtl') say('field', field, held, `the box “${name}” runs from the left`)
    if (ARABIC.test(held) && ((style.letterSpacing !== 'normal' && parseFloat(style.letterSpacing) !== 0) || style.textTransform !== 'none')) say('spaced', field, held, `letters spaced or in capitals in the box “${name}”`)
  }
  return { faults, met: [...met] }
}

/**
 * The face that drew each kind of Arabic on the screen, asked of Chromium itself: a family with no Arabic
 * in it falls to whichever the device has, and the words change their weight and size from one device to
 * the next. The studio's two Arabic faces are its own files.
 */
async function faces(page: Page): Promise<{ faults: Fault[]; met: number[] }> {
  const kinds = await page.evaluate((stands) => {
    const seen = new Set<string>()
    const found: { words: string; place: string; stands: number }[] = []
    document.querySelectorAll('[data-arabic-face]').forEach((element) => element.removeAttribute('data-arabic-face'))
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
      const element = node.parentElement!
      if (!/[\u0600-\u06FF]/.test(node.data) || element.getClientRects().length === 0) continue
      const { fontFamily, fontWeight, fontStyle } = getComputedStyle(element)
      const kind = `${fontFamily} ${fontWeight} ${fontStyle}`
      if (seen.has(kind)) continue
      seen.add(kind)
      element.setAttribute('data-arabic-face', String(found.length))
      found.push({ stands: stands.findIndex(({ fault, at }) => fault === 'face' && element.closest(at)), words: node.data.trim().slice(0, 60), place: `${element.tagName.toLowerCase()}.${[...element.classList].join('.')} (${fontFamily.slice(0, 60)})` })
    }
    return found
  }, STANDS.map(({ fault, at }) => ({ fault, at })))
  const devtools = await page.context().newCDPSession(page)
  try {
    await devtools.send('DOM.enable')
    await devtools.send('CSS.enable')
    const { root } = await devtools.send('DOM.getDocument', { depth: 0 })
    const faults: Fault[] = []
    const met: number[] = []
    for (const [at, { words, place, stands }] of kinds.entries()) {
      const { nodeId } = await devtools.send('DOM.querySelector', { nodeId: root.nodeId, selector: `[data-arabic-face="${at}"]` })
      if (!nodeId) continue
      const { fonts } = await devtools.send('CSS.getPlatformFontsForNode', { nodeId })
      if (fonts.length > 0 && !fonts.some(({ familyName, isCustomFont }) => isCustomFont && /Arabic/.test(familyName)))
        if (stands >= 0) met.push(stands)
        else faults.push({ kind: 'face', words, wrong: `drawn in ${fonts.map(({ familyName }) => familyName).join(' and ')}, not in an Arabic face of the studio’s`, place })
    }
    return { faults, met }
  } finally {
    await devtools.detach()
  }
}

/** What each page has asked for and not been given yet, and when the last of it came. */
const asked = new WeakMap<Page, { waiting: Set<Request>; came: number }>()
/** React holds a screen that was fetched for up to 300 ms after it has come. */
const DRAWN_BY = 400

/** Watches what a page asks for, so that a screen fetched as it opens is waited for and not measured empty. */
function watch(page: Page): { waiting: Set<Request>; came: number } {
  const known = asked.get(page)
  if (known) return known
  const mine = { waiting: new Set<Request>(), came: 0 }
  asked.set(page, mine)
  page.on('request', (one) => void (/script|stylesheet|font/.test(one.resourceType()) && mine.waiting.add(one)))
  for (const over of ['requestfinished', 'requestfailed'] as const) page.on(over as 'requestfinished', (one) => void (mine.waiting.delete(one) && (mine.came = Date.now())))
  return mine
}

/** The screen stands still: all of it has come, nothing in it changes, and its words are in their own faces. */
async function still(page: Page): Promise<void> {
  const fetched = watch(page)
  for (let quiet = 0, tries = 0; quiet < 2 && tries < 100; tries++) {
    const changed = await page.evaluate(
      () =>
        new Promise<boolean>((done) => {
          let any = false
          const watcher = new MutationObserver(() => (any = true))
          watcher.observe(document.body, { childList: true, subtree: true })
          setTimeout(() => (watcher.disconnect(), done(any || document.querySelector('.app-shell__view-loading') !== null)), 60)
        }),
    )
    quiet = changed || fetched.waiting.size > 0 || Date.now() - fetched.came < DRAWN_BY ? 0 : quiet + 1
  }
  await page.evaluate(async () => {
    const soon = new Promise((done) => setTimeout(done, 1_500))
    const frame = () => new Promise((done) => requestAnimationFrame(done))
    await frame()
    await Promise.race([document.fonts.ready, soon])
    await Promise.race([Promise.all(document.getAnimations().filter((one) => one.effect?.getTiming().iterations !== Infinity).map((one) => one.finished.catch(() => {}))), soon])
    await frame()
  })
}

/**
 * One part of the walk: it looks at each screen it is brought to, and says at the end every fault it met,
 * every step it could not take and every screen of its part that never came up. A fault leaves a picture.
 */
export class ArabicWalk {
  private readonly faults = new Map<string, string>()
  private readonly lost: string[] = []
  private readonly met = new Set<number>()
  private readonly missing: Map<string, string>
  /** Only Chromium says which face drew a word, so only there can a row about faces be out of date. */
  private facesRead = false
  screens = 0

  constructor(
    private readonly part: Part,
    private readonly info: TestInfo,
  ) {
    this.missing = notSeen(part)
  }

  private pictureOf(screen: string): string {
    return this.info.outputPath(`${screen.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 80)}.png`)
  }

  /** Measures what is on the screen now. */
  async look(page: Page, screen: string): Promise<void> {
    await still(page)
    this.screens += 1
    for (const [file, selector] of this.missing) if (await page.locator(selector).first().isVisible()) this.missing.delete(file)
    const { faults, met } = await page.evaluate(inThePage, STANDS.map(({ fault, at }) => ({ fault, at })))
    if (page.context().browser()?.browserType().name() === 'chromium') {
      this.facesRead = true
      const drawn = await faces(page)
      faults.push(...drawn.faults)
      met.push(...drawn.met)
    }
    met.forEach((at) => this.met.add(at))
    const fresh = faults.filter(({ kind, words, place }) => !this.faults.has(`${kind} ${place} ${words}`))
    if (fresh.length === 0) return
    const picture = this.pictureOf(screen)
    await page.screenshot({ path: picture })
    for (const { kind, words, wrong, place } of fresh) this.faults.set(`${kind} ${place} ${words}`, `${screen}: “${words}”: ${wrong} (${kind}).\n    ${place}\n    ${picture}`)
  }

  /** A step of the walk and the look after it. One that cannot be taken is said at the end, and the walk goes on. */
  async to(page: Page, screen: string, step: () => Promise<unknown>): Promise<boolean> {
    watch(page)
    try {
      await step()
    } catch (error) {
      const picture = this.pictureOf(screen)
      await page.screenshot({ path: picture }).catch(() => {})
      this.lost.push(`${screen}: ${String(error).split('\n').filter((line, at) => at === 0 || /waiting for|intercepts|not visible|Received/.test(line)).slice(0, 3).map((line) => line.trim()).join(' ').slice(0, 300)}\n    ${picture}`)
      return false
    }
    await this.look(page, screen)
    return true
  }

  end(): void {
    const old = STANDS.filter(({ fault, met }, at) => met === this.part && !this.met.has(at) && (fault !== 'face' || this.facesRead)).map(({ fault, at }) => `${fault}, ${at}`)
    const said = [
      ['Arabic that is not right', [...this.faults.values()]],
      ['Screens this walk could not come to', this.lost],
      ['Screens of this part that never came up (e2e/arabicScreens.ts)', [...this.missing].map(([file, selector]) => `${file}: nothing on any screen was ${selector}`)],
      ['Rows of STANDS that nothing here needs any more: take them out', old],
    ] as const
    expect(said.filter(([, each]) => each.length > 0).map(([what, each]) => `${what}: ${each.length}\n  ${each.join('\n  ')}`).join('\n\n'), `${this.screens} screens, ${this.part}`).toBe('')
  }
}
