/**
 * THE THREE WINDOWS OF THE CHAPTERS (ADR 0238 P-4a): the times read from the editor's markers, one
 * chapter moved with every one after it, and a chapter nobody had written a part for.
 *
 * TIMES FROM THE CUT. A list is pasted, typed or chosen as a file, and each line is shown beside the
 * chapter it fits (`@katib/core/markerList`). A wrong fit is changed in its menu; a chapter given to
 * one line is taken from the other, and a line may be a chapter of its own, by its name. A chapter with no line keeps the time it had. The finished length
 * goes with them, and all of it is one step to undo.
 *
 * Precedent: `reference/patterns/chapters.md` (drawing 03): Buzzsprout's Text Input and file, and
 * Subtitle Edit's "Selected lines and forward". On a phone, `reference/patterns/a-window-on-a-phone.md`.
 */
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { formatTime, readTime } from '@katib/core/chapters'
import { decodeList, isUnnamed, matchMarkers, readMarkers, type Marker } from '@katib/core/markerList'
import { autoDir, Bidi, fieldDir, sideOf } from '@katib/ui'
import { chooseFile } from '@/shared/chooseFile'
import { FactsDot } from '@/shared/FactsDot'
import { FailedLine } from '@/shared/NoticeToast'
import { OptionList, PhoneField } from '@/shared/phone/controls'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { StudioWindow } from '@/shared/StudioWindow'
import { useCompactShell } from '@/shared/useCompactShell'
import { usePushedPage } from '@/shared/windowPages'
import { NONE } from './show'
import { BEFORE_LAST, TYPE_A_TIME, type Chapter, type Chapters } from './useChapters'
import './chapters.css'

const TITLE = 'Times from the cut'
const USE = 'Use these times'
const PASTE = 'Paste a list'
const LENGTH = 'Finished length'
const NOT_USED = 'Not used'
const NEW = 'New chapter'
/** A line that is a chapter of its own; no part has it as an id. */
const OWN = 'new'
const NO_TIMES = 'No times found in this list.'
const FILES = '.txt,.csv,.tsv,text/plain,text/csv,text/tab-separated-values'
/** A day of markers is a few thousand lines; what is longer is no list of them. */
const LONGEST = 1024 * 1024

interface List {
  /** The file's name, or null for one that was pasted. */
  name: string | null
  markers: Marker[]
  /** The chapter of each, `OWN` for one of its own, or null for one not used. */
  fits: (string | null)[]
}

function useList(of: Chapters, onClose: () => void) {
  const [list, setList] = useState<List | null>(null)
  const [text, setText] = useState('')
  const [none, setNone] = useState(false)
  const before = of.typedLength === undefined ? '' : formatTime(of.typedLength, of.hours)
  const [length, setLength] = useState(before)
  const [why, setWhy] = useState<string | null>(null)

  const read = (words: string, name: string | null) => {
    const markers = readMarkers(words)
    setNone(markers.length === 0)
    if (markers.length > 0) setList({ name, markers, fits: matchMarkers(markers, of.ticked.map(({ id, title }) => ({ id, title }))) })
  }
  const times = new Map(list?.fits.flatMap((id, at) => (id === null || id === OWN ? [] : [[id, list.markers[at]!.time] as const])))
  const made = list?.markers.flatMap(({ name: title, time }, at) => (list.fits[at] === OWN ? [{ id: crypto.randomUUID(), title, time }] : [])) ?? []
  return {
    list,
    text,
    length,
    why,
    none,
    hours: of.hours || (list?.markers.some(({ time }) => time >= 3600) ?? false),
    type: (words: string, pasted: boolean) => {
      setText(words)
      setNone(false)
      if (pasted) read(words, null)
    },
    pick: async () => {
      const file = await chooseFile(FILES)
      if (!file) return
      read(file.size > LONGEST ? '' : decodeList(new Uint8Array(await file.arrayBuffer().catch(() => new ArrayBuffer(0)))), file.name)
    },
    paste: () => {
      setList(null)
      setText('')
      setNone(false)
    },
    /** A line's chapter; the line that had it has none. */
    fit: (at: number, id: string | null) => setList((was) => was && { ...was, fits: was.fits.map((had, each) => (each === at ? id : had === id && id !== OWN ? null : had)) }),
    typeLength: (words: string) => {
      setLength(words)
      setWhy(null)
    },
    canUse: list ? times.size + made.length > 0 || length.trim() !== before : text.trim() !== '',
    /** What was typed is read first, and used once each line is beside its chapter. */
    use: () => {
      if (!list) return read(text, null)
      const seconds = length.trim() === before ? (of.typedLength ?? null) : length.trim() === '' ? null : readTime(length)
      const last = Math.max(0, ...made.map(({ time }) => time), ...of.ticked.map(({ id, known, time }) => times.get(id) ?? (known ? time! : 0)))
      if (seconds === null && length.trim() !== '') return setWhy(TYPE_A_TIME)
      if (seconds !== null && seconds < last) return setWhy(BEFORE_LAST)
      of.setAll(times, made, seconds)
      onClose()
    },
  }
}
type ListWork = ReturnType<typeof useList>

