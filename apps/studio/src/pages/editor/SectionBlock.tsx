import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { type Section } from '@katib/core'

/**
 * One section of the continuous page: an editable heading and an auto-growing
 * body. The body textarea always grows to fit its content (no inner scrollbar), so
 * every section stacks into one vertical scroll (ADR 0003). `dir="auto"` makes
 * both fields flip to right-to-left for Arabic content — the studio's sharp edge.
 */
interface SectionBlockProps {
  section: Section
  onEditTitle: (id: string, title: string) => void
  onEditBody: (id: string, body: string) => void
  register: (id: string, el: HTMLElement | null) => void
}

export function SectionBlock({ section, onEditTitle, onEditBody, register }: SectionBlockProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  // Measure the content's natural height and lock the textarea to it — no inner
  // scrollbar, no clipping. Stable so the effects below can depend on it safely.
  const fitBody = useCallback(() => {
    const el = bodyRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [])

  // Grow to fit on mount and on every content change.
  useLayoutEffect(() => {
    fitBody()
  }, [section.body, fitBody])

  // Refit on things that change the WRAPPED height without a content change:
  // the viewport resizing, the textarea's own box changing width, and webfonts
  // loading late (they reflow the text taller). Without this the frozen height
  // clips text. The ResizeObserver refits on width change only, so setting the
  // height back doesn't feed itself an endless resize loop.
  useEffect(() => {
    const el = bodyRef.current
    if (!el) return
    fitBody()

    let lastWidth = el.clientWidth
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? lastWidth
      if (width !== lastWidth) {
        lastWidth = width
        fitBody()
      }
    })
    observer.observe(el)

    window.addEventListener('resize', fitBody)

    let cancelled = false
    void document.fonts.ready.then(() => {
      if (!cancelled) fitBody()
    })

    return () => {
      cancelled = true
      observer.disconnect()
      window.removeEventListener('resize', fitBody)
    }
  }, [fitBody])

  // A stable ref callback so the section registers ONCE, not detach+reattach on
  // every keystroke (which an inline arrow would cause — N6).
  const registerRef = useCallback(
    (el: HTMLElement | null) => register(section.id, el),
    [register, section.id],
  )

  return (
    <section
      className="ed-section"
      data-section-id={section.id}
      aria-label={section.title || 'Untitled section'}
      ref={registerRef}
    >
      {section.role ? <div className="ed-section-role">{section.role}</div> : null}
      <input
        className="ed-section-title"
        aria-label="Section title"
        value={section.title}
        dir="auto"
        placeholder="Untitled section"
        onChange={(e) => onEditTitle(section.id, e.target.value)}
      />
      <textarea
        ref={bodyRef}
        className="ed-section-body"
        aria-label={`${section.title || 'Section'} body`}
        value={section.body}
        dir="auto"
        rows={1}
        placeholder="Write…"
        onChange={(e) => onEditBody(section.id, e.target.value)}
      />
    </section>
  )
}
