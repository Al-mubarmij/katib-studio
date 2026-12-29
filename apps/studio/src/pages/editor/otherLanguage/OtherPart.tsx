/** One part of the other page, set as the page itself is and read only: a press goes to the words pressed. */
import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { DOMSerializer } from 'prosemirror-model'
import type { Section } from '@katib/core'
import { headingDirection } from '../canvas/headingLine'
import { canvasSchema } from '../canvas/schema'
import { sectionNode, splitBody } from '../canvas/sync'

/** Where in the part's words a point of the screen is, or null over its title. */
function placeAt(part: HTMLElement, section: Section, x: number, y: number): number | null {
  // Each browser has one of the two, or both.
  const from: { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null; caretRangeFromPoint?: (x: number, y: number) => Range | null } = document
  const range = from.caretPositionFromPoint ? null : from.caretRangeFromPoint?.(x, y)
  const found = from.caretPositionFromPoint?.(x, y) ?? (range ? { offsetNode: range.startContainer, offset: range.startOffset } : null)
  const element = found && (found.offsetNode instanceof Element ? found.offsetNode : found.offsetNode.parentElement)
  if (element?.closest('.pc-heading-line')) return null
  const lines = [...part.querySelectorAll<HTMLElement>('.pc-para')]
  const line = element?.closest<HTMLElement>('.pc-para')
  const at = line ? lines.indexOf(line) : -1
  // Beside the words and under them: the end of the part.
  if (!found || !line || at < 0) return section.body.length
  const before = document.createRange()
  before.setStart(line, 0)
  before.setEnd(found.offsetNode, found.offset)
  const held = before.cloneContents()
  return splitBody(section.body).slice(0, at).reduce((sum, { text, sep }) => sum + text.length + sep.length, (held.textContent ?? '').length + held.querySelectorAll('br').length)
}

export function OtherPart({ section, marker, style, onPress }: { section: Section; marker: string; style?: CSSProperties; onPress: (words?: { start: number; end: number }) => void }) {
  const ref = useRef<HTMLElement>(null)
  const drawn = useMemo(() => sectionNode(section, { marker: () => marker }), [section, marker])
  useEffect(() => {
    const part = ref.current!
    const [heading, ...lines] = [...DOMSerializer.fromSchema(canvasSchema).serializeFragment(drawn.content).children]
    const line = document.createElement('div')
    line.className = 'pc-heading-line'
    line.dir = headingDirection(drawn) ?? ''
    heading!.setAttribute('dir', line.dir)
    // What the part is, and here no way to change it.
    const role = heading!.querySelector('.pc-marker')
    if (role) {
      const word = document.createElement('span')
      word.className = 'pc-marker'
      word.textContent = role.textContent
      role.replaceWith(word)
    }
    line.append(heading!)
    part.replaceChildren(line, ...lines)
  }, [drawn])
  return (
    // The keyboard's way to the page is its name, over it (`TwoPages.tsx`).
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
    <section
      ref={ref}
      className="pc-section tl-part"
      data-other-section={section.id}
      style={style}
      onClick={(event) => {
        // Words being chosen to copy are not a press.
        if (window.getSelection()?.isCollapsed === false) return
        const place = placeAt(ref.current!, section, event.clientX, event.clientY)
        onPress(place === null ? undefined : { start: place, end: place })
      }}
    />
  )
}
