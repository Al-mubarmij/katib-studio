import { type ReactNode } from 'react'
import { dirOfText, languageOfText, primaryLanguage } from '@katib/core/passageLanguage'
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
 *
 * WHICH DIRECTION (ADR 0243 point 6). Words that are shown run the way they are mostly
 * written (`dirOfText`), so an English remark that opens with the Arabic it is about reads as
 * English: `autoDir`, `<Bidi>`, `<Lines>`. A field being typed into keeps the browser's own
 * reading, its first letter (`fieldDir`), so a line never turns over under the writer's hands.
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

/** The text's direction, and `lang` when its language differs from the page's. */
export interface AutoDir {
  dir: ReturnType<typeof dirOfText>
  lang?: string
}

/**
 * The two attributes for a field, an `<input>`, a `<textarea>` or anything else being typed
 * into: `<input {...fieldDir(value)}>`. The first letter settles its direction, and `lang`
 * follows what is typed (Firefox's spell check reads it there).
 */
export function fieldDir(text: string): AutoDir {
  const lang = passageLang(text)
  return lang ? { dir: 'auto', lang } : { dir: 'auto' }
}

/** The same for an element that shows the writer's text: `<p {...autoDir(text)}>`. */
export function autoDir(text: string): AutoDir {
  return { ...fieldDir(text), dir: dirOfText(text) }
}

/**
 * The same for a translation's text, where the studio knows better than the script:
 * the translation's own BCP 47 code, reduced to its primary subtag as H58 asks (`ar` for
 * `ar-EG`), when it differs from the page's. A translation with no code (written before
 * the language picker) falls back to the script rule, as does one in the page's own
 * language. On a field, take its `lang` beside `fieldDir`.
 */
export function translationDir(translation: { code?: string }, text: string): AutoDir {
  const code = primaryLanguage(translation.code ?? '')
  return { ...autoDir(text), ...(code && code !== primaryLanguage(pageLanguage()) && { lang: code }) }
}

/** The text a run's language is read from: its children, when they are plain text. */
function plainText(children: ReactNode): string | undefined {
  const parts = [children].flat()
  return parts.every((part) => typeof part === 'string' || typeof part === 'number') ? parts.join('') : undefined
}

/**
 * Isolate a run whose direction should be inferred from its own content. Use for
 * user- or corpus-authored text of unknown language (draft bodies, entity names,
 * filenames). It carries the run's `lang` too: read from its children when they are
 * plain text, or from `text` when they are not (a highlighted excerpt, a quote in
 * marks).
 */
export function Bidi({ children, className, text }: BidiProps & { text?: string }) {
  return (
    <bdi className={cn('isolate-auto', className)} {...autoDir(text ?? plainText(children) ?? '')}>
      {children}
    </bdi>
  )
}

interface LinesProps {
  text: string
  as?: 'p' | 'span'
  className?: string
  /** Draws a stretch of the words, where they are more than plain text. */
  part?: (from: number, to: number) => ReactNode
}

/**
 * Words of several lines that each run their own way: a caption in two languages, a section of
 * a script.
 */
export function Lines({ text, as: As = 'p', className, part = (from, to) => text.slice(from, to) }: LinesProps) {
  let end = 0
  return (
    <As className={className}>
      {text.split(/(?<=\n)/).map((line, at) => (
        <span key={at} {...autoDir(line)} style={{ display: 'block' }}>
          {part(end, (end += line.length))}
        </span>
      ))}
    </As>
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
