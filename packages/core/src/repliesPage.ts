/**
 * WHAT A PAGE OF REPLIES DOES IN A BROWSER (ADR 0258 point 18): it is searched by the word somebody used,
 * and each wording is copied whole. The page itself, which reads without any of this, is `replies.ts`'s.
 *
 * ONE SCRIPT, TWO PLACES, as the sheet to post from (`postingSheetPage.ts`): each function here holds
 * everything it uses, since the file in Hand off carries them as text. On a link the writer's changes go
 * in while the page is open (`sheetFollow.ts`). Nothing pressed here is said to anybody.
 */
import { copyOnSheet, followSheet, type SheetServer } from './sheetFollow'

/** A text as it is searched: without case, accents and marks, whichever hamza, final letter or digits it was typed with. */
export function searchedOnSheet(text: string): string {
  const FOLDED: Record<string, string> = { أ: 'ا', إ: 'ا', آ: 'ا', ٱ: 'ا', ى: 'ي', ئ: 'ي', ؤ: 'و', ة: 'ه', ک: 'ك', ی: 'ي' }
  return text
    .normalize('NFC')
    .replace(/[أإآٱىئؤةکی]/g, (letter) => FOLDED[letter]!)
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .normalize('NFD')
    .replace(/[\p{M}ـ]/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function runReplies(follow: typeof followSheet, put: typeof copyOnSheet, searched: typeof searchedOnSheet, host: SheetServer | null): void {
  const words = (document.documentElement.lang || 'en').startsWith('ar')
    ? { search: 'بحث', none: 'لا نتائج.', copy: 'نسخ', copied: 'نُسخ', selected: 'حُدِّد النص', ended: 'انتهى هذا الرابط.' }
    : { search: 'Search', none: 'No results.', copy: 'Copy', copied: 'Copied', selected: 'Selected', ended: 'This link has ended.' }
  const MOMENT = 2_000
  const main = () => document.querySelector('main')!
  const replies = () => [...document.querySelectorAll<HTMLElement>('[data-reply]')]

  const said = document.createElement('p')
  said.className = 'only-heard'
  said.setAttribute('role', 'status')
  document.body.append(said)
  const over = document.createElement('p')
  over.className = 'over'
  over.setAttribute('role', 'alert')
  over.hidden = true
  main().before(over)

  const field = document.createElement('input')
  Object.assign(field, { type: 'search', placeholder: words.search, autocomplete: 'off', enterKeyHint: 'search' })
  field.dataset.key = 'search'
  field.setAttribute('aria-label', words.search)
  const find = document.createElement('div')
  find.className = 'find'
  find.setAttribute('role', 'search')
  find.append(field)
  const none = document.createElement('p')
  none.className = 'none'
  none.setAttribute('role', 'status')

  /** The replies with every word typed, in what people write, in a wording or in the notes: a word from its
   *  start, whatever Arabic joins to the front of it on either side, «القهوة» and «والقهوة» for «قهوة». */
  const show = () => {
    const wanted = searched(field.value).split(' ').filter(Boolean).map((word) => new RegExp(`(?:^| )[وف]?(?:[بكل]?ال|لل|[بكلس])?${word.replace(/^[وف]?ال(?=\S{2})/, '')}`))
    let found = 0
    for (const reply of replies()) {
      const text = searched([...reply.querySelectorAll('h2, .notes, pre')].map(({ textContent }) => textContent).join(' '))
      reply.hidden = !wanted.every((word) => word.test(text))
      if (!reply.hidden) found += 1
    }
    none.textContent = found === 0 && wanted.length > 0 ? words.none : ''
  }

  const furnish = () => {
    main().querySelector('h1')!.after(find, none)
    for (const box of document.querySelectorAll<HTMLElement>('[data-text]')) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = words.copy
      button.dataset.key = `copy ${box.closest<HTMLElement>('[data-reply]')!.dataset.reply} ${box.dataset.text}`
      const text = box.querySelector('pre')!
      text.id = `${box.querySelector('h3')!.id}-text`
      button.setAttribute('aria-describedby', text.id)
      button.addEventListener('click', () => {
        void put(text).then((done) => {
          button.textContent = done ? words.copied : words.selected
          said.textContent = ''
          setTimeout(() => (said.textContent = button.textContent), 50)
          hold(MOMENT)
          setTimeout(() => (button.textContent = words.copy), MOMENT)
        })
      })
      box.querySelector('header')!.append(button)
    }
    show()
  }

  field.addEventListener('input', () => {
    // Its own way once there is something in it; before that, the page's.
    field.dir = field.value ? 'auto' : ''
    show()
    // What was found stands under the field, however far down the search began.
    if (scrollY > find.offsetTop) main().scrollIntoView()
  })
  const { ask, hold } = follow(host, {
    send: async () => undefined,
    heard: () => undefined,
    ended: () => {
      over.textContent = words.ended
      over.hidden = false
    },
    swap: (next) => {
      main().replaceWith(document.importNode(next.querySelector('main')!, true))
      furnish()
    },
    draw: () => undefined,
    marked: () => replies().filter(({ hidden }) => !hidden),
    nameOf: ({ dataset }) => dataset.reply!,
  })
  furnish()
  void ask(0)
}

/** The script as a file carries it, with no server behind it. */
export const repliesScript = (): string => `(${String(runReplies)})(${String(followSheet)}, ${String(copyOnSheet)}, ${String(searchedOnSheet)}, null)`.replaceAll('</', '<\\/')
