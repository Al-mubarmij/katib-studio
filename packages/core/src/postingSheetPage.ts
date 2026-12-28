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
 * What the writer has changed goes in while she looks, never under a press (`sheetFollow.ts`).
 *
 * Elements and words only: no string is read as markup but the server's own page, by the browser's own
 * reader, which runs nothing in it (ADR 0254).
 */
import type { Pressed, ShownAnswer } from './handoffPage'
import { copyOnSheet, followSheet, momentOnSheet, type SheetServer } from './sheetFollow'
import { picturesOnSheet } from './sheetPictures'

/** The server, where there is one. Null is no answer. */
export interface SheetHost extends SheetServer {
  press: (on: string, said: Pressed) => Promise<ShownAnswer | 'ended' | null>
}

export function runPostingSheet(moment: typeof momentOnSheet, follow: typeof followSheet, put: typeof copyOnSheet, picturesOn: typeof picturesOnSheet, host: SheetHost | null): void {
  interface Press {
    said: 'published' | 'not-published'
    createdAt: string
    /** It was tried and did not arrive. */
    waits?: boolean
  }
  const { body } = document
  const language = document.documentElement.lang || 'en'
  const words = language.startsWith('ar')
    ? { copy: 'نسخ', copied: 'نُسخ', selected: 'حُدِّد النص', published: 'نُشر', done: 'تم', undo: 'تراجع', previous: 'السابق', next: 'التالي', waits: 'لم يُرسل بعد', ended: 'انتهى هذا الرابط.', save: 'حفظ الصورة', saveAll: 'حفظ الصور', saved: 'حُفظت', comma: '، ' }
    : { copy: 'Copy', copied: 'Copied', selected: 'Selected', published: 'Published', done: 'Done', undo: 'Undo', previous: 'Previous', next: 'Next', waits: 'Not sent yet', ended: 'This link has ended.', save: 'Save picture', saveAll: 'Save pictures', saved: 'Saved', comma: ', ' }
  const key = `katib.sheet.${host ? location.pathname : body.dataset.sheet}`
  const [SOON, MOMENT] = [10_000, 2_000]
  const pictures = picturesOn(host && `${location.pathname}/pictures/`, language)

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
  let ended = false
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

  /** Something to do that is not a post is done, and not published. */
  const outWord = (post: HTMLElement) => (post.dataset.do === undefined ? words.published : words.done)
  /** How one post stands: by the sheet, and by what was pressed since the sheet was made. */
  const standing = (post: HTMLElement) => {
    const on = post.dataset.post!
    const own = mine.get(on)
    const last = own ?? theirs.get(on)
    const seen = main().dataset.seen ?? ''
    const since = last !== undefined && ((own !== undefined && host !== null) || last.createdAt > seen)
    const published = since ? last.said === 'published' : post.dataset.state === 'published'
    const pressed = published && last?.said === 'published' ? last : null
    const again = pressed !== null && !own && since && pressed.createdAt > written()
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
        state.textContent = published ? outWord(post) : (state.dataset.said ?? '')
        state.classList.toggle('is-out', published)
      }
      const [yes, line, undo] = ['.yes', '.said', '.undo'].map((name) => post.querySelector<HTMLElement>(name)!) as [HTMLElement, HTMLElement, HTMLElement]
      const held = post.dataset.state === 'held'
      yes.hidden = published ? !late : held
      const told = published ? [outWord(post), ...(pressed ? [moment(pressed.createdAt, body.dataset.zone ?? '', language, body.dataset.numerals ?? 'latn')] : []), ...(waits ? [words.waits] : [])].join(words.comma) : waits ? words.waits : ''
      if (line.textContent !== told) line.textContent = told
      line.classList.toggle('is-out', published)
      undo.hidden = !pressed
      const [save, its] = [post.querySelector<HTMLButtonElement>('.save'), post.querySelector('.pictures')]
      if (save && its) save.disabled = !pictures.here(its)
    }
  }

  const say = (text: string) => {
    said.textContent = ''
    setTimeout(() => (said.textContent = text), 50)
  }

  const copy = async (button: HTMLElement, from: HTMLElement) => {
    button.textContent = (await put(from)) ? words.copied : words.selected
    say(button.textContent)
    hold(MOMENT)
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
      const its = post.querySelector('.pictures')
      if (its) {
        const name = its.childElementCount > 1 ? words.saveAll : words.save
        const save = buttonOf(name, `save ${on}`, 'save')
        save.addEventListener('click', () => {
          void pictures
            .save(its)
            .catch(() => false)
            .then((done) => {
              if (!done) return
              save.textContent = words.saved
              say(words.saved)
              setTimeout(() => (save.textContent = name), MOMENT)
            })
        })
        its.after(save)
      }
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
      const yes = buttonOf(outWord(post), `yes ${on}`, 'yes')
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
  const swap = (next: Document) => {
    const fresh = next.querySelector('main')!
    const read = (post: Element | undefined) => [...(post?.querySelectorAll('pre') ?? [])].map(({ textContent }) => textContent).join('\n\n')
    const now = new Map([...next.querySelectorAll<HTMLElement>('article[data-post]')].map((post) => [post.dataset.post!, post]))
    for (const post of posts()) {
      const [before, after] = [read(post), read(now.get(post.dataset.post!))]
      if (standing(post).published && before && after && before !== after) changedAfter.add(post.dataset.post!)
    }
    main().replaceWith(document.importNode(fresh, true))
    furnish()
    show(false)
    draw()
    pictures.lay(draw)
  }

  const { ask, hold, written } = follow(host, {
    send: async () => {
      if (mine.size > 0) await send()
    },
    heard: (answers) => {
      for (const { on, said: what, createdAt } of answers) if (what === 'published' || what === 'not-published') theirs.set(on, { said: what, createdAt })
    },
    ended: () => (ended = true),
    swap,
    draw,
    marked: () => [...document.querySelectorAll<HTMLElement>('article:not([hidden]) [data-text], article:not([hidden]) .foot, .days:not([hidden]) li')],
    nameOf: (one) => one.dataset.text ?? one.querySelector('a')?.getAttribute('href') ?? one.className,
  })
  addEventListener('hashchange', () => show(true))
  history.scrollRestoration = 'manual'
  furnish()
  show(false)
  draw()
  pictures.lay(draw)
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
  void ask(0)
}

/** The script as a file carries it, with no server to say anything to. */
export const sheetScript = (): string => `(${String(runPostingSheet)})(${String(momentOnSheet)}, ${String(followSheet)}, ${String(copyOnSheet)}, ${String(picturesOnSheet)}, null)`.replaceAll('</', '<\\/')
