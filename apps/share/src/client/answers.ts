/**
 * Approve and Request a change, under each thing of a sent page that takes an answer (ADR 0259
 * point 3): the studio marks each one with `data-answer`, and a page sent before this has no
 * marks and shows nothing new. A yes goes with one press; the first answer asks for a name, which
 * is kept while the page is open. A request opens the box for its words. What has been answered,
 * and when, stands over the buttons, and answering again adds another answer.
 *
 * Precedent: `docs/studio/reference/patterns/an-approval.md` (Google Drive's Approve and its
 * optional note; Frame.io's status on a page opened with no account).
 *
 * Elements and words only, as the rest of this script (ADR 0254). The styles are the page's own
 * (`.katib-answers`, `packages/core/src/pagesTogether.ts`).
 */
import { listComma } from '@katib/core/listComma'
import type { NewAnswerRequest, ShownAnswer } from '@katib/core/handoffPage'
import { answersShown, buildAnswerRequest, checkAnswer, whenAnswered } from './answersLogic'

export interface AnswersLayer {
  token: string | null
  arabic: boolean
  words: Record<'yourName' | 'send' | 'cancel' | 'needName' | 'needBody' | 'notSent', string>
  /** The name typed once, shared with the comments: in memory, never stored. */
  name: { get: () => string; set: (name: string) => void }
  labelled: (text: string, control: HTMLElement) => HTMLLabelElement
}

const WORDS = {
  en: { approve: 'Approve', request: 'Request a change', what: 'What to change', approved: 'Approved', asked: 'Change requested' },
  ar: { approve: 'موافقة', request: 'طلب تعديل', what: 'ما الذي تريد تعديله؟', approved: 'موافقة', asked: 'طُلب تعديل' },
} as const

const button = (type: 'button' | 'submit', text: string, className = '') => {
  const made = document.createElement('button')
  made.type = type
  made.textContent = text
  made.className = className
  return made
}

export function layAnswers({ token, arabic, words, name, labelled }: AnswersLayer): void {
  const things = [...document.querySelectorAll<HTMLElement>('[data-answer]')]
  if (token === null || things.length === 0) return
  const own = arabic ? WORDS.ar : WORDS.en
  const address = `/p/${token}/answers`
  const said = new Map<string, HTMLElement>()

  const show = (answers: readonly ShownAnswer[]) => {
    for (const answer of answersShown(answers)) {
      const line = said.get(answer.on)
      if (!line) continue
      line.textContent = `${answer.said === 'approved' ? own.approved : own.asked}${listComma(arabic ? 'ar' : 'en')}${whenAnswered(answer.createdAt, arabic)}`
      line.dataset.said = answer.said
      line.hidden = false
    }
  }

  for (const thing of things) {
    const on = thing.dataset.answer ?? ''
    const box = document.createElement('div')
    box.className = 'katib-answers'
    box.setAttribute('role', 'group')
    const title = thing.getAttribute('aria-label')
    if (title) box.setAttribute('aria-label', title)
    const line = document.createElement('p')
    line.className = 'katib-answered'
    line.setAttribute('role', 'status')
    line.hidden = true
    said.set(on, line)
    const approve = button('button', own.approve, 'katib-answer-yes')
    const request = button('button', own.request)
    const buttons = document.createElement('div')
    buttons.className = 'katib-answer-buttons'
    buttons.append(approve, request)

    const form = document.createElement('form')
    form.className = 'katib-answer-form'
    form.noValidate = true
    form.hidden = true
    const who = document.createElement('input')
    who.type = 'text'
    who.dir = 'auto'
    who.autocomplete = 'name'
    const whoLabel = labelled(words.yourName, who)
    const what = document.createElement('textarea')
    what.dir = 'auto'
    what.rows = 3
    const whatLabel = labelled(own.what, what)
    const send = button('submit', words.send, 'katib-answer-yes')
    const cancel = button('button', words.cancel)
    const acts = document.createElement('div')
    acts.className = 'katib-answer-buttons'
    acts.append(send, cancel)
    const failed = document.createElement('p')
    failed.className = 'katib-answer-failed'
    failed.setAttribute('role', 'alert')
    form.append(whoLabel, whatLabel, failed, acts)
    box.append(line, buttons, form)
    thing.append(box)

    let saying: NewAnswerRequest['said'] = 'approved'
    let busy = false
    const close = () => {
      form.hidden = true
      buttons.hidden = false
      failed.textContent = ''
    }
    const open = () => {
      form.hidden = false
      buttons.hidden = true
      failed.textContent = ''
      who.value = name.get()
      whoLabel.hidden = name.get() !== ''
      whatLabel.hidden = saying === 'approved'
      send.textContent = saying === 'approved' ? own.approve : words.send
      ;(whoLabel.hidden ? what : who).focus()
    }
    const post = async () => {
      if (busy) return
      const body = saying === 'approved' ? '' : what.value.trim()
      const author = (form.hidden || whoLabel.hidden ? name.get() : who.value).trim()
      const missing = checkAnswer(saying, body, author)
      if (missing) {
        failed.textContent = missing === 'name' ? words.needName : words.needBody
        ;(missing === 'name' ? who : what).focus()
        return
      }
      busy = true
      try {
        const authorDir = getComputedStyle(what).direction === 'rtl' ? 'rtl' : 'ltr'
        const response = await fetch(address, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(buildAnswerRequest({ on, said: saying, body, authorName: author, authorDir })),
        })
        if (!response.ok) throw new Error(String(response.status))
        const { answer } = (await response.json()) as { answer: ShownAnswer }
        name.set(author)
        what.value = ''
        const from = form.contains(document.activeElement)
        close()
        show([answer])
        // This reader's yes is given: what is left to press is a change.
        approve.hidden = saying === 'approved'
        if (from) request.focus()
      } catch {
        // Said where the press was: a yes sent with one press has its form closed.
        if (form.hidden) open()
        failed.textContent = words.notSent
      } finally {
        busy = false
      }
    }
    approve.addEventListener('click', () => {
      saying = 'approved'
      if (name.get() === '') open()
      else void post()
    })
    request.addEventListener('click', () => {
      saying = 'change'
      open()
    })
    cancel.addEventListener('click', () => {
      close()
      ;(saying === 'approved' ? approve : request).focus()
    })
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      void post()
    })
  }

  void fetch(address)
    .then((response) => (response.ok ? (response.json() as Promise<{ answers: ShownAnswer[] }>) : null))
    .then((read) => read && show(read.answers))
    .catch(() => {})
}
