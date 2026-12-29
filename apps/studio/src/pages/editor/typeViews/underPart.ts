/** A line under a part of the page, about its words and none of them (ADR 0259 point 11): what a message is
 *  charged as, how far a string is over its room. It stands at the side the words over it begin on, whatever
 *  the title's: a string's is its key. */
import { firstStrongDirection } from '@katib/core'
import type { Node } from 'prosemirror-model'
import type { EditorState } from 'prosemirror-state'
import { Decoration } from 'prosemirror-view'
import { attrString } from '../canvas/schema'
import { headingDirection, lineDirectionKey } from '../canvas/headingLine'
import './underPart.css'

export function lineUnder(state: EditorState, part: Node, offset: number, key: string, said: string, over: boolean): Decoration {
  const words = part.lastChild!
  const side = attrString(words, 'dir') || firstStrongDirection(words.textContent) || headingDirection(part) || lineDirectionKey.getState(state) || 'ltr'
  const build = () => {
    const line = document.createElement('p')
    line.className = over ? 'tv-under is-over' : 'tv-under'
    line.contentEditable = 'false'
    line.dataset.side = side
    line.append(Object.assign(document.createElement('bdi'), { dir: 'ltr', textContent: said }))
    return line
  }
  return Decoration.widget(offset + part.nodeSize, build, { key: `under:${key}:${side}:${over}:${said}`, side: -2, stopEvent: () => true, ignoreSelection: true })
}
