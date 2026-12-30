/**
 * `@katib/ui`'s bidi helpers say which language the writer's words are in (ADR 0240 §5).
 * `packages/ui` has no test runner of its own, so its helpers are proved here, in the one
 * app that renders them, the way the studio's suite already proves the rest of its
 * markup.
 */
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { autoDir, Bidi, fieldDir, Lines, Ltr, passageLang, quotesApart, translationDir, Words } from '@katib/ui'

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
        <Words className="a">{ARABIC}</Words>
        <Words className="e">{ENGLISH}</Words>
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
        <Words className="a">{ARABIC}</Words>
        <Words className="e">{ENGLISH}</Words>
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
  it('autoDir names the direction, and lang only when the text differs from the page', () => {
    expect(autoDir(ARABIC)).toEqual({ dir: 'rtl', lang: 'ar' })
    expect(autoDir(ENGLISH)).toEqual({ dir: 'ltr' })
    expect(autoDir('')).toEqual({ dir: 'auto' })
    expect(passageLang(ARABIC)).toBe('ar')
    expect(passageLang(ENGLISH)).toBeUndefined()
  })

  it('a field spread with fieldDir follows its value', () => {
    const page = render(<textarea aria-label="Note" {...fieldDir(ARABIC)} value={ARABIC} readOnly />)
    const field = page.querySelector('textarea')!
    expect(field.getAttribute('dir')).toBe('auto')
    expect(field.getAttribute('lang')).toBe('ar')
  })

  it('an empty field starts where the words of its example do (ADR 0243 point 6)', () => {
    expect(fieldDir('', 'سطر المصدر')).toEqual({ dir: 'rtl', lang: 'ar' })
    expect(fieldDir('', 'The line of the source')).toEqual({ dir: 'auto' })
    expect(fieldDir('a', 'سطر المصدر')).toEqual({ dir: 'auto' })
  })

  it('a line with words set apart inside it still stands on its own side (ADR 0243 point 8)', () => {
    // `auto` looks past every <bdi>, so this line would have stood at the left.
    const page = render(<Words text="“السوق”">{quotesApart('“السوق”')}</Words>)
    expect(page.querySelector('span')!.dir).toBe('rtl')
    expect(page.querySelector('bdi')!.dir).toBe('rtl')
  })

  it('translationDir takes the translation’s own code, reduced to its primary subtag', () => {
    expect(translationDir({ code: 'ar-EG' }, '')).toEqual({ dir: 'auto', lang: 'ar' })
    expect(translationDir({ code: 'fr' }, 'Le réacteur.')).toEqual({ dir: 'ltr', lang: 'fr' })
  })

  it('translationDir falls back to the script rule without a code, or in the page’s own language', () => {
    expect(translationDir({}, ARABIC)).toEqual({ dir: 'rtl', lang: 'ar' })
    expect(translationDir({}, ENGLISH)).toEqual({ dir: 'ltr' })
    expect(translationDir({ code: 'en-GB' }, ENGLISH)).toEqual({ dir: 'ltr' })
  })
})

describe('words in both scripts (ADR 0243 point 6)', () => {
  const ABOUT_ARABIC = '«طازة كل يوم» is wrong twice.'
  const ABOUT_LATIN = 'Instagram ما يحتاج هذا كله.'

  it('shown, they run the way they are mostly written, and say so', () => {
    expect(autoDir(ABOUT_ARABIC)).toEqual({ dir: 'ltr' })
    expect(autoDir(ABOUT_LATIN)).toEqual({ dir: 'rtl', lang: 'ar' })
    expect(translationDir({ code: 'fr' }, 'سارة arrive demain.')).toEqual({ dir: 'ltr', lang: 'fr' })
    const page = render(
      <>
        <Words className="e">{ABOUT_ARABIC}</Words>
        <Words className="a">{ABOUT_LATIN}</Words>
        <Words className="one">{ARABIC}</Words>
      </>,
    )
    expect([...page.querySelectorAll('.e, .a, .one')].map((line) => line.getAttribute('dir'))).toEqual(['ltr', 'rtl', 'rtl'])
  })

  it.each<[string, string[]]>([
    ['إطلاق الربيع 2027 في Riyadh Season والمدينة', ['2027', 'Riyadh Season']],
    ['المدينة (Wad Madani) والنيل (الأزرق)', ['Wad Madani']],
    ['موسم الربيع Riyadh Season (KSA) 2027، بنسبة 45.5%', ['Riyadh Season (KSA) 2027', '45.5']],
    ['وInstagram في ٣٫٥ دقيقة', ['Instagram', '٣٫٥']],
    ['The flood in الفيضان الكبير أولًا سنة 1946 and after', ['الفيضان الكبير أولًا سنة 1946']],
    ['The flood of 1946', []],
    ['فيضان النيل', []],
  ])('in a line, each stretch that runs the other way is one piece, and the words stay the same: %s', (line, pieces) => {
    const page = render(<Words>{line}</Words>)
    expect([...page.querySelectorAll('span > .w-run')].filter((one) => !one.parentElement!.matches('.w-run')).map((one) => one.textContent)).toEqual(pieces)
    expect(page.textContent).toBe(line)
    const way = page.querySelector('[dir]')!.getAttribute('dir')
    for (const one of page.querySelectorAll<HTMLElement>('.w-run')) if (!one.parentElement!.matches('.w-run')) expect(one.style.direction).toBe(way === 'rtl' ? 'ltr' : 'rtl')
  })

  it('being typed, they keep the first letter’s way, so no word turns the line over', () => {
    let typed = ''
    const ways = [...ABOUT_ARABIC].map((letter) => fieldDir((typed += letter)).dir)
    expect(new Set(ways)).toEqual(new Set(['auto']))
  })

  it('<Lines> tells each such line its own way, and leaves the words as they were', () => {
    const text = `${ABOUT_ARABIC}\n00:00 Hook\n\n${ABOUT_LATIN}`
    const page = render(<Lines className="w" text={text} part={(from, to) => <b>{text.slice(from, to)}</b>} />)
    const words = page.querySelector('.w')!
    expect(words.textContent).toBe(text)
    expect([...words.children].map((line) => line.getAttribute('dir'))).toEqual(['ltr', 'ltr', 'auto', 'rtl'])
    expect([...words.children].map((line) => line.getAttribute('lang'))).toEqual([null, null, null, 'ar'])
  })
})
