/**
 * WHOM THE FOLDER IS FOR, AND WHAT CHANGED SINCE THEY LAST HAD ONE (ADR 0259 point 9), for the desk's Hand off and
 * the phone's. The names are those something was handed to before and, in a shared project, its members; any
 * other is typed.
 *
 * Precedent: Figma's Compare changes, `reference/patterns/what-changed-since.md`.
 */
import { useId, useState, type ReactNode } from 'react'
import { chromeCount, DEFAULT_PUBLISH_CHROME, formatChromeTemplate, isolateAuto } from '@katib/core'
import { bothReadings } from '@katib/core/answers'
import { countOf, type PageChange, type PartChange } from '@katib/core/outChanges'
import { dayIn, goneOutWords, languageNameIn, momentIn, OUT_WORDS } from '@katib/core/folderWords'
import type { OutUntil } from '@katib/core/handOver'
import { dayOfEnds, hourOfEnds } from '@katib/core/lastDay'
import { autoDir, Bidi, fieldDir, sideOf } from '@katib/ui'
import { FactsDot } from '@/shared/FactsDot'
import { useMembers } from '../catchUp/useMembers'
import type { Folder } from './useFolder'

const EN = { code: 'en', dir: 'ltr' as const }
const SAY = OUT_WORDS.en
/** "Until Sunday 21 March, 12:00: “this week”. After: “next week”." */
const saidUntil = (of: readonly OutUntil[] | undefined) => {
  const { until: say } = DEFAULT_PUBLISH_CHROME
  return of?.map(({ ends, now, words }) => formatChromeTemplate(now.trim() ? say.template : say.afterTemplate, { day: [dayOfOne(dayOfEnds(ends)), hourOfEnds(ends)].filter(Boolean).join(', '), now: isolateAuto(now), words: isolateAuto(words) })).join('\n')
}

export const dayOfOne = (at: string) => dayIn(at, EN)
export const momentOfOne = (at: string) => momentIn(at, EN)

/** The members of a shared project, by name, after those already named. */
function Members({ but, draw }: { but: readonly string[]; draw: (name: string) => ReactNode }) {
  const members = useMembers()
  return <>{[...new Set(members.map(({ person }) => person.name))].filter((name) => !but.includes(name)).map(draw)}</>
}
export const Names = ({ names, shared, draw }: { names: readonly string[]; shared: boolean; draw: (name: string) => ReactNode }) => (
  <>
    {names.map(draw)}
    {shared ? <Members but={names} draw={draw} /> : null}
  </>
)

