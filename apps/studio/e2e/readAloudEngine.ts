/**
 * What the checks of Read Aloud share (VD-7, ADR 0257): a scripted speech engine placed in the
 * page before the studio starts, and a project in English or in Arabic to be read. Not a `.spec`
 * file: no assertions here beyond the steps' own.
 *
 * THE ENGINE says nothing by itself. A check steps it a word at a time, so what is marked and
 * what is said can be compared at a known moment. It keeps every stretch it was given (its words,
 * its language, its voice, its speed), fires `start`, `boundary`, `end` and `error` as the real
 * ones do, and counts a `cancel()` that had nothing of the studio's to stop, which in Chromium
 * silences another tab. `loose` reports Arabic words as macOS's voice does: a vocalised word by
 * its last letter, and every place a character early after a diacritic (measured 2026-12-23).
 */
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export type ReadAloudLanguage = 'en' | 'ar'

export interface FakeVoice {
  name: string
  lang: string
  localService: boolean
  default?: boolean
}

export const VOICES: Record<string, FakeVoice> = {
  samantha: { name: 'Samantha', lang: 'en-US', localService: true, default: true },
  daniel: { name: 'Daniel', lang: 'en-GB', localService: true },
  majed: { name: 'Majed', lang: 'ar-001', localService: true },
  laila: { name: 'Laila', lang: 'ar-SA', localService: true },
  bells: { name: 'Bells', lang: 'en-US', localService: true },
  onlineArabic: { name: 'Hamed Online', lang: 'ar-SA', localService: false, default: true },
  onlineEnglish: { name: 'Google US English', lang: 'en-US', localService: false, default: true },
}

export interface EngineOptions {
  voices?: readonly FakeVoice[]
  /** Fire no `boundary`, as an engine may. */
  silentWords?: boolean
  /** Report Arabic words loosely. */
  loose?: boolean
  /** Take the words and never start, as Safari does outside a press. */
  blocked?: boolean
}

export interface Said {
  text: string
  lang: string
  voice: string | null
  rate: number
}

/** What the engine in the page answers to, from a test. */
interface SpeechInPage {
  said: Said[]
  strayCancels: number
  blocked: boolean
  live(): boolean
  word(): string | null
  end(): void
  fail(error: string): void
}
declare global {
  interface Window {
    __speech: SpeechInPage
    /** What the browser's own engine was given, where a test speaks with it. */
    __real: { voice: string | undefined; local: boolean | undefined }[]
  }
}

/** Speak with the browser's own voices, at no volume, and keep what it was given. */
export async function listenIn(page: Page): Promise<void> {
  await page.addInitScript(() => {
    // On the prototype: WebKit may drop the page's `speechSynthesis` object and make another, and
    // a function set on the first goes with it.
    const engine = Object.getPrototypeOf(speechSynthesis) as SpeechSynthesis
    // eslint-disable-next-line @typescript-eslint/unbound-method -- invoked through .call below
    const speak = engine.speak
    window.__real = []
    engine.speak = function (this: SpeechSynthesis, utterance: SpeechSynthesisUtterance) {
      utterance.volume = 0
      window.__real.push({ voice: utterance.voice?.name, local: utterance.voice?.localService })
      speak.call(this, utterance)
    }
  })
}
export const spokenFor = (page: Page): Promise<Window['__real']> => page.evaluate(() => window.__real)

