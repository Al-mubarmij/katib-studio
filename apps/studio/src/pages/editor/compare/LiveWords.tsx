/**
 * WHAT IS LIVE, SET AGAINST WHAT WAS APPROVED (ADR 0259 point 3): a source's pasted words, in its own page and in
 * the pane beside the writing, with those marked that the open page has otherwise, and under each what was
 * approved, by whom and when. A press puts the live words in the page, as the writer's own change; what is left
 * alone stays as it was. Nothing is fetched and nothing is counted.
 *
 * Precedent: `reference/patterns/two-versions-beside-each-other.md`, what is live (Word's Compare: the original,
 * the revised, and each difference accepted or not), with the marks of `an-approval.md`.
 */
import { useEffect, useMemo, useRef } from 'react'
import { partTitle, type MaterialItem } from '@katib/core'
import type { Standing, Stretch } from '@katib/core/answers'
import { liveAgainstApproved, takingLive, type TakeLive } from '@katib/core/liveWords'
import { autoDir, Bidi, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { useWrites } from '@/shared/projectLimit'
import { answeredWhen } from '../answers/answering'
import { useType } from '../typeParts'
import '../answers/answers.css'

const MISSING = 'Missing here'

function Line({ words, was = false }: { words: readonly Stretch[]; was?: boolean }) {
  const text = words.map((one) => one.text).join('')
  const Mark = was ? 'del' : 'mark'
  return (
    <p className={was ? 'lw-line lw-line--was' : 'lw-line'} {...autoDir(text)}>
      {words.map(({ text, changed }, at) => (changed ? <Mark key={at} className={was ? 'an-was' : 'an-now'}>{text}</Mark> : text))}
    </p>
  )
}

/** Whose words they are: the ones a yes was given for, or the page's own. */
function Whose({ by, missing = false }: { by: Standing | null; missing?: boolean }) {
  return (
    <p className="w-meta lw-whose">
      {missing ? <strong>{MISSING}</strong> : null}
      <span>
        {by ? (
          <>
            Approved, <Bidi>{by.comment.author?.name ?? ''}</Bidi>, {answeredWhen(by.comment)}
          </>
        ) : (
          'On the page'
        )}
      </span>
    </p>
  )
}

export default function LiveWords({ material, idPrefix }: { material: MaterialItem; idPrefix: string }) {
  const { activeDocument: page, activeFormat: format, changeDocument } = useStudio()
  const acts = useType()?.acts
  const edits = useWrites()
  const box = useRef<HTMLDivElement>(null)
  /** Where the keyboard goes once the button pressed is gone: the one that stands in its place. */
  const after = useRef<number | null>(null)
  const rows = useMemo(() => (page ? liveAgainstApproved(page, material.body, format ?? undefined) : []), [page, material.body, format])
  useEffect(() => {
    if (after.current === null) return
    const left = [...(box.current?.querySelectorAll<HTMLElement>('.lw-act') ?? [])]
    ;(left[Math.min(after.current, left.length - 1)] ?? box.current)?.focus({ preventScroll: true })
    after.current = null
  }, [rows])
  if (!page) return null
  const act = (take: TakeLive | null, label: string, words: string) =>
    take ? (
      <button
        type="button"
        className="ed-control lw-act"
        aria-label={`${label}: ${words}`}
        {...edits.press((event) => {
          after.current = [...(box.current?.querySelectorAll('.lw-act') ?? [])].indexOf(event.currentTarget)
          void changeDocument(page.id, (now) => takingLive(now, take))
        })}
      >
        {label}
      </button>
    ) : null
  const absent = rows.flatMap((row) => (row.is === 'absent' ? (page.sections.find(({ id }) => id === row.sectionId) ?? []) : []))
  return (
    <div ref={box} id={`${idPrefix}-body`} className="w-prose mr-page lw-page" tabIndex={-1}>
      {rows.every(({ is }) => is === 'same') ? <p className="w-empty lw-line">No differences</p> : null}
      {rows.map((row, at) => {
        switch (row.is) {
          case 'same':
            return <Line key={at} words={[{ text: row.words, changed: false }]} />
          case 'changed':
            return (
              <div key={at} className="lw-row">
                <Line words={row.live} />
                <div className="lw-row lw-was">
                  <Whose by={row.by} />
                  <Line words={row.approved} was />
                  {act(row.take, 'Put in the page', row.live.map(({ text }) => text).join(''))}
                </div>
              </div>
            )
          case 'added':
            return (
              <div key={at} className="lw-row">
                <Line words={[{ text: row.words, changed: true }]} />
                {act(row.take, 'Put in the page', row.words)}
              </div>
            )
          case 'gone':
            return (
              <div key={at} className="lw-row lw-was">
                <Whose by={row.by} missing />
                <Line words={[{ text: row.words, changed: true }]} was />
                {act(row.take, 'Take out of the page', row.words)}
              </div>
            )
          default:
            return null
        }
      })}
      {absent.length > 0 ? (
        <section className="lw-absent" aria-label={MISSING}>
          <p className="w-meta lw-whose">
            <strong>{MISSING}</strong>
          </p>
          {absent.map((section) => (
            <button key={section.id} type="button" className="ed-control lw-act" onClick={() => acts?.goToSection(page.id, section.id)}>
              <Words>{partTitle(section, page.sections, format)}</Words>
            </button>
          ))}
        </section>
      ) : null}
    </div>
  )
}
