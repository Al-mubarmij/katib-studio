/**
 * The reader's link (L-1) — the comments layer, bundled by `scripts/build-client.mjs`
 * to `public/assets/comments.js` and loaded on the served page by `pageRewrite.ts`.
 * Runs in the reader's browser, on `share.katibstudio.com` itself (same origin as
 * the page it is loaded into), against the markup the reader-link-grounding
 * documents: each hand-off section carries `data-section-id` on the `<section>`,
 * and its body sits inside one or more `<pre class="script">` elements.
 *
 * NOT UNIT TESTED directly, on purpose: everything this file could meaningfully
 * test in isolation — the clip-to-first-`<pre>` rule, building the request body,
 * the compose-limit checks, rendering the comment list, reading the token from the
 * URL — already IS tested, in `commentsLogic.ts`/`commentsLogic.test.ts`, with no
 * DOM involved. What is left here is real `Selection`/`Range`/`fetch` wiring, which
 * needs an actual browser; the orchestrator's manual walk (and `smoke-pages.mjs`,
 * for the page it lands on) is what proves this file works end to end.
 *
 * Typechecked separately from the rest of this Worker: `tsconfig.client.json`
 * loads the DOM lib this file needs, which the Worker's own `tsconfig.json`
 * deliberately drops (it collides with `@cloudflare/workers-types` — see that
 * file's own header comment).
 */

import { captureCommentAnchor } from '@katib/core/handoffPage'
import { layAnswers } from './answers'
import { layApproval, layReplies, laySheet } from './sheet'
import { buildNewCommentRequest, checkComposeLimits, commentRows, readTokenFromPathname, resolveCommentTarget, type CommentRow } from './commentsLogic'

const READ_TOKEN = readTokenFromPathname(location.pathname)

/** The name typed once, kept in memory only — never written to storage, never sent anywhere but with a comment. */
let rememberedName = ''

function closestSection(node: Node | null): HTMLElement | null {
  let current: Node | null = node
  while (current) {
    if (current instanceof HTMLElement && current.hasAttribute('data-section-id')) return current
    current = current.parentNode
  }
  return null
}

function closestPre(node: Node | null): HTMLPreElement | null {
  let current: Node | null = node
  while (current) {
    if (current instanceof HTMLPreElement && current.classList.contains('script')) return current
    current = current.parentNode
  }
  return null
}

/** A stable identity for a `<pre>`, good enough for one page load — not persisted. */
const preIds = new WeakMap<HTMLPreElement, string>()
let nextPreId = 0
function idFor(pre: HTMLPreElement): string {
  let id = preIds.get(pre)
  if (!id) {
    id = `pre-${nextPreId}`
    nextPreId += 1
    preIds.set(pre, id)
  }
  return id
}

/** The flat character offset of `(node, offset)` within `pre`'s own `textContent`. */
function offsetWithin(pre: HTMLPreElement, node: Node, offset: number): number {
  const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT)
  let total = 0
  let current = walker.nextNode()
  while (current) {
    if (current === node) return total + offset
    total += (current.textContent ?? '').length
    current = walker.nextNode()
  }
  // The boundary sits on an element, not a text node (e.g. the very end) — treat
  // it as the end of everything walked so far, which is what `Range` uses for a
  // boundary that falls between nodes rather than inside one.
  return total
}

interface PendingSelection {
  section: HTMLElement
  pre: HTMLPreElement
  start: number
  end: number
  clipped: boolean
}

function currentSelectionTarget(): PendingSelection | null {
  const selection = document.getSelection()
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null
  const range = selection.getRangeAt(0)

  const startPre = closestPre(range.startContainer)
  const endPre = closestPre(range.endContainer)
  const resolved = resolveCommentTarget(startPre ? idFor(startPre) : null, endPre ? idFor(endPre) : null)
  if (!resolved.ok) return null
  const pre = resolved.fromStart ? endPre : startPre
  if (!pre) return null
  // The `<pre>` that holds the words names the section; the other end may sit past it,
  // even in the next section, as a triple-click's end does.
  const section = closestSection(pre)
  if (!section) return null

  const start = resolved.fromStart ? 0 : offsetWithin(pre, range.startContainer, range.startOffset)
  // A clipped selection ends at its `<pre>`'s own last character, never reaching
  // past it — the honest rule the grounding names.
  const end = resolved.clipped ? (pre.textContent ?? '').length : offsetWithin(pre, range.endContainer, range.endOffset)
  if (end <= start) return null

  return { section, pre, start, end, clipped: resolved.clipped }
}