export function TimesFromTheCut({ of, onClose }: { of: Chapters; onClose: () => void }) {
  const work = useList(of, onClose)
  const phone = useCompactShell()
  const { page, push, pop } = usePushedPage<string>()
  const { list } = work
  const marker = page === null ? undefined : list?.markers[Number(page)]
  const counted = useRef<HTMLParagraphElement>(null)
  // The list is where its field was, and the keyboard goes on to it.
  useEffect(() => {
    if (list?.markers) counted.current?.focus()
  }, [list?.markers])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (work.canUse) work.use()
  }
  return (
    <StudioWindow
      open
      title={TITLE}
      onClose={onClose}
      variant="times-from-the-cut"
      headerEnd={null}
      phone={
        marker
          ? { title: marker.name || formatTime(marker.time, work.hours), close: null, back: { accessibleName: backTo(TITLE), onBack: pop } }
          : { cancel: onClose, act: { label: USE, onAct: work.use, disabled: !work.canUse }, close: null, holdOnSwipe: work.text !== '' || list !== null, focusOnOpen: false }
      }
    >
      {marker ? (
        <OptionList
          legend="Chapter"
          options={[{ id: '', label: NOT_USED }, ...(isUnnamed(marker.name) ? [] : [{ id: OWN, label: NEW }]), ...of.ticked.map(({ id, title }) => ({ id, label: title }))]}
          value={list!.fits[Number(page)] ?? ''}
          onChoose={(id, how) => {
            work.fit(Number(page), id || null)
            if (how === 'tap') pop()
          }}
        />
      ) : (
        <form className={phone ? 'phone-window__form ch-window' : 'acct-form ch-window'} onSubmit={submit}>
          {list ? (
            <div className="ch-window__list">
              <p ref={counted} className="w-meta" tabIndex={-1}>
                {list.name === null ? null : (
                  <>
                    <Bidi>{list.name}</Bidi>
                    <FactsDot />
                  </>
                )}
                {list.markers.length} {list.markers.length === 1 ? 'marker' : 'markers'}
              </p>
              <button type="button" className="ed-control" onClick={() => void work.pick()}>
                Choose another file…
              </button>
              <button type="button" className="ed-control" onClick={work.paste}>
                {PASTE}
              </button>
            </div>
          ) : (
            <Paste work={work} phone={phone} />
          )}
          <FailedLine why={work.none && NO_TIMES} className={phone ? 'phone-failed' : 'is-error'} />
          {list ? phone ? <PhoneMarkers of={of} work={work} list={list} push={push} /> : <Markers of={of} work={work} list={list} /> : null}
          {list ? <LengthTyped work={work} phone={phone} /> : null}
          <div className="sw-acts">
            <button type="button" className="ed-control sw-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ed-control ed-control--primary sw-confirm" aria-disabled={!work.canUse || undefined}>
              {USE}
            </button>
          </div>
        </form>
      )}
    </StudioWindow>
  )
}

