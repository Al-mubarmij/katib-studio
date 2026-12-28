// @vitest-environment jsdom
/**
 * REPLIES READY TO SEND (C10-9c, ADR 0258 point 18), on job 32: what somebody wrote is found by the word
 * they used, each wording is copied whole, and the notes say who is called.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import { repliesHtml } from '@katib/core/replies'
import { repliesScript, runReplies, searchedOnSheet } from '@katib/core/repliesPage'
import { copyOnSheet, followSheet, type SheetServer } from '@katib/core/sheetFollow'
import { publishLanguageFor } from '@katib/packs'
import { repliesCsv, repliesOf } from './repliesFile'

const project = { id: 'p', title: 'روى في الرياض', metadata: {} } as unknown as Project
const page = (sections: object[]) => ({ id: 'r', title: 'Replies', formatId: 'format.replies', sections }) as unknown as StudioDocument
const PAGE = page([
  { id: 'dear', title: 'غالي على قهوة بيت', body: 'أقل من 3 ريالات للفنجان، والتوصيل علينا.\nوإذا ما عجبتك، توقفها.\n\nاحسبها بالفنجان.' },
  { id: 'where', title: 'وين محلكم؟', body: 'عندنا محمصة، والقهوة تجيك للباب.' },
  { id: 'sick', title: 'مرضت من القهوة', body: '', handoffNote: 'لينا، خلال ساعة' },
  { id: 'none', title: ' ', body: '' },
])
const replies = (language = 'ar') => repliesOf([PAGE], project, publishLanguageFor(language))
const lay = (html = repliesHtml(replies())) => {
  const read = new DOMParser().parseFromString(html, 'text/html')
  document.documentElement.lang = read.documentElement.lang
  document.body.replaceChildren(...read.body.childNodes)
}
const shown = () => [...document.querySelectorAll<HTMLElement>('[data-reply]')].filter(({ hidden }) => !hidden).map(({ dataset }) => dataset.reply)
const look = (text: string) => {
  const field = document.querySelector<HTMLInputElement>('input[type=search]')!
  field.value = text
  field.dispatchEvent(new Event('input'))
}

describe('the replies as they go out', () => {
  it('has a wording to a paragraph, and the notes; a part with nothing in it is left out', () => {
    expect(replies().replies.map(({ id, wordings, notes }) => [id, wordings.length, notes])).toEqual([['dear', 2, ''], ['where', 1, ''], ['sick', 0, 'لينا، خلال ساعة']])
    expect(repliesCsv(replies()).split('\r\n').filter(Boolean)).toHaveLength(5)
    expect(repliesCsv(replies('en'))).toContain('"What people write","Reply","Notes"')
  })

  it('reads with no script, and carries one that says nothing to a server', () => {
    const html = repliesHtml(replies(), { script: repliesScript() })
    const read = new DOMParser().parseFromString(html, 'text/html')
    expect(read.documentElement.dir).toBe('rtl')
    expect([...read.querySelectorAll('pre')].map(({ textContent }) => textContent)).toEqual(replies().replies.flatMap(({ wordings }) => wordings))
    expect(read.querySelector('.notes')!.textContent).toBe('لينا، خلال ساعة')
    expect(html).not.toContain('fetch(')
  })
})

describe('the page in a browser', () => {
  beforeEach(() => {
    document.body.replaceChildren()
    delete document.body.dataset.written
    Element.prototype.scrollIntoView = () => undefined
  })

  it('finds by the word somebody used, however it is spelled', () => {
    expect(['غالِي', 'غـالي', 'غالى'].map(searchedOnSheet)).toEqual(['غالي', 'غالي', 'غالي'])
    expect(searchedOnSheet('القهوة، ٣ أيام')).toBe(searchedOnSheet('القهوه 3 ايام'))
    expect(searchedOnSheet('Où?  CAFÉ')).toBe('ou cafe')
    lay()
    runReplies(followSheet, copyOnSheet, searchedOnSheet, null)
    expect(shown()).toEqual(['dear', 'where', 'sick'])
    look('غالى')
    expect(shown()).toEqual(['dear'])
    look('القهوه')
    expect(shown()).toEqual(['dear', 'where', 'sick'])
    look('قهوة بيت')
    expect(shown()).toEqual(['dear'])
    // Its own word, and not the end of «علينا».
    look('لينا')
    expect(shown()).toEqual(['sick'])
    look('شحن')
    expect(shown()).toEqual([])
    expect(document.querySelector('.none')!.textContent).toBe('لا نتائج.')
    look('')
    expect(shown()).toHaveLength(3)
    expect(document.querySelector('.none')!.textContent).toBe('')
  })

  it('copies one wording whole, and takes in newer words with the search as it was', async () => {
    vi.useFakeTimers()
    const written: string[] = []
    Object.assign(navigator, { clipboard: { writeText: (text: string) => Promise.resolve(void written.push(text)) } })
    lay()
    const next = repliesOf([page([{ id: 'dear', title: 'غالي', body: 'سعر الشهر 89 ريالًا.' }, { id: 'where', title: 'وين؟', body: 'في الرياض.' }])], project, publishLanguageFor('ar'))
    const after = new DOMParser().parseFromString(repliesHtml(next), 'text/html')
    after.body.dataset.written = 'later'
    const host: SheetServer = { read: vi.fn(() => Promise.resolve({ answers: [], writtenAt: 'later' })), page: () => Promise.resolve(after) }
    runReplies(followSheet, copyOnSheet, searchedOnSheet, host)
    look('غالي')
    const button = document.querySelector<HTMLButtonElement>('[data-reply=dear] button')!
    button.click()
    await vi.advanceTimersByTimeAsync(10)
    expect(written).toEqual([replies().replies[0]!.wordings[0]])
    expect(button.textContent).toBe('نُسخ')
    await vi.advanceTimersByTimeAsync(3_000)
    expect(document.querySelector('[data-reply=dear] pre')!.textContent).toBe('سعر الشهر 89 ريالًا.')
    expect(shown()).toEqual(['dear'])
    expect(document.querySelectorAll('input[type=search]')).toHaveLength(1)
    vi.useRealTimers()
  })
})
