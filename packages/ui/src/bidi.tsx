import { type ComponentPropsWithRef, type CSSProperties, type ElementType, type JSX, type ReactNode } from 'react'
import { directionOfText, languageOfText, primaryLanguage } from '@katib/core/passageLanguage'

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
 * written (`directionOfText`), so an English remark that opens with the Arabic it is about reads as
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
  dir: 'auto' | 'ltr' | 'rtl'
  lang?: string
}

/**
 * The two attributes for a field, an `<input>`, a `<textarea>` or anything else being typed
 * into: `<input {...fieldDir(value)}>`. The first letter settles its direction, and `lang`
 * follows what is typed (Firefox's spell check reads it there). `example` is what stands in the
 * empty field, where that is words and not a figure: an Arabic one stands at the right.
 */
export function fieldDir(text: string, example?: string): AutoDir {
  if (!text && example && directionOfText(example) === 'rtl') return autoDir(example)
  const lang = passageLang(text)
  return { dir: 'auto', ...(lang && { lang }) }
}

/**
 * The same for an element that shows the writer's text: `<p {...autoDir(text)}>`. It says the
 * direction by name: `auto` looks past every `<bdi>` in the box, so a line of the writer's words with
 * its quote or its lit words set apart inside would stand at the left.
 */
export function autoDir(text: string): AutoDir {
  return { ...fieldDir(text), dir: directionOfText(text) ?? 'auto' }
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

/** A stretch of the other script in a line: the whole of it, for «Riyadh Season» in two pieces would
 *  stand the wrong way round. In an Arabic line a number is one too. */
const stretch = (own: string, other: string, or = '') =>
  new RegExp(`(\\p{sc=${own}}(?:[^\\p{sc=${other}}()]*\\([^\\p{sc=${other}}()]*\\))*(?:[^\\p{sc=${other}}()]*[\\p{sc=${own}}\\p{M}\\d٠-٩%])?${or})`, 'u')
const STRETCH = { ltr: stretch('Arab', 'Latn'), rtl: stretch('Latn', 'Arab', '|[\\d٠-٩]+(?:[.,:/٫٬][\\d٠-٩]+)*') }

/** How wide these words are at the least, for `base.css` to say whether a line has room for them. */
const wide = (words: string) => ({ '--line': `${words.length * 0.38 + words.replace(/\W/g, '').length * 0.11}em` })

/**
 * THE WORDS OF A LINE THAT MAY BE CUT (ADR 0243 point 3): the browser cuts an Arabic line at its left
 * edge, and there an English name or a number begins, so «Riyadh» was left as "adh…". Each is a piece
 * of its own, which a box cut in one line shows whole or not at all (`.w-run` in `base.css`); in any
 * other box it is as if it were not there. `<Words>`, `<Bidi>` and `quotesApart` do it; a button or a
 * cell that draws the words itself draws `{whole(words)}`, and a piece of a line says the line's way.
 */
export function whole(words: string, way = directionOfText(words)): ReactNode {
  const parts = way ? words.split(STRETCH[way]) : []
  let before = 0
  return parts.length > 1
    ? parts.map((part, at) => {
        const style = { direction: way === 'rtl' ? 'ltr' : 'rtl', '--before': `${before / 2}em`, ...wide(words) } as CSSProperties
        before += part.length
        return at % 2 ? <span key={at} className="w-run" lang={passageLang(part)} style={style}>{way === 'ltr' ? whole(part) : part}</span> : part
      })
    : words
}

/**
 * A LINE, A PARAGRAPH OR A NAME OF THE WRITER'S WORDS that has a box of its own: a heading, a
 * cell, a row's title, a wording in a list (ADR 0243 point 8). Direction and language are on the
 * box, so the words stand on their own side of it and a line too long for it is cut at the end of
 * the words. `<Bidi>` inside a plain box gives the words their order and leaves the box the
 * page's: Arabic on the left, and its first words lost at the cut.
 *
 * `as` is the element (a `<span>` with none), and `text` the words where they are drawn from more
 * than plain text (a highlighted line, a quote in marks). A `<button>` or a link that is the
 * writer's words takes `{...autoDir(words)}` itself, and so does the box it stands in.
 */
export function Words<T extends keyof JSX.IntrinsicElements = 'span'>({ as, text, ...rest }: { as?: T; text?: string } & ComponentPropsWithRef<T>) {
  const As = (as ?? 'span') as ElementType
  const plain = plainText(rest.children) ?? ''
  return <As {...autoDir(text ?? plain)} {...rest}>{plain ? whole(plain) : rest.children}</As>
}

/**
 * A RUN inside a sentence of the studio's, or beside other words on one line: set apart, so its
 * letters and numbers do not trade places with what stands round it. It has no class of its own:
 * words that have a box, or a look, are `<Words>` (`arabicLaws.test.ts`). It carries the
 * run's `lang` too: read from its children when they are plain text, or from `text` when they are
 * not.
 */
export function Bidi(run: { children: ReactNode; text?: string }) {
  return Words({ as: 'bdi', style: wide(run.text ?? plainText(run.children) ?? '') as CSSProperties, ...run })
}

/** In quotation marks, or in the two marks a string sets a name apart with, whichever way it says the name runs (`isolateAuto`). */
export const QUOTED = /(“[^”]*”|"[^"]*"|«[^»]*»|[\u2066-\u2068][^\u2069]*\u2069)/

/**
 * A SENTENCE OF THE STUDIO'S with the writer's words in quotation marks: "Delete “السوق”?". Each is
 * set apart inside its marks, so the sentence keeps its order and its marks open the way it runs.
 * Everything that draws a label, a notice or a row's line draws it through here, and the strings
 * stay plain for a screen reader (`saidApart.test.tsx`).
 */
export function quotesApart(sentence: ReactNode): ReactNode {
  return typeof sentence === 'string'
    ? sentence.split(QUOTED).map((part, at) => (at % 2 ? [part[0], <Bidi key={at}>{part.slice(1, -1)}</Bidi>, part.at(-1)] : whole(part)))
    : sentence
}

/**
 * The one side a column or a card stands on, by most of the texts in it: the head and every cell
 * take it as their `dir`, and each cell's own words are set apart inside. Nothing with letters in
 * it gives nothing, and the page's own side stays.
 */
export function sideOf(texts: readonly string[]): 'ltr' | 'rtl' | undefined {
  const sides = texts.map(directionOfText).filter(Boolean)
  return sides.filter((side) => side === 'rtl').length * 2 > sides.length ? 'rtl' : sides.length ? 'ltr' : undefined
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
    <bdi className={className} dir="ltr">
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
    <div lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} className={className}>
      {children}
    </div>
  )
}
