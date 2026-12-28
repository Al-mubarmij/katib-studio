/**
 * WHAT A SHEET TO POST FROM DOES IN A BROWSER (ADR 0258 point 14): a day's posts gone through one at a
 * time, each text copied whole, Published said and taken back. The page itself, which reads without any of
 * this, is `postingSheet.ts`'s.
 *
 * ONE SCRIPT, TWO PLACES. The file in Hand off carries it as text (`sheetScript`), and works with no
 * internet; the page on the server has it from the server's own script, with a `SheetHost` to say
 * Published to (`apps/share/src/client/sheet.ts`). So each function below holds everything it uses:
 * nothing outside it is there when its text is run.
 *
 * NOTHING SHE PRESSED IS LOST. A press is kept on the phone until the server has it. Nothing is said to
 * be copied that was not: where a browser refuses, the words are selected for her instead.
 *
 * WORDS NEVER CHANGE UNDER A PRESS. What the writer has changed goes in once her finger is up and the
 * moment after it has passed, and the page stays where it was.
 *
 * Elements and words only: no string is read as markup but the server's own page, by the browser's own
 * reader, which runs nothing in it (ADR 0254).
 */
import type { Pressed, ShownAnswer } from './handoffPage'

/** The server, where there is one. Null is no answer. */
export interface SheetHost {
  read: () => Promise<{ answers: readonly ShownAnswer[]; writtenAt: string | null } | 'ended' | null>
  press: (on: string, said: Pressed) => Promise<ShownAnswer | 'ended' | null>
  /** The page as it is now, with when it was written on its body. */
  page: () => Promise<Document | null>
}

/** "14 March, 09:20", in the sheet's own time, language and numerals. */
export function momentOnSheet(iso: string, zone: string, language: string, numerals: string): string {
  const at = new Date(iso)
  const arabic = language.split('-')[0] === 'ar'
  const write = (parts: Intl.DateTimeFormatOptions) => {
    const base: Intl.DateTimeFormatOptions = { ...parts, calendar: 'gregory', numberingSystem: numerals }
    const locale = language === 'en' ? 'en-GB' : language
    try {
      return at.toLocaleString(locale, { ...base, timeZone: zone })
    } catch {
      return at.toLocaleString(locale, base)
    }
  }
  return `${write({ day: 'numeric', month: 'long' })}${arabic ? '، ' : ', '}${write({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}`
}

