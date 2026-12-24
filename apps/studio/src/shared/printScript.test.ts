import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PRINT_SHEET_CLASS, type Section, type StudioDocument } from '@katib/core'
import { PRINT_SHEET_ID, printScript } from './printScript'

/**
 * THE PDF ROUTE (ADR 0143) — the sheet, and the stylesheet that is the whole mechanism.
 *
 * WHAT THESE TESTS CAN AND CANNOT PROVE. They prove everything that happens on THIS
 * side of `window.print()`: the manuscript is in the DOM, each block states its own
 * direction, the filename the dialog will suggest is the script's, and nothing is left
 * behind afterwards. They cannot prove what the print dialog does — no automated layer
 * anywhere in this repository can, including the real-browser suite, because the dialog
 * is the operating system's and Playwright cannot open or read it. That limit is real
 * and is recorded in ADR 0143 rather than papered over with a weaker assertion; the
 * printed page itself is a human look.
 *
 * The stylesheet is read as TEXT for the reason `editorBanner.test.tsx` and
 * `panelDepth.test.ts` already give: jsdom applies no stylesheet at all, so a rendered
 * assertion about a `@media print` rule is not available at any price, and reading the
 * declaration is the only check there is.
 */

const HERE = dirname(fileURLToPath(import.meta.url))
/** The stylesheet with its comments stripped — the reasoning inside them names the
 *  very rules these tests look for, so a comment would answer for the declaration.
 *  (The same trick `designTokens.test.ts` uses, for the same reason.) */
const SHEET = readFileSync(join(HERE, 'printSheet.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

const NOW = '2026-08-12T00:00:00.000Z'

function makeDoc(title: string, sections: Section[] = []): StudioDocument {
  return {
    id: 'doc-1',
    title,
    formatId: 'format.long-video',
    status: 'draft',
    createdAt: NOW,
    updatedAt: NOW,
    sections,
  }
}

/** The real window with a spied `print()` — jsdom ships no print at all. */
function fakeWindow(): { view: Window; print: ReturnType<typeof vi.fn> } {
  const print = vi.fn()
  Object.defineProperty(window, 'print', { value: print, configurable: true, writable: true })
  return { view: window, print }
}

afterEach(() => {
  document.getElementById(PRINT_SHEET_ID)?.remove()
})

describe('printScript puts the manuscript — not the screen — on the page', () => {
  it('appends ONE sheet as a direct child of <body>, which is what the stylesheet needs', () => {
    const { view, print } = fakeWindow()
    printScript(makeDoc('Beirut', [{ id: 's1', title: 'Hook', body: 'Words.' }]), {}, view)

    const sheet = document.getElementById(PRINT_SHEET_ID)
    expect(sheet?.parentElement).toBe(document.body)
    expect(sheet?.className).toBe(PRINT_SHEET_CLASS)
    expect(sheet?.textContent).toContain('Beirut')
    expect(sheet?.textContent).toContain('Words.')
    expect(print).toHaveBeenCalledTimes(1)
  })

  it('states each block’s own direction, so an Arabic script prints right-to-left', () => {
    const { view } = fakeWindow()
    printScript(
      makeDoc('لماذا انفجرت بيروت', [
        { id: 's1', title: 'المقدمة', body: 'هذه هي القصة الكاملة لما حدث.\n\nAn English aside.' },
      ]),
      {},
      view,
    )
    const sheet = document.getElementById(PRINT_SHEET_ID)
    const dirs = [...(sheet?.children ?? [])].map((child) => child.getAttribute('dir'))
    expect(dirs).toEqual(['rtl', 'rtl', 'rtl', 'ltr'])
  })

  it('offers the script’s own name as the dialog’s filename, then puts the tab title back', () => {
    const { view } = fakeWindow()
    document.title = 'Katib Studio'
    printScript(makeDoc('Why Beirut Exploded'), {}, view)

    expect(document.title).toBe('why-beirut-exploded')
    view.dispatchEvent(new Event('afterprint'))
    expect(document.title).toBe('Katib Studio')
  })

  it('names the file by the title as typed when the sheet shows it another way (ADR 0257 VD-19)', () => {
    const { view } = fakeWindow()
    printScript(makeDoc('عام ١٩٨٦'), { fileTitle: 'عام 1986' }, view)

    expect(document.title).toContain('1986')
    expect(document.getElementById(PRINT_SHEET_ID)?.textContent).toContain('١٩٨٦')
    view.dispatchEvent(new Event('afterprint'))
  })

  it('takes the sheet away again when printing is over', () => {
    const { view } = fakeWindow()
    printScript(makeDoc('Beirut'), {}, view)
    expect(document.getElementById(PRINT_SHEET_ID)).not.toBeNull()

    view.dispatchEvent(new Event('afterprint'))
    expect(document.getElementById(PRINT_SHEET_ID)).toBeNull()
    // A second `afterprint` (some browsers fire more than one) must not undo an
    // unrelated title change made since.
    document.title = 'Something else'
    view.dispatchEvent(new Event('afterprint'))
    expect(document.title).toBe('Something else')
  })

  it('never leaves two sheets behind, even if a previous print was never cleaned up', () => {
    const { view } = fakeWindow()
    printScript(makeDoc('First'), {}, view)
    printScript(makeDoc('Second'), {}, view)
    expect(document.querySelectorAll(`.${PRINT_SHEET_CLASS}`)).toHaveLength(1)
    expect(document.getElementById(PRINT_SHEET_ID)?.textContent).toContain('Second')
  })
})

describe('the print stylesheet is the whole PDF mechanism', () => {
  it('keeps the sheet off the screen entirely', () => {
    const screenRule = SHEET.slice(0, SHEET.indexOf('@media print'))
    expect(screenRule).toMatch(/\.pr-sheet\s*\{[^}]*display:\s*none/)
  })

  it('hides every other child of <body> on paper, so the app’s chrome never prints', () => {
    expect(SHEET).toMatch(/body\s*>\s*\*:not\(\.pr-sheet\)\s*\{[^}]*display:\s*none\s*!important/)
  })

  it('sets page margins but never forces a paper size, which the dialog already asks', () => {
    expect(SHEET).toMatch(/@page\s*\{[^}]*margin:/)
    expect(SHEET).not.toMatch(/@page\s*\{[^}]*size:/)
  })

  it('keeps the writer’s own highlight colours, which browsers strip by default', () => {
    expect(SHEET).toContain('print-color-adjust: exact')
  })

  it('styles every block class the serializer emits — no orphan on either side', () => {
    for (const className of ['pr-sheet', 'pr-title', 'pr-section', 'pr-line', 'pr-cue']) {
      expect(SHEET, `${className} is emitted but never styled`).toContain(`.${className}`)
    }
  })
})
