import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import { MenuBar, type MenuBarItem } from '@/pages/editor/MenuBar'
import { FailedLine, NoticeBanner, NoticeToast } from '@/shared/NoticeToast'
import { StudioWindow } from '@/shared/StudioWindow'
import { factsLine } from '@/shared/FactsDot'
import { Alert } from '@/shared/phone/Alert'
import { ListRow } from '@/shared/phone/rows'

/**
 * A SENTENCE OF THE STUDIO'S THAT NAMES SOMETHING OF THE WRITER'S (ADR 0243 point 6). Its string stays
 * plain, for a screen reader and a test; the part that draws it sets what is in quotation marks apart
 * (`quotesApart`), or «Delete “السوق 2”?» comes out with its number and its marks in the wrong places.
 * A new part that draws a label, a notice or a title gets a row here.
 */
const SENTENCE = 'Delete “السوق 2”?'
const nothing = () => {}
const items: MenuBarItem[] = [{ kind: 'action', id: 'delete', label: SENTENCE, run: nothing }]

let host: HTMLDivElement
let root: Root
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

const PARTS: Record<string, { part: ReactNode; open?: () => void }> = {
  'a menu of the menu bar': { part: <MenuBar menus={[{ id: 'file', label: 'File', items }]} />, open: () => document.querySelector<HTMLElement>('.ed-menuitem--top')!.click() },
  'a menu at the pointer': { part: <ContextMenu label="Document" items={items} x={0} y={0} onClose={nothing} /> },
  'a notice': { part: <NoticeToast notice={{ kind: 'info', text: SENTENCE }} onDismiss={nothing} /> },
  'a banner': { part: <NoticeBanner banner={{ kind: 'error', text: SENTENCE }} /> },
  'what went wrong': { part: <FailedLine why={SENTENCE} /> },
  'what went wrong, with what to do': { part: <FailedLine why="No" hint={SENTENCE} /> },
  'the title of a window': { part: <StudioWindow open title={SENTENCE} onClose={nothing} variant="about">{null}</StudioWindow> },
  'an alert on the phone': { part: <Alert open title={SENTENCE} buttons={[{ label: 'Cancel', onPress: nothing }]} /> },
  'what an alert says': { part: <Alert open title="Delete" message={SENTENCE} buttons={[{ label: 'Cancel', onPress: nothing }]} /> },
  'a row on the phone': { part: <ListRow title={SENTENCE} onPress={nothing} /> },
  'a line of facts': { part: <p>{factsLine(`3 · ${SENTENCE}`)}</p> },
}

describe('what stands in quotation marks is set apart where it is drawn', () => {
  it('and so is a name a string set apart by itself, which says its language', () => {
    act(() => root.render(<p>{factsLine('\u2068الرسالة\u2069 — There is no “Proof” section.')}</p>))
    expect([...document.querySelectorAll('bdi')].map((one) => [one.textContent, one.lang])).toEqual([['الرسالة', 'ar'], ['Proof', '']])
  })
  it.each(Object.entries(PARTS))('%s', (_name, { part, open }) => {
    act(() => root.render(part))
    if (open) act(open)
    const apart = [...document.querySelectorAll('bdi')].filter((one) => one.textContent === 'السوق 2')
    expect(apart).toHaveLength(1)
    expect(apart[0]!.lang).toBe('ar')
    // The marks are the sentence's: inside the name they would open and close backwards in it.
    expect(apart[0]!.previousSibling?.textContent?.at(-1)).toBe('“')
    expect(document.body.textContent).toContain(SENTENCE)
  })
})