export function runPostingSheet(moment: typeof momentOnSheet, host: SheetHost | null): void {
  interface Press {
    said: 'published' | 'not-published'
    createdAt: string
    /** It was tried and did not arrive. */
    waits?: boolean
  }
  const { body } = document
  const language = document.documentElement.lang || 'en'
  const words = language.startsWith('ar')
    ? { copy: 'نسخ', copied: 'نُسخ', selected: 'حُدِّد النص', published: 'نُشر', undo: 'تراجع', previous: 'السابق', next: 'التالي', waits: 'لم يُرسل بعد', ended: 'انتهى هذا الرابط.', comma: '، ' }
    : { copy: 'Copy', copied: 'Copied', selected: 'Selected', published: 'Published', undo: 'Undo', previous: 'Previous', next: 'Next', waits: 'Not sent yet', ended: 'This link has ended.', comma: ', ' }
  const key = `katib.sheet.${host ? location.pathname : body.dataset.sheet}`
  const [AGAIN, SOON, MOMENT] = [60_000, 10_000, 2_000]

  /** What this phone pressed: until the server has it, or for good where there is no server. */
  const mine = new Map<string, Press>()
  try {
    for (const [on, press] of Object.entries(JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, Press>)) mine.set(on, press)
  } catch {
    // A phone that keeps nothing: what is pressed stands while the page is open.
  }
  const keep = () => {
    try {
      if (mine.size > 0) localStorage.setItem(key, JSON.stringify(Object.fromEntries(mine)))
      else localStorage.removeItem(key)
    } catch {
      // As above.
    }
  }
  const theirs = new Map<string, Press>()
  /** Published here with the words as they were before a change that came while the page was open. */
  const changedAfter = new Set<string>()
  let written = body.dataset.written ?? ''
  let ended = false
  /** Until when nothing on the page may move. */
  let still = 0
  let touched: Node | null = null
  let askedAt = 0
  let listAt = 0

  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] => {
    const element = document.createElement(tag)
    if (className) element.className = className
    element.textContent = text
    return element
  }
  const buttonOf = (text: string, name: string, className = '') => {
    const button = make('button', className, text)
    button.type = 'button'
    button.dataset.key = name
    return button
  }
  const main = () => document.querySelector('main')!
  const list = () => document.querySelector<HTMLElement>('.days')!
  const posts = () => [...document.querySelectorAll<HTMLElement>('article[data-post]')]
  const postAt = (hash: string) => posts().find(({ id }) => `#${id}` === decodeURIComponent(hash))
  const rowOf = ({ id }: HTMLElement) => [...document.querySelectorAll<HTMLElement>('.days a')].find((row) => row.getAttribute('href') === `#${id}`)
  const said = make('p', 'only-heard')
  said.setAttribute('role', 'status')
  const over = make('p', 'over')
  over.setAttribute('role', 'alert')
  over.hidden = true
  main().before(over)
  body.append(said)

  /** How one post stands: by the sheet, and by what was pressed since the sheet was made. */
  const standing = (post: HTMLElement) => {
    const on = post.dataset.post!
    const own = mine.get(on)
    const last = own ?? theirs.get(on)
    const seen = main().dataset.seen ?? ''
    const since = last !== undefined && ((own !== undefined && host !== null) || last.createdAt > seen)
    const published = since ? last.said === 'published' : post.dataset.state === 'published'
    const pressed = published && last?.said === 'published' ? last : null
    const again = pressed !== null && !own && since && pressed.createdAt > written
    const late = published && (changedAfter.has(on) || (post.dataset.late !== undefined && !again && !own) || (pressed !== null && !own && since && !again && post.dataset.fresh !== undefined))
    return { published, pressed, late, waits: own?.waits === true }
  }

  const draw = () => {
    over.hidden = !ended
    over.textContent = ended ? words.ended : ''
    for (const post of posts()) {
      const { published, pressed, late, waits } = standing(post)
      const row = rowOf(post)
      for (const place of [post, row]) for (const more of place?.querySelectorAll<HTMLElement>('.late') ?? []) more.hidden = !late
      const state = row?.querySelector<HTMLElement>('.state')
      if (state) {
        state.textContent = published ? words.published : (state.dataset.said ?? '')
        state.classList.toggle('is-out', published)
      }
      const [yes, line, undo] = ['.yes', '.said', '.undo'].map((name) => post.querySelector<HTMLElement>(name)!) as [HTMLElement, HTMLElement, HTMLElement]
      const held = post.dataset.state === 'held'
      yes.hidden = published ? !late : held
      const told = published ? [words.published, ...(pressed ? [moment(pressed.createdAt, body.dataset.zone ?? '', language, body.dataset.numerals ?? 'latn')] : []), ...(waits ? [words.waits] : [])].join(words.comma) : waits ? words.waits : ''
      if (line.textContent !== told) line.textContent = told
      line.classList.toggle('is-out', published)
      undo.hidden = !pressed
    }
  }

  const say = (text: string) => {
    said.textContent = ''
    setTimeout(() => (said.textContent = text), 50)
  }

  /** Copies the words exactly as they stand, or selects them. */
  const copy = async (button: HTMLElement, from: HTMLElement) => {
    const text = from.textContent ?? ''
    let done = false
    try {
      await navigator.clipboard.writeText(text)
      done = true
    } catch {
      const range = document.createRange()
      range.selectNodeContents(from)
      const selection = getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      const put = (event: ClipboardEvent) => {
        if (!event.clipboardData) return
        event.clipboardData.setData('text/plain', text)
        event.preventDefault()
        done = true
      }
      document.addEventListener('copy', put, true)
      try {
        done = document.execCommand('copy') && done
      } catch {
        done = false
      }
      document.removeEventListener('copy', put, true)
      if (done) selection?.removeAllRanges()
    }
    button.textContent = done ? words.copied : words.selected
    say(button.textContent)
    still = Math.max(still, Date.now() + MOMENT)
    setTimeout(() => (button.textContent = words.copy), MOMENT)
  }

  let sending = false
  const send = async () => {
    if (!host || sending) return
    sending = true
    try {
      for (const [on, press] of [...mine]) {
        const answer = await host.press(on, press.said).catch(() => null)
        if (answer === 'ended') ended = true
        if (answer === null || answer === 'ended') {
          if (mine.get(on) === press) mine.set(on, { ...press, waits: true })
          break
        }
        theirs.set(on, { said: press.said, createdAt: answer.createdAt })
        if (mine.get(on) === press) mine.delete(on)
      }
    } finally {
      sending = false
      keep()
      draw()
    }
  }
  const press = (post: HTMLElement, what: Press['said']) => {
    const on = post.dataset.post!
    const before = mine.get(on)
    mine.delete(on)
    const stood = standing(post)
    // Taken back before it was sent: there is nothing to say.
    if (!host || !before?.waits || stood.published !== (what === 'published') || stood.late) mine.set(on, { said: what, createdAt: new Date().toISOString() })
    if (what === 'published') changedAfter.delete(on)
    keep()
    draw()
    post.querySelector<HTMLElement>(what === 'published' ? '.undo' : '.yes')?.focus({ preventScroll: true })
    void send().then(() => ask(0))
  }

  /** What a page that only reads does not have: its buttons. */
  const furnish = () => {
    for (const post of posts()) {
      const on = post.dataset.post!
      // What stands in its row while it is not out: the stage that holds it, or nothing.
      const state = rowOf(post)?.querySelector<HTMLElement>('.state')
      if (state && post.dataset.state !== 'published') state.dataset.said = state.textContent ?? ''
      for (const text of post.querySelectorAll<HTMLElement>('[data-text]')) {
        const from = text.querySelector<HTMLElement>('pre')!
        const button = buttonOf(words.copy, `copy ${on} ${text.dataset.text}`)
        button.setAttribute('aria-describedby', text.querySelector('h3')!.id)
        button.addEventListener('click', () => void copy(button, from))
        text.querySelector('header')!.append(button)
      }
      const foot = make('div', 'foot')
      const line = make('p', 'said')
      line.setAttribute('role', 'status')
      const yes = buttonOf(words.published, `yes ${on}`, 'yes')
      yes.addEventListener('click', () => press(post, 'published'))
      const undo = buttonOf(words.undo, `undo ${on}`, 'undo')
      undo.addEventListener('click', () => press(post, 'not-published'))
      foot.append(line, yes, undo)
      const turn = make('nav', 'turn')
      const day = posts().filter(({ dataset }) => dataset.day === post.dataset.day)
      const at = day.indexOf(post)
      for (const [name, to] of [[words.previous, day[at - 1]], [words.next, day[at + 1]]] as const) {
        const button = buttonOf(name, `${name} ${on}`)
        button.disabled = !to
        button.addEventListener('click', () => {
          // Back goes to the days, however many posts were gone through.
          history.replaceState(null, '', `#${to!.id}`)
          show(true)
        })
        turn.append(button)
      }
      post.append(foot, turn)
    }
  }

  /** The days, or the post the address names. */
  const show = (moved: boolean) => {
    const open = location.hash.length > 1 ? postAt(location.hash) : undefined
    const was = posts().find((post) => !post.hidden)
    if (!list().hidden) listAt = scrollY
    list().hidden = open !== undefined
    for (const post of posts()) post.hidden = post !== open
    if (!moved) return
    if (open) {
      scrollTo(0, 0)
      open.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
      void ask(SOON)
    } else {
      scrollTo(0, listAt)
      if (was) rowOf(was)?.focus({ preventScroll: true })
    }
  }

  /** The words as they are now, in the place of those that were. */
  const change = (next: Document) => {
    const fresh = next.querySelector('main')
    if (!fresh) return
    const read = (post: Element | undefined) => [...(post?.querySelectorAll('pre') ?? [])].map(({ textContent }) => textContent).join('\n\n')
    const now = new Map([...next.querySelectorAll<HTMLElement>('article[data-post]')].map((post) => [post.dataset.post!, post]))
    for (const post of posts()) {
      const [before, after] = [read(post), read(now.get(post.dataset.post!))]
      if (standing(post).published && before && after && before !== after) changedAfter.add(post.dataset.post!)
    }
    const focused = document.activeElement instanceof HTMLElement ? (document.activeElement.dataset.key ?? document.activeElement.getAttribute('href')) : null
    const marked = () => [...document.querySelectorAll<HTMLElement>('article:not([hidden]) [data-text], article:not([hidden]) .foot, .days:not([hidden]) li')]
    // What she is at: what she pressed last, the first that begins on the screen, or the one that fills it.
    const topOf = (one: HTMLElement) => one.getBoundingClientRect().top
    const begun = marked().filter((one) => topOf(one) >= 0 && topOf(one) < innerHeight)
    const place = begun.find((one) => touched && one.contains(touched)) ?? begun[0] ?? marked().find((one) => one.getBoundingClientRect().bottom > 0)
    const nameOf = (one: HTMLElement) => one.dataset.text ?? one.querySelector('a')?.getAttribute('href') ?? one.className
    const [name, top] = place ? [nameOf(place), topOf(place)] : ['', 0]
    main().replaceWith(document.importNode(fresh, true))
    written = next.body.dataset.written ?? written
    furnish()
    show(false)
    draw()
    const same = marked().find((one) => nameOf(one) === name)
    if (same && scrollY > 0) scrollBy(0, topOf(same) - top)
    if (focused) [...document.querySelectorAll<HTMLElement>('[data-key], .days a')].find((one) => (one.dataset.key ?? one.getAttribute('href')) === focused)?.focus({ preventScroll: true })
  }

  /** Asks the server what was pressed and whether there are newer words, no sooner than `after` the last time. */
  let asking = false
  const ask = async (after: number) => {
    if (!host || ended || asking || document.visibilityState !== 'visible' || Date.now() - askedAt < after) return
    asking = true
    askedAt = Date.now()
    try {
      if (mine.size > 0) await send()
      const answer = await host.read().catch(() => null)
      if (answer === 'ended') ended = true
      else if (answer) {
        for (const { on, said: what, createdAt } of answer.answers) if (what === 'published' || what === 'not-published') theirs.set(on, { said: what, createdAt })
        const next = answer.writtenAt !== null && answer.writtenAt !== written ? await host.page().catch(() => null) : null
        if (next) {
          while (Date.now() < still) await new Promise((wait) => setTimeout(wait, 100))
          change(next)
        }
      }
    } finally {
      asking = false
      draw()
    }
  }

  const down = ({ target }: Event) => {
    still = Infinity
    touched = target instanceof Node ? target : null
  }
  const up = () => (still = Date.now() + 600)
  addEventListener('pointerdown', down, true)
  for (const kind of ['pointerup', 'pointercancel']) addEventListener(kind, up, true)
  // The page left with a finger down. Not captured: a press that moves the focus is a blur inside the page.
  addEventListener('blur', up)
  addEventListener('keydown', (event) => (event.key === 'Enter' || event.key === ' ') && down(event), true)
  addEventListener('keyup', up, true)
  addEventListener('hashchange', () => show(true))
  history.scrollRestoration = 'manual'
  furnish()
  show(false)
  draw()
  if (location.hash === '' || !postAt(location.hash)) {
    // The first day that is not over stands at the top.
    let today = ''
    try {
      today = new Date().toLocaleDateString('en-CA', { timeZone: body.dataset.zone, calendar: 'gregory', numberingSystem: 'latn' })
    } catch {
      today = new Date().toLocaleDateString('en-CA')
    }
    const days = [...document.querySelectorAll<HTMLElement>('.days section[data-day]')]
    const first = days.findIndex(({ dataset }) => dataset.day! >= today)
    if (first > 0) days[first]!.scrollIntoView()
  }
  if (host) {
    void ask(0)
    setInterval(() => void ask(AGAIN), AGAIN / 4)
    document.addEventListener('visibilitychange', () => void ask(0))
    addEventListener('online', () => void ask(0))
    addEventListener('pageshow', ({ persisted }) => void (persisted && ask(0)))
  }
}

/** The script as a file carries it, with no server to say anything to. */
export const sheetScript = (): string => `(${String(runPostingSheet)})(${String(momentOnSheet)}, null)`.replaceAll('</', '<\\/')