/** The name, taken as it is chosen, or when the field is left. */
export function ForWhom({ folder: { who, setWho, names }, shared }: { folder: Folder; shared: boolean }) {
  const [typed, setTyped] = useState<string | null>(null)
  const id = useId()
  return (
    <label className="pb-head__lang">
      <span className="w-label">For</span>
      <input
        className="ed-input pb-head__lang-select"
        type="text"
        autoComplete="off"
        list={id}
        {...fieldDir(typed ?? who)}
        value={typed ?? who}
        onChange={(event) => {
          setTyped(event.target.value)
          // Picked from the list, and not a letter typed.
          if (!(event.nativeEvent as InputEvent).inputType || (event.nativeEvent as InputEvent).inputType === 'insertReplacementText') setWho(event.target.value)
        }}
        onBlur={() => {
          if (typed !== null) setWho(typed)
          setTyped(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.currentTarget.blur()
        }}
      />
      <datalist id={id}>
        <Names names={names} shared={shared} draw={(name) => <option key={name} value={name} />} />
      </datalist>
    </label>
  )
}

const KINDS = ['changed', 'new', 'gone', 'moved'] as const
export const countsOf = (changes: readonly PageChange[]): string =>
  KINDS.flatMap((kind) => {
    const count = countOf(changes, kind)
    return count > 0 ? [`${chromeCount(count)} ${kind}`] : []
  }).join(', ')

/** The same of whole pages, where no part of one is another. */
export function changedPages(changes: readonly PageChange[]): string {
  const said = changes.filter(({ kind }) => kind !== 'same' && kind !== 'left').length
  return said === 0 ? SAY.nothing.replace('.', '') : `${chromeCount(said)} ${said === 1 ? 'page' : 'pages'}`
}

function Words({ was, now }: { was?: string; now?: string }) {
  const { before, after } = was !== undefined && now !== undefined ? bothReadings(was, now) : { before: [{ text: was ?? '', changed: true }], after: [{ text: now ?? '', changed: true }] }
  return (
    <>
      {was === undefined ? null : (
        <span className="w-note pb-finding__text" {...autoDir(was)}>
          {before.map(({ text, changed }, at) => (changed ? <del key={at}>{text}</del> : text))}
        </span>
      )}
      {now === undefined ? null : (
        <span className="w-value pb-finding__text" {...autoDir(now)}>
          {after.map(({ text, changed }, at) => (changed ? <ins key={at}>{text}</ins> : text))}
        </span>
      )}
    </>
  )
}

function Part({ part }: { part: PartChange }) {
  const fact = SAY.facts[part.id as keyof typeof SAY.facts]
  const facts = [part.kind === 'changed' ? '' : SAY[part.kind], part.picture && part.kind === 'changed' && !fact ? SAY.picture : '', part.letGo ? SAY.letGo : '', part.keyWas === undefined ? '' : `${part.key} ${SAY.was(part.keyWas)}`].filter(Boolean)
  const several = part.words.length > 1
  const says = part.words.map(({ was, now }) => now ?? was ?? '')
  return (
    <li className="pb-finding" dir={sideOf(says)}>
      <span className="w-label pb-finding__text">
        <Bidi>{fact ?? (part.label || part.key || '')}</Bidi>
        {facts.map((one) => (
          <span key={one}>
            <FactsDot />
            {one}
          </span>
        ))}
      </span>
      {part.words.map(({ language, was, now }, at) => (
        <span key={language} className="pb-finding__text" dir={sideOf([says[at]!])}>
          {several ? <span className="w-meta pb-finding__text">{languageNameIn(language, 'en')}</span> : null}
          {part.kind === 'moved' ? null : part.id === '@day' ? <Words was={was && dayOfOne(was)} now={now && dayOfOne(now)} /> : part.id === '@out' ? <Words was={was && goneOutWords(was, SAY).word} now={now && goneOutWords(now, SAY).word} /> : <Words was={was} now={now} />}
        </span>
      ))}
      {part.note ? (
        <>
          <span className="w-meta pb-finding__text">{SAY.notes}</span>
          <Words {...part.note} />
        </>
      ) : null}
      {part.until ? <Words was={saidUntil(part.until.was)} now={saidUntil(part.until.now)} /> : null}
    </li>
  )
}

/** Each page that changed, part by part, and then the others by name. */
export function ChangesList({ changes }: { changes: readonly PageChange[] }) {
  const changed = changes.filter(({ kind }) => kind === 'changed')
  const rest = (['new', 'gone', 'unkept', 'left', 'same'] as const).flatMap((kind) => {
    const pages = changes.filter((change) => change.kind === kind)
    return pages.length > 0 ? [{ kind, pages }] : []
  })
  return (
    <>
      {changes.every(({ kind }) => kind === 'same' || kind === 'left') ? <p className="w-value">{SAY.nothing}</p> : null}
      {changed.map((change) => (
        <section key={change.page} className="pb-preflight">
          <h3 className="w-row-title pb-folder__name">
            <Bidi>{change.title || 'Untitled'}</Bidi>
            {change.parts.length > 0 ? (
              <span className="w-meta pb-item__tag">{countsOf([change])}</span>
            ) : null}
          </h3>
          <ul className="pb-findings">
            {change.titleWas === undefined ? null : (
              <li className="pb-finding">
                <span className="w-label pb-finding__text">Title</span>
                <Words was={change.titleWas} now={change.title} />
              </li>
            )}
            {change.parts.map((part) => (
              <Part key={part.id} part={part} />
            ))}
          </ul>
        </section>
      ))}
      {rest.map(({ kind, pages }) => (
        <p key={kind} className="w-note pb-preflight__lead">
          {SAY[kind]}: {pages.map(({ page, title }, at) => (
            <span key={page}>
              {at > 0 ? ', ' : null}
              <Bidi>{title || 'Untitled'}</Bidi>
            </span>
          ))}
        </p>
      ))}
    </>
  )
}

/** On the desk, over what goes in. */
export function WhatChanged({ folder: { changes, earlier, since, setSince } }: { folder: Folder }) {
  const id = useId()
  if (!changes) return null
  return (
    <section className="pb-preflight" aria-labelledby={id}>
      <h2 className="w-view-title pb-preflight__title" id={id}>
        What changed
      </h2>
      <div className="pb-preflight__title">
        <label className="pb-head__lang">
          <span className="w-label">Since</span>
          <select className="ed-input pb-head__lang-select" value={since} onChange={(event) => setSince(event.target.value)}>
            {earlier.map((one) => (
              <option key={one.id} value={one.id}>
                {momentOfOne(one.at)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ChangesList changes={changes.pages} />
    </section>
  )
}

/** What the project keeps of the folder just made. */
export const keptAs = (who: string) => (who ? `Kept as given to ${who}` : 'Kept as given today')

/** The same on the desk, and the way to say that it never went. */
export function Kept({ folder: { outcome, undo } }: { folder: Folder }) {
  if (outcome.kind !== 'done' || !outcome.kept) return null
  return (
    <p className="w-value pb-outcome__line">
      <Bidi>{keptAs(outcome.kept.who)}</Bidi>{' '}
      <button type="button" className="ed-control" onClick={undo}>
        Undo
      </button>
    </p>
  )
}
