import { type ReactNode } from 'react'
import { languageOfText, primaryLanguage } from '@katib/core/passageLanguage'
import { cn } from './cn'

/**
 * Bidi isolation primitives (ported from the Deewan app).
 *
 * IDs, numbers, URLs and Latin names inside Arabic text render inside isolates so
 * the bidi algorithm cannot reorder them into nonsense. We isolate structurally
 * with `<bdi>` rather than injecting LRM/RLM characters. EN + AR with real bidi is
 * the studio's sharpest edge (Charter principle 7).
 *
 * DIRECTION AND LANGUAGE TOGETHER (ADR 0240 §5). Direction is what a reader sees; a
 * screen reader picks its pronunciation from `lang` (WCAG 2.2 SC 3.1.2). So every
 * helper here that isolates the writer's text also says which language it is in, by
 * core's one rule, `languageOfText` (ADR 0164): the text's script, against the
 * language the page inherits. Interface words need nothing: they are in the page's
 * own language.
 */

interface BidiProps {
  children: ReactNode
  className?: string
}

/**
 * The language every element here inherits: the page's own, on `<html lang>`. Read on
 * each call rather than kept, so the interface's language (L10) is followed the moment
 * it is set. Empty outside a browser, which marks Arabic and leaves Latin to inherit.
 */
function pageLanguage(): string {
  return typeof document === 'undefined' ? '' : document.documentElement.lang
}

/**
 * The `lang` a run of the writer's text needs on this page, or `undefined` when it
 * agrees with the page. For an element whose `dir` is computed (a teleprompter line's
 * own direction), where `autoDir` would replace that `dir`.
 */
export function passageLang(text: string): string | undefined {
  return languageOfText(text, pageLanguage()) ?? undefined
}

/** `dir="auto"`, and `lang` when the text's language differs from the page's. */
export interface AutoDir {
  dir: 'auto'
  lang?: string
}

/**
 * The two attributes for a plain element, or an `<input>` or `<textarea>`, holding the
 * writer's text: `<p {...autoDir(text)}>`. On a field, pass the field's value, so
 * `lang` follows what is typed (Firefox's spell check reads it there).
 */
export function autoDir(text: string): AutoDir {
  const lang = passageLang(text)
  return lang ? { dir: 'auto', lang } : { dir: 'auto' }
}

/**
 * The same for a translation's text, where the studio knows better than the script:
 * the translation's own BCP 47 code, reduced to its primary subtag as H58 asks (`ar` for
 * `ar-EG`), when it differs from the page's. A translation with no code (written before
 * the language picker) falls back to the script rule, as does one in the page's own
 * language.
 */
export function translationDir(translation: { code?: string }, text: string): AutoDir {
  const code = translation.code ? primaryLanguage(translation.code) : ''
  if (code && code !== primaryLanguage(pageLanguage())) return { dir: 'auto', lang: code }
  return autoDir(text)
}

/** The text a run's language is read from: its children, when they are plain text. */
function plainText(children: ReactNode): string | undefined {
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)
  if (Array.isArray(children) && children.every((c) => typeof c === 'string' || typeof c === 'number')) {
    return children.join('')
  }
  return undefined
}

/**
 * Isolate a run whose direction should be inferred from its own content. Use for
 * user- or corpus-authored text of unknown language (draft bodies, entity names,
 * filenames). It carries the run's `lang` too: read from its children when they are
 * plain text, or from `text` when they are not (a highlighted excerpt, a quote in
 * marks).
 */
export function Bidi({ children, className, text }: BidiProps & { text?: string }) {
  const content = text ?? plainText(children)
  const lang = content === undefined ? undefined : passageLang(content)
  return (
    <bdi className={cn('isolate-auto', className)} lang={lang}>
      {children}
    </bdi>
  )
}

/**
 * Isolate a run that is definitionally left-to-right: IDs, hashes, versions, URLs,
 * file paths, model names, ISO timestamps. Never localise the digits inside one of
 * these. It carries no `lang`: an identifier is not in a language.
 */
export function Ltr({ children, className }: BidiProps) {
  return (
    <bdi className={cn('isolate-ltr', className)} dir="ltr">
      {children}
    </bdi>
  )
}

/**
 * Content direction follows the CONTENT, not the chrome: an Arabic draft stays RTL
 * inside English chrome, and an English source excerpt stays LTR inside Arabic
 * chrome. Wrap every rendered artifact body in this.
 */
export function ContentDirection({
  children,
  lang,
  className,
}: BidiProps & { lang: 'ar' | 'en' }) {
  return (
    <div lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} className={cn('isolate-auto', className)}>
      {children}
    </div>
  )
}