// ---------------------------------------------------------------------------
// The "Comment" control: a small button that follows the selection.
// ---------------------------------------------------------------------------

/**
 * The few words this layer shows, in the page's own language. The Arabic is a first-pass
 * Modern Standard translation and awaits the owner's native check, as the studio's other
 * Arabic catalogues do (ADR 0101, open-questions A12).
 */
const CATALOGUE = {
  en: {
    comment: 'Comment',
    yourName: 'Your name',
    send: 'Send',
    cancel: 'Cancel',
    needName: 'Type your name first.',
    needBody: 'Write the comment first.',
    notSent: 'That did not go through. Try again.',
  },
  ar: {
    comment: 'تعليق',
    yourName: 'اسمك',
    send: 'إرسال',
    cancel: 'إلغاء',
    needName: 'اكتب اسمك أولاً.',
    needBody: 'اكتب التعليق أولاً.',
    notSent: 'لم يصل التعليق. حاول مرة أخرى.',
  },
} as const
const STRINGS = (document.documentElement.lang || 'en').toLowerCase().startsWith('ar') ? CATALOGUE.ar : CATALOGUE.en

const commentButton = document.createElement('button')
commentButton.type = 'button'
commentButton.className = 'katib-comment-trigger'
commentButton.textContent = STRINGS.comment
commentButton.hidden = true
document.body.appendChild(commentButton)

let pending: PendingSelection | null = null
/**
 * The words being commented on, frozen when the form opens. Typing a name moves the page's
 * selection into the field, which fires `selectionchange` and clears `pending`; without this
 * copy, Send found nothing to anchor to and did nothing at all, silently. A walk in a real
 * browser caught it.
 */
let composing: PendingSelection | null = null

function positionButtonNear(range: Range): void {
  const rect = range.getBoundingClientRect()
  commentButton.style.position = 'absolute'
  commentButton.style.top = `${window.scrollY + rect.bottom + 6}px`
  commentButton.style.left = `${window.scrollX + rect.left}px`
  commentButton.hidden = false
}

document.addEventListener('selectionchange', () => {
  if (composing) return // the form is open; its target is fixed until it closes
  const target = currentSelectionTarget()
  pending = target
  if (!target) {
    commentButton.hidden = true
    return
  }
  const selection = document.getSelection()
  if (selection && selection.rangeCount > 0) positionButtonNear(selection.getRangeAt(0))
})

// ---------------------------------------------------------------------------
// The compose form — name once, then the comment.
// ---------------------------------------------------------------------------

// Every element on this page is built as a node and every word set as text (ADR 0254): no
// string is ever read as markup here, the form's own words included.
const form = document.createElement('form')
form.className = 'katib-comment-form'
form.hidden = true
form.setAttribute('aria-label', STRINGS.comment)

function labelled(text: string, control: HTMLElement): HTMLLabelElement {
  const label = document.createElement('label')
  label.className = 'katib-comment-form-label'
  label.append(text, control)
  return label
}

const nameInput = document.createElement('input')
nameInput.type = 'text'
nameInput.name = 'name'
nameInput.dir = 'auto'
nameInput.required = true
nameInput.autocomplete = 'off'

const bodyInput = document.createElement('textarea')
bodyInput.name = 'body'
bodyInput.dir = 'auto'
bodyInput.required = true

const sendButton = document.createElement('button')
sendButton.type = 'submit'
sendButton.textContent = STRINGS.send

const cancelButton = document.createElement('button')
cancelButton.type = 'button'
cancelButton.className = 'katib-comment-cancel'
cancelButton.textContent = STRINGS.cancel

const actions = document.createElement('div')
actions.className = 'katib-comment-form-actions'
actions.append(sendButton, cancelButton)

form.append(labelled(STRINGS.yourName, nameInput), labelled(STRINGS.comment, bodyInput), actions)
document.body.appendChild(form)

function openForm(): void {
  if (!pending) return
  composing = pending
  say('')
  nameInput.value = rememberedName
  bodyInput.value = ''
  form.hidden = false
  commentButton.hidden = true
  ;(rememberedName ? bodyInput : nameInput).focus()
}

function closeForm(): void {
  form.hidden = true
  composing = null
}