/** The field a list is pasted or typed in, and the file in its place. */
function Paste({ work, phone }: { work: ListWork; phone: boolean }) {
  const pasted = useRef(false)
  const type = (words: string) => {
    work.type(words, pasted.current)
    pasted.current = false
  }
  return (
    <div className="ch-window__paste" onPaste={() => (pasted.current = true)}>
      {phone ? (
        <PhoneField label={PASTE} value={work.text} onChange={type} multiline />
      ) : (
        <label className="acct-group">
          <span className="w-label">{PASTE}</span>
          <textarea className="ed-control acct-field" rows={8} value={work.text} {...fieldDir(work.text)} onChange={(event) => type(event.target.value)} />
        </label>
      )}
      <button type="button" className="ed-control" onClick={() => void work.pick()}>
        Choose a file…
      </button>
    </div>
  )
}

function Markers({ of, work, list }: { of: Chapters; work: ListWork; list: List }) {
  const side = sideOf(list.markers.map(({ name }) => name))
  return (
    <div className="ch-markers">
      <table className="ep-table">
        <colgroup>
          <col className="ch-col--time" />
          <col className="ch-col--named" />
          <col />
        </colgroup>
        <thead>
          <tr>
            {['Time', 'In the list', 'Chapter'].map((label, at) => (
              <th key={label} scope="col" dir={at === 1 ? side : undefined} className="w-label ep-colhead ch-colhead">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.markers.map(({ time, name }, at) => {
            const id = list.fits[at] ?? ''
            const chapter = of.ticked.find((each) => each.id === id)
            const shown = formatTime(time, work.hours)
            const own = id === OWN
            return (
              <tr key={at}>
                <td className="w-value ep-cell ch-cell--time">{shown}</td>
                <th scope="row" className="w-meta ep-cell ch-cell--named" dir={side}>
                  <Bidi>{name || NONE}</Bidi>
                </th>
                <td className="ep-cell ch-cell--pick">
                  <select
                    className={chapter || own ? 'w-value ed-insp-select' : 'w-meta ed-insp-select'}
                    aria-label={`Chapter at ${shown}`}
                    value={chapter || own ? id : ''}
                    {...(chapter ? autoDir(chapter.title) : {})}
                    onChange={(event) => work.fit(at, event.target.value || null)}
                  >
                    <option value="">{NOT_USED}</option>
                    {isUnnamed(name) ? null : <option value={OWN}>{NEW}</option>}
                    {of.ticked.map((each) => (
                      <option key={each.id} value={each.id}>
                        {each.title}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function PhoneMarkers({ of, work, list, push }: { of: Chapters; work: ListWork; list: List; push: (page: string, from?: HTMLElement | null) => void }) {
  return (
    <ListGroup>
      {list.markers.map(({ time, name }, at) => (
        <ListRow
          key={at}
          title={name || NONE}
          detail={list.fits[at] === OWN ? NEW : (of.ticked.find(({ id }) => id === list.fits[at])?.title ?? NOT_USED)}
          value={formatTime(time, work.hours)}
          chevron
          onPress={() => push(String(at), document.activeElement as HTMLElement | null)}
        />
      ))}
    </ListGroup>
  )
}

function LengthTyped({ work, phone }: { work: ListWork; phone: boolean }) {
  const id = useId()
  const why = <FailedLine id={`${id}-why`} why={work.why} className={phone ? 'phone-failed' : 'is-error'} />
  if (phone)
    return (
      <div className="ch-window__length">
        <PhoneField label={LENGTH} value={work.length} onChange={work.typeLength} enterKeyHint="done" dir="ltr" autoComplete="off" countId={work.why ? `${id}-why` : undefined} />
        {why}
      </div>
    )
  return (
    <div className="ch-window__length">
      <label className="w-label" htmlFor={id}>
        {LENGTH}
      </label>
      <input
        id={id}
        type="text"
        className="ed-control ch-window__time"
        dir="ltr"
        autoComplete="off"
        value={work.length}
        aria-invalid={work.why !== null || undefined}
        aria-describedby={work.why ? `${id}-why` : undefined}
        onChange={(event) => work.typeLength(event.target.value)}
      />
      {why}
    </div>
  )
}

const SHIFT = 'Shift this and later'
const BY = 'Shift by'

/** One chapter and every one after it, earlier or later by a time; the finished length with them. */
export function ShiftWindow({ of, chapter, onClose }: { of: Chapters; chapter: Chapter; onClose: () => void }) {
  const phone = useCompactShell()
  const id = useId()
  const [by, setBy] = useState('')
  const [why, setWhy] = useState<string | null>(null)
  const type = (words: string) => {
    setBy(words)
    setWhy(null)
  }
  const move = (way: 1 | -1) => {
    const seconds = readTime(by)
    const refused = seconds === null ? TYPE_A_TIME : of.shift(chapter.id, way * seconds)
    if (refused === null) onClose()
    else setWhy(refused)
  }
  return (
    <StudioWindow open title={SHIFT} onClose={onClose} variant="shift-chapters" headerEnd={null} phone={{ cancel: onClose, close: null, holdOnSwipe: by !== '' }}>
      <form
        className={phone ? 'phone-window__form ch-window' : 'acct-form ch-window'}
        onSubmit={(event) => {
          event.preventDefault()
          move(1)
        }}
      >
        {phone ? (
          <PhoneField label={BY} value={by} onChange={type} dir="ltr" autoComplete="off" countId={why ? `${id}-why` : undefined} />
        ) : (
          <div className="ch-window__length">
            <label className="w-label" htmlFor={id}>
              {BY}
            </label>
            <input
              id={id}
              type="text"
              className="ed-control ch-window__time"
              dir="ltr"
              autoComplete="off"
              value={by}
              aria-invalid={why !== null || undefined}
              aria-describedby={why ? `${id}-why` : undefined}
              onChange={(event) => type(event.target.value)}
            />
          </div>
        )}
        <FailedLine id={`${id}-why`} why={why} className={phone ? 'phone-failed' : 'is-error'} />
        <div className={phone ? 'ch-window__ways' : 'sw-acts'}>
          {phone ? null : (
            <button type="button" className="ed-control sw-cancel" onClick={onClose}>
              Cancel
            </button>
          )}
          <button type="button" className="ed-control" onClick={() => move(-1)}>
            Earlier
          </button>
          <button type="submit" className="ed-control">
            Later
          </button>
        </div>
      </form>
    </StudioWindow>
  )
}

/** A chapter with its title and its time: a part of its own, where that time falls. */
export function NewChapter({ of, onClose }: { of: Chapters; onClose: () => void }) {
  const phone = useCompactShell()
  const id = useId()
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [why, setWhy] = useState<string | null>(null)
  const ready = title.trim() !== '' && time.trim() !== ''
  const type = (words: string) => {
    setTime(words)
    setWhy(null)
  }
  const add = () => {
    if (!ready) return
    const seconds = readTime(time)
    if (seconds === null) return setWhy(TYPE_A_TIME)
    of.add(title, seconds)
    onClose()
  }
  const described = why ? `${id}-why` : undefined
  return (
    <StudioWindow
      open
      title={NEW}
      onClose={onClose}
      variant="new-chapter"
      headerEnd={null}
      phone={{ cancel: onClose, act: { label: 'Add', onAct: add, disabled: !ready }, close: null, holdOnSwipe: title !== '' || time !== '' }}
    >
      <form
        className={phone ? 'phone-window__form ch-window' : 'acct-form ch-window'}
        onSubmit={(event) => {
          event.preventDefault()
          add()
        }}
      >
        {phone ? (
          <>
            <PhoneField label="Title" value={title} onChange={setTitle} autoComplete="off" />
            <PhoneField label="Time" value={time} onChange={type} enterKeyHint="done" dir="ltr" autoComplete="off" countId={described} />
          </>
        ) : (
          <>
            <label className="acct-group">
              <span className="w-label">Title</span>
              <input type="text" className="ed-control acct-field" autoComplete="off" value={title} {...fieldDir(title)} onChange={(event) => setTitle(event.target.value)} />
            </label>
            <div className="ch-window__length">
              <label className="w-label" htmlFor={id}>
                Time
              </label>
              <input id={id} type="text" className="ed-control ch-window__time" dir="ltr" autoComplete="off" value={time} aria-invalid={why !== null || undefined} aria-describedby={described} onChange={(event) => type(event.target.value)} />
            </div>
          </>
        )}
        <FailedLine id={`${id}-why`} why={why} className={phone ? 'phone-failed' : 'is-error'} />
        <div className="sw-acts">
          <button type="button" className="ed-control sw-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="ed-control ed-control--primary sw-confirm" aria-disabled={!ready || undefined}>
            Add
          </button>
        </div>
      </form>
    </StudioWindow>
  )
}
