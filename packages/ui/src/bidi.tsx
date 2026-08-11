import { type ReactNode } from 'react'
import { cn } from './cn'

/**
 * Bidi isolation primitives (ported from the Deewan app).
 *
 * IDs, numbers, URLs and Latin names inside Arabic text render inside isolates so
 * the bidi algorithm cannot reorder them into nonsense. We isolate structurally
 * with `<bdi>` rather than injecting LRM/RLM characters. EN + AR with real bidi is
 * the studio's sharpest edge (Charter principle 7).
 */

interface BidiProps {
  children: ReactNode
  className?: string
}

/**
 * Isolate a run whose direction should be inferred from its own content. Use for
 * user- or corpus-authored text of unknown language (draft bodies, entity names,
 * filenames).
 */
export function Bidi({ children, className }: BidiProps) {
  return <bdi className={cn('isolate-auto', className)}>{children}</bdi>
}

/**
 * Isolate a run that is definitionally left-to-right: IDs, hashes, versions, URLs,
 * file paths, model names, ISO timestamps. Never localise the digits inside one of
 * these.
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
