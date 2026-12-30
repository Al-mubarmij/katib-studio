import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'
import { createDocument } from '@katib/core'
import { LONG_VIDEO_DELIVERABLES_PROFILE, LONG_VIDEO_FORMAT, YOUTUBE_PACKAGING_PROFILE } from '@katib/packs'
import { roleLabel } from '@/pages/editor/InspectorTab'
import { PromiseStrip } from '@/pages/editor/PromiseStrip'
import { OutlineView } from '@/pages/editor/OutlineView'
import { defaultOutlineLayout } from '@/pages/editor/outlineColumns'
import { ShortFrame } from '@/pages/editor/deliverables/ShortFrame'
import { PackagingPreview } from '@/pages/editor/packaging/PackagingPreview'

/**
 * ARABIC KEEPS ITS LETTERS JOINED AND ITS LINES WHOLE (ADR 0243 §3).
 *
 * Tracking pulls Arabic's joined letters apart, and Arabic has no capitals to set
 * (`arabic-script-standards-and-typography.md` §7.3). So every rule that tracks or
 * capitalises text an Arabic writer's words can land in has a `:lang(ar)` reset, and the
 * test reads the REAL rules out of the stylesheets and asks the browser engine what an
 * Arabic element and an English one get. jsdom's `getComputedStyle` honours `:lang()`,
 * checked once before this was written. The second half is the other end of the same
 * rule: an element that truncates or clamps the writer's text takes its direction from
 * that text, so the ellipsis falls at the text's own end.
 */

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const css = (path: string) => readFileSync(resolve(SRC, path), 'utf8')
const UI = (path: string) => readFileSync(resolve(SRC, '../../../packages/ui/src', path), 'utf8')

/** Every block in `sheet` whose selector list is exactly `selector` (one rule each). */
function rules(sheet: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const found = [...sheet.matchAll(new RegExp(`(^|\\n)${escaped}\\s*\\{[^}]*\\}`, 'g'))].map((m) => m[0])
  if (found.length === 0) throw new Error(`no "${selector}" rule`)
  return found.join('\n')
}

let style: HTMLStyleElement | null = null
afterEach(() => {
  style?.remove()
  style = null
  document.body.innerHTML = ''
})

function computed(tag: string, className: string, lang: string | null): CSSStyleDeclaration {
  const element = document.createElement(tag)
  element.className = className
  if (lang) element.lang = lang
  element.textContent = lang === 'ar' ? 'الخطاف' : 'Hook'
  document.body.append(element)
  return getComputedStyle(element)
}

const RESETS: { name: string; sheet: () => string; selector: string; tag: string; transform: boolean }[] = [
  { name: 'a search hit\'s section stamp (B2.1)', sheet: () => UI('type.css'), selector: '.w-stamp', tag: 'bdi', transform: true },
  { name: 'the role marker beside a heading (B2.2)', sheet: () => css('pages/editor/canvas/canvas.css'), selector: '.pc-marker', tag: 'button', transform: true },
  { name: 'the delivery marker (B2.2)', sheet: () => css('pages/editor/canvas/marks.css'), selector: '.ed-delivery-marker', tag: 'button', transform: true },
  { name: 'the read lenses\' role marker', sheet: () => css('pages/editor/editor.css'), selector: '.ed-section-marker', tag: 'span', transform: true },
  { name: 'the prompter\'s cue (B2.3)', sheet: () => css('pages/editor/teleprompter.css'), selector: '.tp-cue', tag: 'h2', transform: true },
  { name: 'the preview\'s cue (B2.3)', sheet: () => css('pages/editor/preview.css'), selector: '.pv-cue', tag: 'h2', transform: true },
]

describe('no tracking and no capitals on Arabic letters (ADR 0243 §3)', () => {
  for (const reset of RESETS) {
    it(`${reset.name}: reset for Arabic, unchanged for English`, () => {
      const sheet = reset.sheet()
      style = document.createElement('style')
      style.textContent = `${rules(sheet, reset.selector)}\n${rules(sheet, `${reset.selector}:lang(ar)`)}`
      document.head.append(style)
      const english = computed(reset.tag, reset.selector.slice(1), null)
      const arabic = computed(reset.tag, reset.selector.slice(1), 'ar')
      expect(english.letterSpacing).not.toBe('normal')
      expect(arabic.letterSpacing).toBe('normal')
      if (reset.transform) {
        expect(english.textTransform).toBe('uppercase')
        expect(arabic.textTransform).toBe('none')
      }
    })
  }

  it('Arabic body text takes 0.1 more leading than Latin (B3.3)', () => {
    const sheet = css('pages/editor/canvas/canvas.css')
    style = document.createElement('style')
    style.textContent = `${rules(sheet, '.pc-para')}\n${rules(sheet, '.pc-para:lang(ar)')}`
    document.head.append(style)
    expect(computed('p', 'pc-para', null).lineHeight).toBe('var(--w-reading-leading)')
    expect(computed('p', 'pc-para', 'ar').lineHeight).toBe('calc(var(--w-reading-leading) + 0.1)')
  })
})