export async function placeEngine(page: Page, options: EngineOptions = {}): Promise<void> {
  await page.addInitScript((given) => {
    interface Live { utterance: Utterance; words: { at: number; length: number }[]; next: number; started: boolean }
    const voices = given.voices.map((voice) => ({ ...voice, default: voice.default === true, voiceURI: `fake:${voice.name}` }))
    let loaded = false
    let live: Live | null = null
    const listeners = new Set<() => void>()
    const engine = {
      said: [] as Said[],
      strayCancels: 0,
      blocked: given.blocked,
      fire(utterance: Utterance, type: string, more: object = {}) {
        const event = Object.assign(new Event(type), { utterance, charIndex: 0, charLength: 0, name: '', ...more })
        utterance.dispatchEvent(event)
      },
      live: () => live !== null,
      /** Say the next word: its mark on the page is the check's to read. */
      word() {
        if (!live) return null
        const word = live.words[live.next]
        if (!word) return null
        live.next += 1
        const written = live.utterance.text.slice(word.at, word.at + word.length)
        if (given.silentWords) return written
        let at = word.at
        let length = word.length
        if (given.loose && /[\u064B-\u0652]/.test(written)) {
          at = word.at + word.length - 1
          length = 1
        } else if (given.loose && /[\u064B-\u0652]/.test(live.utterance.text.slice(0, word.at))) at -= 1
        engine.fire(live.utterance, 'boundary', { name: 'word', charIndex: at, charLength: length })
        return written
      },
      end() {
        const was = live
        live = null
        if (was) engine.fire(was.utterance, 'end')
      },
      fail(error: string) {
        const was = live
        live = null
        if (was) engine.fire(was.utterance, 'error', { error })
      },
    }
    class Utterance extends EventTarget {
      text: string
      lang = ''
      voice: { name: string } | null = null
      rate = 1
      pitch = 1
      volume = 1
      constructor(text = '') {
        super()
        this.text = text
      }
    }
    for (const type of ['start', 'end', 'error', 'boundary', 'pause', 'resume', 'mark']) {
      const held = new WeakMap<object, EventListener>()
      Object.defineProperty(Utterance.prototype, `on${type}`, {
        get(this: object) {
          return held.get(this) ?? null
        },
        set(this: EventTarget, handler: EventListener | null) {
          const before = held.get(this)
          if (before) this.removeEventListener(type, before)
          if (!handler) return void held.delete(this)
          held.set(this, handler)
          this.addEventListener(type, handler)
        },
      })
    }
    const synthesis = {
      get speaking() {
        return live !== null
      },
      get pending() {
        return false
      },
      paused: false,
      getVoices: () => (loaded ? voices : []),
      speak(utterance: Utterance) {
        if (live) throw new Error('a second utterance was queued on the first')
        engine.said.push({ text: utterance.text, lang: utterance.lang, voice: utterance.voice?.name ?? null, rate: utterance.rate })
        const words = [...utterance.text.matchAll(/[\p{L}\p{M}\p{N}'’.-]*[\p{L}\p{M}\p{N}]/gu)].map((found) => ({ at: found.index, length: found[0].length }))
        const mine: Live = { utterance, words, next: 0, started: false }
        live = mine
        if (engine.blocked) return
        setTimeout(() => {
          if (live !== mine) return
          mine.started = true
          engine.fire(utterance, 'start')
        }, 5)
      },
      cancel() {
        const was = live
        live = null
        if (!was) {
          engine.strayCancels += 1
          return
        }
        setTimeout(() => engine.fire(was.utterance, 'error', { error: 'interrupted' }), 0)
      },
      pause() {},
      resume() {},
      addEventListener: (type: string, listener: () => void) => {
        if (type === 'voiceschanged') listeners.add(listener)
      },
      removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
    }
    // The list comes late, as it does in every engine here.
    setTimeout(() => {
      loaded = true
      for (const listener of [...listeners]) listener()
    }, 60)
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synthesis })
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: Utterance })
    window.__speech = engine
  }, {
    voices: options.voices ?? [VOICES.samantha!, VOICES.daniel!, VOICES.majed!, VOICES.laila!],
    silentWords: options.silentWords === true,
    loose: options.loose === true,
    blocked: options.blocked === true,
  })
}

/** Every stretch the engine has been given, in order. */
export const said = (page: Page): Promise<Said[]> => page.evaluate(() => window.__speech.said)
export const lastSaid = async (page: Page): Promise<string> => (await said(page)).at(-1)?.text ?? ''
export const strayCancels = (page: Page): Promise<number> => page.evaluate(() => window.__speech.strayCancels)
export const speaking = (page: Page): Promise<boolean> => page.evaluate(() => window.__speech.live())
/** Say the next word, and give it back. */
export const sayWord = (page: Page): Promise<string | null> => page.evaluate(() => window.__speech.word())
export const endStretch = (page: Page): Promise<void> => page.evaluate(() => window.__speech.end())
export const failStretch = (page: Page, error: string): Promise<void> => page.evaluate((why) => window.__speech.fail(why), error)
export const unblock = (page: Page): Promise<void> =>
  page.evaluate(() => {
    window.__speech.blocked = false
  })

/** The words marked on the page as the ones being said, by the highlight or the decoration. */
export const markedWords = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const drawn = CSS.highlights?.get('read-aloud')
    if (drawn) return [...drawn].map((range) => (range as Range).toString()).join('')
    return [...document.querySelectorAll('.pc-read-aloud')].map((element) => element.textContent).join('')
  })

/** Where the marked words stand on the screen, or null with none. */
export const markedBox = (page: Page): Promise<{ top: number; bottom: number } | null> =>
  page.evaluate(() => {
    const drawn = CSS.highlights?.get('read-aloud')
    const range = drawn ? [...drawn][0] : null
    if (!range) return null
    const live = document.createRange()
    live.setStart(range.startContainer, range.startOffset)
    live.setEnd(range.endContainer, range.endOffset)
    const box = live.getBoundingClientRect()
    return { top: box.top, bottom: box.bottom }
  })

