/**
 * THE LISTS, BEFORE THE COUNTING (ADR 0261): the question, and under it the place a list is pasted or a
 * file chosen. What came shows whole at once, and more lists than one stand one under another: two
 * people can each bring one at the same moment. Lines of the web page round the list are left out, and
 * one press shows them; Take out… finds a word and takes out every line that has it.
 *
 * It is kept as it comes in, so somebody who closes the studio before Start finds their list.
 *
 * Precedent: `reference/patterns/a-list-brought-in.md`.
 */
import { Fragment, useEffect, useRef, useState, type ClipboardEvent } from 'react'
import { linesWith } from '@katib/core/broughtList'
import { examplesIn, namePile, PILE_LIMIT, setAside, startPiles, type Pile } from '@katib/core/count'
import { todayIn } from '@katib/core/posts'
import { cn, fieldDir, Words } from '@katib/ui'
import { chooseFile } from '@/shared/chooseFile'
import { useAutoGrow } from '@/shared/autoGrow'
import { sayDimmedReason } from '@/shared/dimmedReason'
import { toastFoot } from '@/shared/phone/toastFoot'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { QuestionField } from './QuestionField'
import { LIST_FILES, type Into, type OpenCount } from './useCount'

/** What Start needs, for the desk's foot and a phone's bar. It starts every list there is. */
export function startOf({ doc, words, changeDocument }: OpenCount, lists: readonly Pile[]) {
  const ready = lists.some(({ id }) => examplesIn(doc, id).some(({ aside }) => !aside))
  return {
    reason: !doc.title.trim() ? words.noQuestion : ready ? undefined : words.noList,
    start: () => void changeDocument(doc.id, (was) => startPiles(was, todayIn(undefined, new Date()))),
  }
}

interface ListPageProps {
  count: OpenCount
  lists: readonly Pile[]
  /** The list that what is pasted goes to; a new one while there is none with this id. */
  to: Into | undefined
  /** The line to show. */
  show?: string
  phone: boolean
  /** Why Start cannot run. */
  reason: string | undefined
  onStart: () => void
  onBack?: () => void
  onBring: (raw: string) => void
  onFile: (file: File | null) => Promise<void>
}

