/**
 * THE LIST, BEFORE THE COUNTING (ADR 0261): the question, and under it the place a list is pasted or a
 * file chosen. What came shows whole at once. Lines of the web page round the list are left out, and
 * one press shows them; Take out… finds a word and takes out every line that has it.
 *
 * It is kept as it comes in, so somebody who closes the studio before Start finds their list.
 *
 * Precedent: `reference/patterns/a-list-brought-in.md`.
 */
import { useRef, useState, type ClipboardEvent, type ReactNode } from 'react'
import { linesWith } from '@katib/core/broughtList'
import { examplesIn, namePile, PILE_LIMIT, setAside, startPile, type Counted } from '@katib/core/count'
import { todayIn } from '@katib/core/posts'
import { autoDir, cn } from '@katib/ui'
import { chooseFile } from '@/shared/chooseFile'
import { useAutoGrow } from '@/shared/autoGrow'
import { sayDimmedReason } from '@/shared/dimmedReason'
import { toastFoot } from '@/shared/phone/toastFoot'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { QuestionField } from './QuestionField'
import { LIST_FILES, type OpenCount } from './useCount'

const NONE: readonly Counted[] = []
/** Today, by the clock of the device. */

/** What Start needs, for the desk's foot and a phone's bar. */
export function startOf({ doc, words, pile, changeDocument }: OpenCount) {
  const ready = pile !== undefined && examplesIn(doc, pile.id).some(({ aside }) => !aside)
  return {
    reason: !doc.title.trim() ? words.noQuestion : ready ? undefined : words.noList,
    start: () => void changeDocument(doc.id, (was) => startPile(was, pile!.id, todayIn(undefined, new Date()))),
  }
}

export function ListPage({ count, phone }: { count: OpenCount; phone: boolean }) {
  const { doc, words, pile, changeDocument, bring, bringFile } = count
  const edits = useWrites()
  const held = pile ? examplesIn(doc, pile.id) : NONE
  const kept = held.filter(({ aside }) => !aside)
  const out = held.filter(({ aside }) => aside)
  const [finding, setFinding] = useState<string | null>(null)
  const [showsOut, setShowsOut] = useState(false)
  const found = finding === null ? new Set<string>() : linesWith(kept, finding)
  const seesOut = showsOut && out.length > 0
  const shown = seesOut ? out : finding?.trim() ? kept.filter(({ id }) => found.has(id)) : kept
  const stop = () => setFinding(null)
  const aside = (ids: ReadonlySet<string>, is: boolean) => void changeDocument(doc.id, (was) => setAside(was, ids, is))
  const takeOut = () => {
    aside(found, true)
    stop()
  }

  return (
    <>
      <div className="count-list">
        <div className="count-list__column">
          <QuestionField count={count} />
          {pile && held.length > 0 ? (
            <>
              <div className="count-list__head">
                <input
                  className="count-name"
                  aria-label={words.pile}
                  placeholder={words.pile}
                  value={pile.name}
                  {...autoDir(pile.name || words.pile)}
                  {...edits.type((event) => {
                    const name = event.currentTarget.value
                    void changeDocument(doc.id, (was) => namePile(was, pile.id, name), 'count:name')
                  })}
                />
                <span className="count-quiet">{words.number(kept.length)}</span>
              </div>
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
                    dir="auto"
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
              <ul className="count-lines">
                {shown.map((one) => (
                  <li key={one.id} className={cn('count-line', seesOut && 'is-out')}>
                    <span className="count-line__words" {...autoDir(one.text)}>
                      {one.text}
                    </span>
                    {seesOut ? (
                      <button type="button" className="ed-control count-button" {...edits.press(() => aside(new Set([one.id]), false), false)}>
                        {words.putBack}
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {kept.length < PILE_LIMIT && !seesOut && finding === null ? <PasteField count={count} phone={phone} onBring={bring} onFile={bringFile} /> : null}
        </div>
      </div>
      {phone && (held.length === 0 || finding !== null) ? null : (
        <div ref={toastFoot} className="count-foot">
          {held.length > 0 ? (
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
          {phone ? null : <StartButton count={count} />}
        </div>
      )}
    </>
  )
}

/** Start, at the desk; a phone's is in its bar. */
function StartButton({ count }: { count: OpenCount }): ReactNode {
  const edits = useWrites()
  const { reason, start } = startOf(count)
  const button = (
    <button
      type="button"
      className="ed-control ed-control--primary count-button count-foot__start"
      aria-disabled={reason ? true : undefined}
      {...edits.press(() => (reason ? sayDimmedReason(reason) : start()))}
    >
      {count.words.start}
    </button>
  )
  return reason ? <Tooltip label={reason}>{button}</Tooltip> : button
}

/**
 * Where a list is pasted. A paste is taken at once and read as plain text; lines typed by hand are
 * taken when the field is left. Some phones' keyboards put a clipboard in as if it were typed, so
 * several lines arriving together are a paste too.
 */
function PasteField({ count: { words }, phone, onBring, onFile }: { count: OpenCount; phone: boolean; onBring: (raw: string) => void; onFile: (file: File | null) => Promise<void> }) {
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