/* ---- the elements carry the language their rule reads ------------------------- */

function render(markup: string): HTMLElement {
  const host = document.createElement('div')
  host.innerHTML = markup
  document.body.append(host)
  return host
}

describe('each element says its own language and direction (ADR 0243 §3)', () => {
  it('the read lenses\' role marker carries the Arabic word\'s lang, and none for English', () => {
    const document = { ...createDocument(LONG_VIDEO_FORMAT), sections: [{ id: 's1', role: 'hook', title: 'افتتاحية', body: '' }] }
    // The hook's part in the video script's own Arabic structure (ADR 0243 §2), through
    // the page's own rule for the word before a title, which the Outline is handed.
    const outline = (language?: string) =>
      renderToStaticMarkup(
        <OutlineView
          document={document}
          format={LONG_VIDEO_FORMAT}
          marker={(section) => (section.role ? roleLabel(section.role, LONG_VIDEO_FORMAT, language) : '')}
          tempo={150}
          settings={{
            layout: defaultOutlineLayout(),
            onLayoutChange: () => {},
            sort: null,
            onSortChange: () => {},
            length: '',
            onColumnMenu: () => {},
          }}
          onPick={() => {}}
        />,
      )
    const arabic = render(outline('ar'))
    const marker = arabic.querySelector('.ed-section-marker')!
    expect(marker.textContent).toBe('المقدمة')
    expect(marker.getAttribute('lang')).toBe('ar')
    const english = render(outline())
    expect(english.querySelector('.ed-section-marker')?.hasAttribute('lang')).toBe(false)
  })

  it('each half of the Promise strip truncates in its own direction (B1.4)', () => {
    const host = render(
      renderToStaticMarkup(
        <PromiseStrip
          pinsPromise
          placeholder={false}
          promise={{ idea: 'فكرة واحدة طويلة جدا', title: 'Why Chernobyl exploded', hook: 'لم يكن المفاعل' }}
        />,
      ),
    )
    const idea = host.querySelector('.promise-strip__idea')!
    expect(idea.getAttribute('dir')).toBe('auto')
    expect(idea.getAttribute('lang')).toBe('ar')
    expect(host.querySelector('.promise-strip__title')?.getAttribute('dir')).toBe('auto')
    expect(host.querySelector('.promise-strip__title')?.hasAttribute('lang')).toBe(false)
    expect(host.querySelector('.promise-strip__hook')?.getAttribute('lang')).toBe('ar')
  })

  it('an idea in two languages is a line to each, each cut at its own end', () => {
    const host = render(renderToStaticMarkup(<PromiseStrip pinsPromise placeholder={false} promise={{ idea: 'The freshest cup in Riyadh\n\nلا نحمّص قهوتك إلا إذا طلبتها', title: '', hook: '' }} />))
    expect([...host.querySelectorAll('.promise-strip__idea')].map((one) => [one.textContent, one.getAttribute('lang')])).toEqual([['The freshest cup in Riyadh', null], ['لا نحمّص قهوتك إلا إذا طلبتها', 'ar']])
    expect(host.querySelectorAll('.promise-strip__sep')).toHaveLength(1)
  })

  it('a short frame\'s clamped title and caption take their direction from their words (B1.4)', () => {
    const host = render(
      renderToStaticMarkup(
        <ShortFrame
          frame={LONG_VIDEO_DELIVERABLES_PROFILE.shortFrame}
          title="الاختبار الذي فشل"
          coverLine=""
          caption="أطفأوه عن عمد"
          duration="0:42"
        />,
      ),
    )
    for (const clamped of ['.dl-sframe__title', '.dl-sframe__caption']) {
      expect(host.querySelector(clamped)?.getAttribute('dir'), clamped).toBe('auto')
      expect(host.querySelector(clamped)?.getAttribute('lang'), clamped).toBe('ar')
    }
  })

  it('the packaging preview\'s clamped title and snippet take their direction from their words (B1.5)', () => {
    const search = YOUTUBE_PACKAGING_PROFILE.surfaces.find((surface) => surface.id === 'search')!
    const host = render(
      renderToStaticMarkup(
        <PackagingPreview
          surface={search}
          title="لماذا انفجر تشيرنوبل"
          thumbnailText=""
          description="لم يكن قلب المفاعل هو ما فشل أولاً"
          duration="12:00"
          emptyTitleHint="Script"
        />,
      ),
    )
    for (const clamped of ['.pk-frame__title', '.pk-frame__snippet']) {
      expect(host.querySelector(clamped)?.getAttribute('dir'), clamped).toBe('auto')
      expect(host.querySelector(clamped)?.getAttribute('lang'), clamped).toBe('ar')
    }
  })
})