/** Wait for the engine to be given `text`. */
export const expectSaying = (page: Page, text: string): Promise<void> => expect.poll(() => lastSaid(page)).toBe(text)

/* ---- The project ------------------------------------------------------------------------ */

export const PIECE = {
  en: {
    project: 'The market',
    title: 'Before dawn',
    sections: [
      { title: 'The gate', body: 'The market opens before dawn. Nobody is in a hurry yet.\n\nA boy carries tea between the stalls.' },
      { title: 'The bread', body: 'Then the ovens are lit. The first loaves come out black.' },
      { title: 'The road', body: 'By noon the road is empty.' },
    ],
    // In letters its voice does not read, so it is said as written (VD-11; readingAids.spec.ts has the rest).
    respelling: 'ماركت',
    term: 'market',
    material: 'Notes nobody should hear',
    typed: ' slowly',
    otherLanguage: 'السوق',
  },
  ar: {
    project: 'السوق',
    title: 'قبل الفجر',
    sections: [
      { title: 'الباب', body: 'يفتح السوقُ قبل الفجر. لا أحد مستعجل بعد.\n\nصبي يحمل الشاي بين الدكاكين.' },
      { title: 'الخبز', body: 'ثم تُشعل الأفران. وتخرج الأرغفة الأولى سوداء.' },
      { title: 'الطريق', body: 'عند الظهر يخلو الطريق.' },
    ],
    respelling: 'as-SOOQ',
    term: 'السوقُ',
    material: 'ملاحظات لا يسمعها أحد',
    typed: ' الآن',
    otherLanguage: 'bread',
  },
} as const

export const DOCUMENT_ID = 'read-aloud-one'

export async function writePiece(
  page: Page,
  language: ReadAloudLanguage,
  options: { sections?: readonly { title: string; body: string }[]; formatId?: string; more?: object } = {},
): Promise<void> {
  const words = PIECE[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const now = new Date().toISOString()
  const sections = (options.sections ?? words.sections).map((section, index) => ({ id: `s${index + 1}`, ...section }))
  await putRecord(page, 'documents', {
    id: DOCUMENT_ID,
    projectId: 'read-aloud-project',
    title: words.title,
    formatId: options.formatId ?? 'format.long-video',
    status: 'draft',
    sections,
    notes: '',
    materials: [{ id: 'm1', kind: 'note', title: words.material, body: words.material, createdAt: now, updatedAt: now }],
    // The marks and the pronouncer the prompter draws beside the words, which are not words.
    ...(options.sections ? {} : { breathMarks: [{ id: 'b1', sectionId: 's2', position: words.sections[1].body.indexOf(' ', words.sections[1].body.indexOf('.') + 2) + 1 }] }),
    deliverables: { terms: [{ id: 't1', term: words.term, respelling: words.respelling }] },
    createdAt: now,
    updatedAt: now,
    ...options.more,
  })
  await putRecord(page, 'projects', {
    id: 'read-aloud-project',
    title: words.project,
    createdAt: now,
    updatedAt: now,
    documentIds: [DOCUMENT_ID],
    sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', ...(language === 'ar' ? { language: 'ar' } : {}) },
  })
  await reloadInLibrary(page)
}

/** The writing from the caret on, without what is only drawn there: a breath mark, someone's caret and name. */
const wordsAfterCaret = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const { anchorNode, anchorOffset } = getSelection()!
    const range = document.createRange()
    range.selectNodeContents(document.querySelector('.ProseMirror')!)
    range.setStart(anchorNode!, anchorOffset)
    const after = range.cloneContents()
    for (const drawn of after.querySelectorAll('.ProseMirror-widget')) drawn.remove()
    return after.textContent
  })

/**
 * Put the caret before `words` in the writing, as a press there does, and see that it stays. The
 * editor puts its own caret back 20 ms after it takes the keyboard, so a caret set in those first
 * moments of an open project, sooner than a hand could, is sometimes moved to the start.
 */
export async function caretBefore(page: Page, words: string, select = false): Promise<void> {
  await expect(async () => {
    await page.evaluate(
      ([target, whole]) => {
        const root = document.querySelector<HTMLElement>('.ProseMirror')!
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
        while (walk.nextNode()) {
          const at = walk.currentNode.textContent!.indexOf(target)
          if (at < 0) continue
          root.focus()
          const range = document.createRange()
          range.setStart(walk.currentNode, at)
          range.setEnd(walk.currentNode, whole ? at + target.length : at)
          const selection = getSelection()!
          selection.removeAllRanges()
          selection.addRange(range)
          return
        }
        throw new Error(`not in the writing: ${target}`)
      },
      [words, select] as const,
    )
    await page.waitForTimeout(80)
    expect((await wordsAfterCaret(page)).startsWith(words)).toBe(true)
  }).toPass({ timeout: 5000 })
}
