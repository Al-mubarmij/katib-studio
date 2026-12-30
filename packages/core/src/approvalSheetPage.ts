/**
 * WHAT THE POSTS TO APPROVE DO, on their own link (ADR 0258 point 15): Approve and Request a change under
 * each, how many wait for an answer, and what has been answered folded to a line.
 *
 * WHAT SHE SAID IS KEPT HERE FIRST. An answer is written on this phone as it is given, with a key of its own,
 * and goes to the server in its turn: with no connection it says that it has not been sent, goes by
 * itself when there is one, and arrives once however often it was tried. The name typed for the first,
 * what is being written and what she asked for stay here too, for this link alone, so that tomorrow the
 * page is where she left it.
 *
 * A YES IS TO WHAT WAS SEEN. While a post's picture is on its way, Approve waits for it; the words stand in its
 * place till then, and a change can be asked for all the same.
 *
 * WHAT CHANGED SINCE comes first. An answer is to one wording of a post (`approvalSheet.ts`): new words
 * under an old answer stand at the top and say so, and everything else is where it was.
 *
 * No string is read as markup (ADR 0254). Precedent: `docs/studio/reference/patterns/an-answer-on-each-post.md`.
 */
import { HANDOFF_PAGE_LIMITS, type NewAnswerRequest, type ShownAnswer } from './handoffPage'
import { dirOfText } from './passageLanguage'
import type { copyOnSheet, followSheet, momentOnSheet, SheetServer } from './sheetFollow'
import type { SheetPictures } from './sheetPictures'

export interface ApprovalHost extends SheetServer {
  /** `refused` is one the server will not have, however often it is sent. */
  answer: (request: NewAnswerRequest) => Promise<ShownAnswer | 'ended' | 'refused' | null>
  /** The page has its words, or new ones: what else belongs on them can be put there. */
  laid: () => void
  pictures: SheetPictures
  /** The name typed on this page for something else, and the one typed here. */
  name: { get: () => string; set: (name: string) => void }
}

type Verdict = 'approved' | 'change'
/** An answer given here, until the server has it. */
interface Given {
  key: string
  on: string
  said: Verdict
  body: string
  authorName: string
  authorDir: 'ltr' | 'rtl'
  createdAt: string
  /** It was tried and did not arrive. */
  waits?: boolean
}
interface Kept {
  name: string
  mine: Given[]
  /** What the server last said, so that the page opens as it was left. */
  answers: ShownAnswer[]
  /** The words of what was asked for here, by the mark they were asked on. */
  asked: Record<string, string>
  /** What is being written, by the post. */
  drafts: Record<string, string>
}

const WORDS = {
  en: {
    waiting: 'Waiting', approved: 'Approved', changes: 'Change requested', approve: 'Approve', request: 'Request a change', what: 'What to change',
    name: 'Your name', send: 'Send', cancel: 'Cancel', needName: 'Type your name first.', needBody: 'Write the comment first.',
    asks: 'Changes', published: 'Published', changed: 'Changed since your answer', waits: 'Not sent yet', ended: 'This link has ended.', previous: 'Previous', next: 'Next', copy: 'Copy', copied: 'Copied', selected: 'Selected', comma: ', ',
  },
  ar: {
    waiting: 'بانتظار ردّك', approved: 'موافقة', changes: 'طُلب تعديل', approve: 'موافقة', request: 'طلب تعديل', what: 'ما الذي تريد تعديله؟',
    name: 'اسمك', send: 'إرسال', cancel: 'إلغاء', needName: 'اكتب اسمك أولًا.', needBody: 'اكتب التعليق أولًا.',
    asks: 'تعديل', published: 'نُشر', changed: 'تغيّر بعد ردّك', waits: 'لم يُرسل بعد', ended: 'انتهى هذا الرابط.', previous: 'السابق', next: 'التالي', copy: 'نسخ', copied: 'نُسخ', selected: 'حُدِّد النص', comma: '، ',
  },
}