/** One plain line inside the form, announced to a screen reader. Empty clears it. */
const formStatus = document.createElement('p')
formStatus.className = 'katib-comment-form-status'
formStatus.setAttribute('role', 'alert')
form.appendChild(formStatus)

function say(text: string): void {
  formStatus.textContent = text
}

commentButton.addEventListener('click', openForm)
cancelButton.addEventListener('click', closeForm)

/** Every comment under the words it is on, read once for the whole page. */
async function loadComments(): Promise<void> {
  if (!READ_TOKEN || !document.querySelector('[data-section-id]')) return
  const response = await fetch(`/p/${READ_TOKEN}/comments`)
  if (!response.ok) return
  const { comments } = (await response.json()) as { comments: Array<Parameters<typeof commentRows>[0][number]> }
  for (const section of document.querySelectorAll<HTMLElement>('section[data-section-id]')) {
    const own = comments.filter((comment) => comment.sectionId === section.dataset.sectionId)
    commentsContainerFor(section).replaceChildren(...commentRows(own).map(commentArticle))
  }
}

/** One comment as elements, each word as text: a body typed as `<script>` reads as those characters. */
function commentArticle(row: CommentRow): HTMLElement {
  const article = document.createElement('article')
  article.className = 'katib-comment'
  article.dataset.sectionId = row.sectionId
  const quote = document.createElement('blockquote')
  quote.className = 'katib-comment-quote'
  quote.textContent = row.quote
  const body = document.createElement('p')
  body.className = 'katib-comment-body'
  body.dir = row.dir
  body.textContent = row.body
  const author = document.createElement('p')
  author.className = 'katib-comment-author'
  author.dir = row.dir
  author.textContent = row.authorName
  article.append(quote, body, author)
  return article
}

function commentsContainerFor(section: HTMLElement): HTMLElement {
  let container = section.querySelector<HTMLElement>('.katib-comments-list')
  if (!container) {
    container = document.createElement('div')
    container.className = 'katib-comments-list'
    container.role = 'group'
    container.setAttribute('aria-label', 'Comments on this section')
    section.appendChild(container)
  }
  return container
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  const target = composing
  if (!target || !READ_TOKEN) return

  const name = nameInput.value.trim()
  const body = bodyInput.value.trim()
  const limits = checkComposeLimits(body, name)
  if (!limits.nameOk) {
    say(STRINGS.needName)
    nameInput.focus()
    return
  }
  if (!limits.bodyOk) {
    say(STRINGS.needBody)
    bodyInput.focus()
    return
  }

  const anchor = captureCommentAnchor(target.pre.textContent ?? '', target.start, target.end)
  if (!anchor) {
    say(STRINGS.notSent)
    return
  }

  rememberedName = name
  // The comment's own direction, resolved by the browser on the field it was typed in.
  const authorDir = getComputedStyle(bodyInput).direction === 'rtl' ? 'rtl' : 'ltr'
  const sectionId = target.section.getAttribute('data-section-id') ?? ''
  const request = buildNewCommentRequest({ sectionId, anchor, body, authorName: name, authorDir })

  void fetch(`/p/${READ_TOKEN}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
    .then((response) => {
      if (!response.ok) {
        say(STRINGS.notSent)
        return
      }
      closeForm()
      void loadComments()
    })
    .catch(() => say(STRINGS.notSent))
})

// ---------------------------------------------------------------------------
// Load the existing comments once, on start; the posts to approve say when their words are laid.
// ---------------------------------------------------------------------------

const NAME = { get: () => rememberedName, set: (name: string) => void (rememberedName = name) }
const APPROVES = document.body.dataset.approve !== undefined
if (READ_TOKEN && APPROVES) layApproval(READ_TOKEN, { laid: () => void loadComments().catch(() => {}), name: NAME })
else void loadComments()

layAnswers({
  token: READ_TOKEN,
  arabic: STRINGS === CATALOGUE.ar,
  words: { yourName: STRINGS.yourName, send: STRINGS.send, cancel: STRINGS.cancel, needName: STRINGS.needName, needBody: STRINGS.needBody, notSent: STRINGS.notSent },
  name: NAME,
  labelled,
})

if (READ_TOKEN && document.body.dataset.sheet !== undefined) laySheet(READ_TOKEN)
if (READ_TOKEN && document.body.dataset.replies !== undefined) layReplies(READ_TOKEN)