export function ListPage({ count, lists, to, show, phone, reason, onStart, onBack, onBring, onFile }: ListPageProps) {
  const { doc, words, changeDocument } = count
  const edits = useWrites()
  const each = lists.map((list) => {
    const held = examplesIn(doc, list.id)
    return { list, kept: held.filter(({ aside }) => !aside), out: held.filter(({ aside }) => aside) }
  })
  const kept = each.flatMap((one) => one.kept)
  const out = each.flatMap((one) => one.out)
  const held = kept.length + out.length
  const room = (each.find(({ list }) => list.id === to?.id)?.kept.length ?? 0) < PILE_LIMIT
  // The name a list has before it is here, where it is another one counted again.
  const again = lists.some(({ id }) => id === to?.id) ? undefined : count.piles.find(({ id }) => id === to?.follows)
  const [finding, setFinding] = useState<string | null>(null)
  const [showsOut, setShowsOut] = useState(false)
  const found = finding === null ? new Set<string>() : linesWith(kept, finding)
  const seesOut = showsOut && out.length > 0
  const stop = () => setFinding(null)
  const aside = (ids: ReadonlySet<string>, is: boolean) => void changeDocument(doc.id, (was) => setAside(was, ids, is))
  const takeOut = () => {
    aside(found, true)
    stop()
  }
  const line = useRef<HTMLLIElement>(null)
  // In braces: in the newest Chrome this gives a promise back, and an effect may not.
  useEffect(() => {
    line.current?.scrollIntoView({ block: 'center' })
  }, [show])
  const start = (
    <button type="button" className="ed-control ed-control--primary count-button count-foot__start" aria-disabled={reason ? true : undefined} {...edits.press(() => (reason ? sayDimmedReason(reason) : onStart()))}>
      {words.start}
    </button>
  )

  return (
    <>
      <div className="count-list">
        <div className="count-list__column">
          <QuestionField count={count} />
          {finding === null ? null : (
            <div className="count-find">
              <input
                className="count-field count-find__field"
                type="search"
                aria-label={words.find}
                placeholder={words.find}
                // The press that opened it was for typing in it.
                // eslint-disable-next-line jsx-a11y/no-autofocus
                autoFocus
                {...(finding ? fieldDir(finding) : { dir: words.dir })}
                value={finding}
                onChange={(event) => setFinding(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') stop()
                  if (event.key === 'Enter' && !event.nativeEvent.isComposing && found.size > 0) edits.act(takeOut)()
                }}
              />
              <button type="button" className="ed-control count-button" onClick={stop}>
                {words.cancel}
              </button>
              <button type="button" className="ed-control count-button" {...edits.press(takeOut, found.size === 0)}>
                {words.take(words.number(found.size))}
              </button>
            </div>
          )}
          {each.map(({ list, kept: lines, out: left }) => (
            <Fragment key={list.id}>
              <div className="count-list__head">
                <input
                  className="count-name"
                  aria-label={words.pile}
                  placeholder={words.pile}
                  value={list.name}
                  {...fieldDir(list.name, words.pile)}
                  {...edits.type((event) => {
                    const name = event.currentTarget.value
                    void changeDocument(doc.id, (was) => namePile(was, list.id, name), `count:name:${list.id}`)
                  })}
                />
                <span className="count-quiet">{words.number(lines.length)}</span>
              </div>
              <ul className="count-lines">
                {(seesOut ? left : finding?.trim() ? lines.filter(({ id }) => found.has(id)) : lines).map((one) => (
                  <li key={one.id} ref={one.id === show ? line : undefined} className={cn('count-line', seesOut && 'is-out')}>
                    <Words className="count-line__words">
                      {one.text}
                    </Words>
                    {seesOut ? (
                      <button type="button" className="ed-control count-button" {...edits.press(() => aside(new Set([one.id]), false), false)}>
                        {words.putBack}
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            </Fragment>
          ))}
          {again ? (
            <div className="count-list__head">
              <Words as="p" className="count-name">
                {again.name || words.pile}
              </Words>
            </div>
          ) : null}
          {room && !seesOut && finding === null ? <PasteField words={words} phone={phone} onBring={onBring} onFile={onFile} /> : null}
        </div>
      </div>
      {phone && (held === 0 || finding !== null) ? null : (
        <div ref={toastFoot} className="count-foot">
          {phone || !onBack ? null : (
            <button type="button" className="ed-control count-button" onClick={onBack}>
              {words.back}
            </button>
          )}
          {held > 0 ? (
            <>
              <button
                type="button"
                className="ed-control count-button"
                {...edits.press(() => {
                  setShowsOut(false)
                  setFinding(finding === null ? '' : null)
                }, kept.length === 0)}
              >
                {words.takeOut}
              </button>
              {out.length > 0 ? (
                <button
                  type="button"
                  className="ed-control count-button"
                  aria-pressed={seesOut}
                  onClick={() => {
                    stop()
                    setShowsOut(!seesOut)
                  }}
                >
                  {words.leftOut(words.number(out.length))}
                </button>
              ) : null}
            </>
          ) : null}
          {phone ? null : reason ? <Tooltip label={reason}>{start}</Tooltip> : start}
        </div>
      )}
    </>
  )
}

/**
 * Where a list is pasted. A paste is taken at once and read as plain text; lines typed by hand are
 * taken when the field is left. Some phones' keyboards put a clipboard in as if it were typed, so
 * several lines arriving together are a paste too.
 */
function PasteField({ words, phone, onBring, onFile }: { words: OpenCount['words']; phone: boolean; onBring: (raw: string) => void; onFile: (file: File | null) => Promise<void> }) {
  const edits = useWrites()
  const field = useRef<HTMLTextAreaElement>(null)
  const [typed, setTyped] = useState('')
  useAutoGrow(field, [typed])
  const take = (raw: string) => {
    setTyped('')
    onBring(raw)
  }
  const onPaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    event.preventDefault()
    const file = event.clipboardData.files[0]
    const text = event.clipboardData.getData('text/plain')
    if (text.trim()) take(typed ? `${typed}\n${text}` : text)
    else if (file) void onFile(file)
  }
  return (
    <div className="count-paste">
      <textarea
        ref={field}
        className="count-field count-paste__field"
        aria-label={words.paste}
        placeholder={words.paste}
        dir={typed ? 'auto' : words.dir}
        value={typed}
        {...edits.type((event) => {
          const now = event.currentTarget.value
          if (now.length > typed.length + 1 && now.slice(typed.length).trim().includes('\n')) take(now)
          else setTyped(now)
        })}
        onPaste={edits.act(onPaste)}
        onBlur={edits.act(() => {
          if (typed.trim()) take(typed)
        })}
      />
      <button type="button" className={cn('ed-control count-button', phone && 'count-button--wide')} {...edits.press(() => void chooseFile(LIST_FILES).then(onFile))}>
        {words.file}
      </button>
    </div>
  )
}
