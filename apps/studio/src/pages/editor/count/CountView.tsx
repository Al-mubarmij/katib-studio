/**
 * A COUNT'S PAGE (ADR 0261), in place of the writing: the list, then one example at a time, then what
 * it came to. Which of the three shows is read from the work and never chosen: a pile whose counting
 * has not started is its list, and one with an example still to answer goes on from there.
 *
 * On a phone each is a screen of its own, with the bar every screen has. The whole page turns with the
 * question, the bar with it: in Arabic it runs from the right.
 *
 * Precedent: `reference/patterns/a-list-brought-in.md`, `reference/patterns/one-example-at-a-time.md`
 * and `reference/patterns/a-number-and-its-pile.md`.
 */
import { useRef, type DragEvent, type ReactNode } from 'react'
import type { Pile } from '@katib/core/count'
import { cn } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import { TopBar, type TopBarBack } from '@/shared/phone/TopBar'
import { useCompactShell } from '@/shared/useCompactShell'
import { MoreButton } from '@/pages/phone/MoreButton'
import type { MenuBarItem } from '../MenuBar'
import { AskPage } from './AskPage'
import { EndPage } from './EndPage'
import { ListPage, startOf } from './ListPage'
import { useAsking } from './useAsking'
import { useCount, type OpenCount } from './useCount'
import './count.css'

interface Phone {
  back: TopBarBack
  more?: () => MenuBarItem[]
  titleField?: ReactNode
}

export function CountView({ phone }: { phone: Phone }) {
  const count = useCount()
  const compact = useCompactShell()
  const { doc, pile } = count
  if (pile?.day) return <Started key={`${doc.id} ${pile.id}`} count={count} pile={pile} phone={compact ? phone : null} />
  return <List key={doc.id} count={count} phone={compact ? phone : null} />
}

/** The page round whichever shows, and the bar of a phone's screen. */
function Frame({ count: { words }, phone, bar, asks = false, onFile, children }: { count: OpenCount; phone: Phone | null; bar: ReactNode; asks?: boolean; onFile?: OpenCount['bringFile']; children: ReactNode }) {
  const files = (event: DragEvent) => onFile !== undefined && event.dataTransfer.types.includes('Files')
  return (
    <div
      className={cn('count', phone && 'count--phone', asks && 'count--asks')}
      dir={words.dir}
      lang={words.lang}
      onDragOver={(event) => {
        if (!files(event)) return
        event.preventDefault()
        event.stopPropagation()
      }}
      onDrop={(event) => {
        if (!files(event)) return
        event.preventDefault()
        event.stopPropagation()
        void onFile!(event.dataTransfer.files[0])
      }}
    >
      {phone ? bar : null}
      {children}
    </div>
  )
}

const more = (phone: Phone | null) => (phone?.more ? <MoreButton items={phone.more} /> : undefined)

function List({ count, phone }: { count: OpenCount; phone: Phone | null }) {
  const edits = useWrites()
  const { reason, start } = startOf(count)
  return (
    <Frame
      count={count}
      phone={phone}
      onFile={edits.limit === null ? count.bringFile : undefined}
      bar={
        <TopBar
          title={count.doc.title}
          titleField={phone?.titleField ?? <span className="count-bar__space" />}
          back={phone?.back}
          actions={more(phone)}
          primary={{ label: count.words.start, onPress: start, disabled: edits.limit !== null || reason !== undefined, reason: edits.limit ?? reason }}
        />
      }
    >
      <ListPage count={count} phone={phone !== null} />
    </Frame>
  )
}

function Started({ count, pile, phone }: { count: OpenCount; pile: Pile; phone: Phone | null }) {
  const edits = useWrites()
  const asking = useAsking(count, pile, edits.limit !== null)
  const asked = useRef(false)
  if (asking.at !== null) asked.current = true
  const parts = { count, pile, asking, phone: phone !== null }
  return (
    <Frame
      count={count}
      phone={phone}
      asks={asking.at !== null}
      bar={<TopBar className="count-bar" title={count.doc.title} titleField={phone?.titleField} back={phone?.back} actions={asking.at === null ? more(phone) : undefined} />}
    >
      {asking.at !== null ? <AskPage {...parts} /> : <EndPage {...parts} arrives={asked.current} />}
    </Frame>
  )
}
