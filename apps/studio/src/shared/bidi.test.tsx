/**
 * `@katib/ui`'s bidi helpers say which language the writer's words are in (ADR 0240 §5).
 * `packages/ui` has no test runner of its own, so its helpers are proved here, in the one
 * app that renders them, the way the studio's suite already proves the rest of its
 * markup.
 */
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Bidi, Ltr, autoDir, passageLang, translationDir } from '@katib/ui'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const ARABIC = 'كان المفاعل غير مستقر بالفعل.'
const ENGLISH = 'The reactor was already unstable.'

let root: Root | null = null
let host: HTMLElement | null = null
let savedLang = ''

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  savedLang = document.documentElement.lang
  // The studio's own page (apps/studio/index.html).
  document.documentElement.lang = 'en'
})
afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  document.documentElement.lang = savedLang
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function render(node: ReactNode): HTMLElement {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(node))
  return host
}

describe('<Bidi> carries the language of its run (ADR 0240 §5)', () => {
  it('reads it from string children', () => {
    const page = render(
      <>
        <Bidi className="a">{ARABIC}</Bidi>
        <Bidi className="e">{ENGLISH}</Bidi>
      </>,
    )
    expect(page.querySelector('.a')?.getAttribute('lang')).toBe('ar')
    expect(page.querySelector('.e')?.hasAttribute('lang')).toBe(false)
  })

  it('reads it from mixed plain children, the quoted-excerpt shape', () => {
    const quote = ARABIC
    const page = render(<Bidi>“{quote}”</Bidi>)
    expect(page.querySelector('bdi')?.getAttribute('lang')).toBe('ar')
  })

  it('reads it from a text prop when the children are not plain text', () => {
    const page = render(
      <Bidi text={ARABIC}>
        <mark>{ARABIC}</mark>
      </Bidi>,
    )
    expect(page.querySelector('bdi')?.getAttribute('lang')).toBe('ar')
    const unknown = render(
      <Bidi>
        <mark>{ARABIC}</mark>
      </Bidi>,
    )
    // With nothing to read, it says nothing rather than guess.
    expect(unknown.querySelector('bdi')?.hasAttribute('lang')).toBe(false)
  })

  it('says nothing for a run with no letters', () => {
    const page = render(<Bidi>00:12 — 3</Bidi>)
    expect(page.querySelector('bdi')?.hasAttribute('lang')).toBe(false)
  })

  it('under an Arabic page, marks the Latin run English instead', () => {
    document.documentElement.lang = 'ar'
    const page = render(
      <>
        <Bidi className="a">{ARABIC}</Bidi>
        <Bidi className="e">{ENGLISH}</Bidi>
      </>,
    )
    expect(page.querySelector('.a')?.hasAttribute('lang')).toBe(false)
    expect(page.querySelector('.e')?.getAttribute('lang')).toBe('en')
  })

  it('<Ltr> carries none: an identifier is not in a language', () => {
    const page = render(<Ltr>KTB-2026-09</Ltr>)
    expect(page.querySelector('bdi')?.hasAttribute('lang')).toBe(false)
  })
})

describe('autoDir, passageLang and translationDir (ADR 0240 §5)', () => {
  it('autoDir gives dir="auto", and lang only when the text differs from the page', () => {
    expect(autoDir(ARABIC)).toEqual({ dir: 'auto', lang: 'ar' })
    expect(autoDir(ENGLISH)).toEqual({ dir: 'auto' })
    expect(autoDir('')).toEqual({ dir: 'auto' })
    expect(passageLang(ARABIC)).toBe('ar')
    expect(passageLang(ENGLISH)).toBeUndefined()
  })

  it('a field spread with autoDir follows its value', () => {
    const page = render(<textarea aria-label="Note" {...autoDir(ARABIC)} value={ARABIC} readOnly />)
    const field = page.querySelector('textarea')!
    expect(field.getAttribute('dir')).toBe('auto')
    expect(field.getAttribute('lang')).toBe('ar')
  })

  it('translationDir takes the translation’s own code, reduced to its primary subtag', () => {
    expect(translationDir({ code: 'ar-EG' }, '')).toEqual({ dir: 'auto', lang: 'ar' })
    expect(translationDir({ code: 'fr' }, 'Le réacteur.')).toEqual({ dir: 'auto', lang: 'fr' })
  })

  it('translationDir falls back to the script rule without a code, or in the page’s own language', () => {
    expect(translationDir({}, ARABIC)).toEqual({ dir: 'auto', lang: 'ar' })
    expect(translationDir({}, ENGLISH)).toEqual({ dir: 'auto' })
    expect(translationDir({ code: 'en-GB' }, ENGLISH)).toEqual({ dir: 'auto' })
  })
})