/** After something folds, how long a press on what came under the finger does nothing. */
const SETTLES = 600

export function runApprovalSheet(moment: typeof momentOnSheet, follow: typeof followSheet, put: typeof copyOnSheet, host: ApprovalHost): void {
  const { body } = document
  const language = document.documentElement.lang || 'en'
  const words = language.startsWith('ar') ? WORDS.ar : WORDS.en
  const numerals = body.dataset.numerals ?? 'latn'
  const place = `katib.approve.${location.pathname}`

  const kept: Kept = { name: '', mine: [], answers: [], asked: {}, drafts: {} }
  try {
    Object.assign(kept, JSON.parse(localStorage.getItem(place) ?? '{}'))
  } catch {
    // A phone that keeps nothing: what is answered goes as it is given.
  }
  if (kept.name) host.name.set(kept.name)
  const nameNow = () => (kept.name ||= host.name.get().trim())
  const keep = () => {
    try {
      localStorage.setItem(place, JSON.stringify(kept))
    } catch {
      // As above.
    }
  }
  /** Answers the server took from here since the page opened: a reading begun before one has it not. */
  const taken = new Map<string, ShownAnswer>()
  /** The answered posts that are open to be read again. */
  const open = new Set<string>()
  /** The slide each carousel is at. */
  const slides = new Map<string, number>()
  let filter: { said: Verdict; of: ReadonlySet<string> } | null = null
  let ended = false
  let quiet = 0

  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] => {
    const element = document.createElement(tag)
    if (className) element.className = className
    element.textContent = text
    return element
  }
  const buttonOf = (text: string, key: string, press?: () => void, className = '') => {
    const button = make('button', className, text)
    button.type = press ? 'button' : 'submit'
    button.dataset.key = key
    if (press) button.addEventListener('click', press)
    return button
  }
  const main = () => document.querySelector('main')!
  const things = () => [...document.querySelectorAll<HTMLElement>('article[data-of]')]
  const ofAll = (on: string) => on.split('.')[0]!
  const at = <E extends HTMLElement>(thing: HTMLElement, name: string) => thing.querySelector<E>(name)!

  const said = make('p', 'only-heard')
  said.setAttribute('role', 'status')
  const over = make('p', 'over')
  over.setAttribute('role', 'alert')
  over.hidden = true
  main().before(over)
  body.append(said)

  /** How one stands: the last answer to the words it has now, or that there was one to others. */
  const standing = ({ dataset: { on = '', of = '', out } }: HTMLElement) => {
    const last = (answers: readonly { on: string; said: string; createdAt: string }[]) => answers.filter((one) => one.on === on).sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1)).at(-1)
    const mine = kept.mine.filter((one) => one.on === on).at(-1)
    const now = mine ?? last(kept.answers)
    const before = !now && [...kept.answers, ...kept.mine].some((one) => one.on !== on && ofAll(one.on) === of)
    return { out: out !== undefined, said: now?.said as Verdict | undefined, when: now?.createdAt ?? '', waits: mine?.waits === true, changed: before && out === undefined }
  }
  const toldOf = (thing: HTMLElement) => {
    const { out, said: verdict, when, waits } = standing(thing)
    return [
      ...(out ? [words.published] : []),
      ...(verdict && !(out && verdict === 'approved') ? [verdict === 'approved' ? words.approved : words.changes, moment(when, body.dataset.zone ?? '', language, numerals, true)] : []),
      ...(waits ? [words.waits] : []),
    ].join(words.comma)
  }

  const draw = () => {
    over.hidden = !ended
    over.textContent = ended ? words.ended : ''
    const count = { waiting: 0, approved: 0, change: 0 }
    for (const thing of things()) {
      const { of = '', on = '' } = thing.dataset
      const { out, said: verdict, changed } = standing(thing)
      if (!out) count[verdict ?? 'waiting'] += 1
      const folds = out || verdict !== undefined
      const shut = folds && !open.has(of)
      const [title, name, fold, state] = [at(thing, 'h2'), at(thing, 'h2 .name'), at(thing, '.fold'), at(thing, '.fold .state')]
      title.classList.toggle('only-heard', !folds && title.dataset.named === undefined)
      name.hidden = folds
      fold.hidden = !folds
      fold.setAttribute('aria-expanded', String(!shut))
      state.textContent = toldOf(thing)
      state.classList.toggle('is-yes', out || verdict === 'approved')
      at(thing, '.look').hidden = shut
      at(thing, '.foot').hidden = shut || (ended && at(thing, '.foot form').hidden)
      at(thing, '.changed').hidden = !changed
      const words = verdict === 'change' ? (kept.asked[on] ?? '') : ''
      at(thing, '.asked').hidden = words === ''
      at(thing, '.asked').textContent = words
      at(thing, '.asked').dir = dirOfText(words)
      const yes = at<HTMLButtonElement>(thing, '.yes')
      yes.hidden = out || verdict === 'approved'
      yes.disabled = !host.pictures.here(at(thing, '.look'))
      thing.hidden = filter !== null && !filter.of.has(of)
    }
    for (const [button, name, number] of [[counts[0], words.waiting, count.waiting], [counts[1], words.approved, count.approved], [counts[2], words.asks, count.change]] as const) {
      button!.textContent = `${name} ${number.toLocaleString(`en-u-nu-${numerals}`)}`
      const pressed = (button!.dataset.said ?? '') === (filter?.said ?? '')
      button!.setAttribute('aria-pressed', String(pressed))
      button!.disabled = number === 0 && !pressed && button !== counts[0]
    }
  }
  const counts = (['', 'approved', 'change'] as const).map((verdict) => {
    const button = buttonOf('', `count ${verdict}`, () => {
      filter = verdict === '' ? null : { said: verdict, of: new Set(things().flatMap((thing) => (!standing(thing).out && standing(thing).said === verdict ? [thing.dataset.of!] : []))) }
      draw()
    })
    button.dataset.said = verdict
    return button
  })

  const say = (text: string) => {
    said.textContent = ''
    setTimeout(() => (said.textContent = text), 50)
  }

  let sending = false
  const send = async () => {
    if (sending) return
    sending = true
    try {
      const tried = new Set<string>()
      for (let one = kept.mine[0]; one; one = kept.mine.find(({ key: other }) => !tried.has(other))) {
        tried.add(one.key)
        const { key, on, said: verdict, body: text, authorName, authorDir } = one
        const answer = await host.answer({ key, on, said: verdict, body: text, authorName, authorDir }).catch(() => null)
        if (answer === 'refused') {
          one.waits = true
          continue
        }
        if (answer === null || answer === 'ended') {
          if (answer === 'ended') ended = true
          for (const waiting of kept.mine) waiting.waits = true
          break
        }
        taken.set(answer.id, answer)
        kept.answers = [...kept.answers.filter(({ id }) => id !== answer.id), answer]
        kept.mine = kept.mine.filter((other) => other !== one)
        keep()
      }
    } finally {
      sending = false
      keep()
      draw()
    }
  }

  const give = (thing: HTMLElement, verdict: Verdict, text: string) => {
    const { of = '', on = '' } = thing.dataset
    const authorDir = getComputedStyle(at(thing, 'textarea')).direction === 'rtl' ? 'rtl' : 'ltr'
    kept.mine.push({ key: crypto.randomUUID(), on, said: verdict, body: text, authorName: nameNow(), authorDir, createdAt: new Date().toISOString() })
    if (verdict === 'change') kept.asked[on] = text
    delete kept.drafts[of]
    keep()
    open.delete(of)
    shut(thing)
    draw()
    // It folds where it stood, and what comes up under the finger waits until the finger has gone.
    quiet = Date.now() + SETTLES
    hold(SETTLES)
    if (thing.getBoundingClientRect().top < 0) thing.scrollIntoView()
    at(thing, '.fold').focus({ preventScroll: true })
    say(toldOf(thing))
    void send().then(() => ask(0))
  }

  const shut = (thing: HTMLElement) => {
    at(thing, '.foot form').hidden = true
    at(thing, '.acts').hidden = false
    at(thing, '.failed').textContent = ''
  }
  const compose = (thing: HTMLElement, verdict: Verdict, focus = true) => {
    const [form, who, what] = [at<HTMLFormElement>(thing, '.foot form'), at<HTMLInputElement>(thing, 'input'), at<HTMLTextAreaElement>(thing, 'textarea')]
    form.dataset.said = verdict
    form.hidden = false
    at(thing, '.acts').hidden = true
    who.parentElement!.hidden = nameNow() !== ''
    what.parentElement!.hidden = verdict === 'approved'
    at(thing, 'form .yes-send').textContent = verdict === 'approved' ? words.approve : words.send
    if (focus) (nameNow() === '' ? who : what).focus()
  }

  /** What a page that only reads does not have. */
  const furnish = () => {
    const group = make('div', 'counts')
    group.setAttribute('role', 'group')
    group.append(...counts)
    // Over the posts, under what is told before them; with no post there is nothing to count.
    ;(main().querySelector('.told') ?? at(main(), 'h1')).after(group)
    group.hidden = things().length === 0
    for (const box of main().querySelectorAll<HTMLElement>('[data-text]')) {
      const text = at(box, 'pre')
      text.id = `${at(box, 'h2').id}-text`
      const button = buttonOf(words.copy, `copy ${box.dataset.sectionId}`, () => {
        void put(text).then((done) => {
          button.textContent = done ? words.copied : words.selected
          say(button.textContent)
          setTimeout(() => (button.textContent = words.copy), 2_000)
        })
      })
      button.setAttribute('aria-describedby', text.id)
      at(box, 'header').append(button)
    }
    for (const thing of things()) {
      const { of = '' } = thing.dataset
      const title = at(thing, 'h2')
      if (!title.classList.contains('only-heard')) title.dataset.named = ''
      const name = make('span', 'name')
      name.append(...title.childNodes)
      const fold = buttonOf('', `fold ${of}`, () => {
        if (!open.delete(of)) open.add(of)
        draw()
      }, 'fold')
      const again = make('span')
      again.append(...[...name.childNodes].map((node) => node.cloneNode(true)))
      fold.append(again, make('span', 'state'))
      title.append(name, fold)
      title.after(make('p', 'changed', words.changed))

      for (const list of thing.querySelectorAll<HTMLElement>('.slides')) {
        const plates = [...list.children] as HTMLElement[]
        const here = () => {
          const middle = list.getBoundingClientRect().left + list.clientWidth / 2
          return plates.findIndex((plate) => plate.getBoundingClientRect().left <= middle && plate.getBoundingClientRect().right >= middle)
        }
        const go = (to: number, smooth = true) => {
          const plate = plates[to]
          if (plate) list.scrollBy({ left: plate.getBoundingClientRect().left - list.getBoundingClientRect().left, behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' })
        }
        const turn = make('div', 'turn')
        const [back, on] = [buttonOf(words.previous, `previous ${of}`, () => go(here() - 1)), buttonOf(words.next, `next ${of}`, () => go(here() + 1))]
        const stand = () => {
          const place = here()
          if (place >= 0) slides.set(of, place)
          back.disabled = (slides.get(of) ?? 0) === 0
          on.disabled = slides.get(of) === plates.length - 1
        }
        turn.append(back, on)
        list.after(turn)
        go(slides.get(of) ?? 0, false)
        stand()
        list.addEventListener('scroll', stand, { passive: true })
      }

      const foot = make('div', 'foot')
      const acts = make('div', 'acts')
      acts.append(
        buttonOf(words.approve, `yes ${of}`, () => (nameNow() === '' ? compose(thing, 'approved') : give(thing, 'approved', '')), 'yes'),
        buttonOf(words.request, `ask ${of}`, () => compose(thing, 'change'), 'ask'),
      )
      const form = make('form')
      form.noValidate = true
      form.hidden = true
      const field = (text: string, control: HTMLInputElement | HTMLTextAreaElement, most: number) => {
        control.dir = 'auto'
        control.maxLength = most
        const label = make('label', '', text)
        label.append(control)
        return label
      }
      const who = make('input')
      who.type = 'text'
      who.autocomplete = 'name'
      const what = make('textarea')
      what.rows = 3
      what.value = kept.drafts[of] ?? ''
      what.addEventListener('input', () => {
        kept.drafts[of] = what.value
        keep()
      })
      const failed = make('p', 'failed')
      failed.setAttribute('role', 'alert')
      const both = make('div', 'acts-form acts')
      both.append(buttonOf('', `send ${of}`, undefined, 'yes yes-send'), buttonOf(words.cancel, `cancel ${of}`, () => {
        shut(thing)
        at(thing, form.dataset.said === 'approved' ? '.foot .yes' : '.ask').focus()
      }))
      form.append(field(words.name, who, HANDOFF_PAGE_LIMITS.nameChars), field(words.what, what, HANDOFF_PAGE_LIMITS.commentChars), failed, both)
      form.addEventListener('submit', (event) => {
        event.preventDefault()
        const verdict = form.dataset.said as Verdict
        const [name, text] = [nameNow() || who.value.trim(), verdict === 'approved' ? '' : what.value.trim()]
        if (name === '' || (verdict === 'change' && text === '')) {
          failed.textContent = name === '' ? words.needName : words.needBody
          return (name === '' ? who : what).focus()
        }
        kept.name = name
        host.name.set(name)
        what.value = ''
        give(thing, verdict, text)
      })
      const asked = make('p', 'asked')
      foot.append(acts, form)
      thing.append(asked, foot)
      // What was being written when the page was left.
      if (what.value.trim() !== '' && !standing(thing).out) compose(thing, 'change', false)
    }
  }

  const lay = () => host.pictures.lay(draw)
  /** What changed since an answer, before the rest. */
  const first = () => counts[0]!.parentElement!.after(...things().filter((thing) => standing(thing).changed))
  /** The page opens on the first that waits. */
  let moved = false
  const begin = () => {
    if (moved || scrollY > 0) return
    first()
    draw()
    const waiting = things().find((thing) => !standing(thing).out && standing(thing).said === undefined)
    if (waiting && waiting !== things()[0]) waiting.scrollIntoView()
  }

  const { ask, hold } = follow(host, {
    send,
    heard: (answers) => {
      const heard = answers.filter(({ said: verdict }) => verdict === 'approved' || verdict === 'change')
      const ids = new Set(heard.map(({ id }) => id))
      kept.answers = [...heard, ...[...taken.values()].filter(({ id }) => !ids.has(id))]
      keep()
      begin()
      moved = true
    },
    ended: () => (ended = true),
    swap: (next) => {
      main().replaceWith(document.importNode(next.querySelector('main')!, true))
      furnish()
      first()
      draw()
      lay()
      host.laid()
    },
    draw,
    marked: () => [...document.querySelectorAll<HTMLElement>('article:not([hidden]), article:not([hidden]) section[data-section-id]')].filter((one) => one.offsetParent !== null),
    nameOf: (one) => one.dataset.of ?? `${one.closest<HTMLElement>('article')!.dataset.of} ${one.dataset.sectionId}`,
    busy: () => [...document.querySelectorAll('article form:not([hidden])')].some((form) => form.contains(document.activeElement)),
  })

  history.scrollRestoration = 'manual'
  furnish()
  draw()
  begin()
  lay()
  addEventListener('click', (event) => {
    if (event.detail > 0 && Date.now() < quiet) {
      event.stopPropagation()
      event.preventDefault()
    }
  }, true)
  for (const kind of ['pointerdown', 'keydown', 'wheel']) addEventListener(kind, () => (moved = true), { once: true, capture: true, passive: true })
  host.laid()
  void ask(0)
}
