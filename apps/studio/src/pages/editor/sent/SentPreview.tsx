/**
 * WHAT IS SENT, AS ITS READER FIRST MEETS IT (ADR 0259 point 11): an email's row in an inbox, on a phone
 * and on a computer, for a reader whose name is known and for one whose is not; a message on a phone, each
 * wording in a bubble of its own under who it is from. The words are cut where the browser cuts them, at the
 * width each is drawn at, and what the studio does not hold is a grey bar, as on the ad cards (ADR 0233).
 *
 * Which parts an inbox shows is the frame's record (`packs/src/previewFrames.ts`), so no Format is named.
 *
 * Precedent: `reference/patterns/an-email-in-the-inbox.md`,
 * `reference/patterns/a-phone-message-and-its-count.md`.
 */
import type { Project, Section, StudioDocument } from '@katib/core'
import { fieldsIn, fieldWordsOf, filledIn, senderOf } from '@katib/core/mergeFields'
import { dayWordsIn, hourOf } from '@katib/core/posts'
import { firstStrongDirection } from '@katib/core'
import type { PreviewFrame } from '@katib/packs'
import { autoDir } from '@katib/ui'
import { asItGoesOut } from '../calendar/asPasted'
import { fitted } from './fitted'
import { readMessage, type Wording } from './message'
import './sent.css'

interface SentProps {
  document: StudioDocument
  project?: Pick<Project, 'metadata'> | null
  frame: PreviewFrame
  /** To the part these words are. */
  onPick: (sectionId: string) => void
}

const wayOf = (...said: string[]) => firstStrongDirection(said.join(' ')) ?? undefined
const From = ({ name }: { name: string }) => (name ? <bdi className="sent-from">{name}</bdi> : <span className="sent-bar" aria-hidden="true" />)

export function SentPreview(props: SentProps) {
  return props.frame.inbox ? <Inbox {...props} inbox={props.frame.inbox} /> : <Phone {...props} />
}

/* ---- An email ---------------------------------------------------------------------------- */

/** Gmail's list on a computer: the subject and what comes after it on one line, in letters of 14 px, and
 *  its width in a window 1,366 px wide. Gmail publishes neither; both are the studio's own numbers. */
const COMPUTER = { width: 720, letters: '14px' }

function Inbox({ document, project, inbox, onPick }: SentProps & { inbox: NonNullable<PreviewFrame['inbox']> }) {
  const out = asItGoesOut(document, project)
  const line = (section: Section | undefined) => section?.body.replace(/\s+/g, ' ').trim() ?? ''
  const subject = out.sections.find(({ role, body }) => role === inbox.subject && body.trim())
  const next = out.sections.find(({ role, body }) => role === inbox.after && body.trim())
  // After the words written for the inbox comes the email itself, as every inbox does it.
  const rest = out.sections.filter(({ role }) => role !== inbox.subject && role !== inbox.after)
  const typed = { subject: line(subject), after: [next, ...rest].map(line).filter(Boolean).join(' ').slice(0, 400) }
  if (!typed.subject && !typed.after) return <p className="w-empty sent-none">Nothing written yet</p>
  const hour = hourOf(document)
  const time = hour && dayWordsIn(null, project).hour(hour)
  const from = senderOf(project, 'email')
  // Only a field that can be seen here makes a second reader: the first few words are all an inbox shows.
  const fields = fieldsIn(`${typed.subject} ${typed.after.slice(0, 200)}`)
  const readers = [
    { key: 'example', name: fields.length > 0 ? `With ${fields.join(', ')}` : undefined, words: (field: string) => fieldWordsOf(project, field).example ?? field },
    ...(fields.length > 0 ? [{ key: 'missing', name: `Without ${fields.join(', ')}`, words: (field: string) => fieldWordsOf(project, field).missing ?? '' }] : []),
  ].map(({ key, name, words }) => ({ key, name, subject: filledIn(typed.subject, words).text, after: filledIn(typed.after, words).text }))
  const open = () => onPick((subject ?? next ?? rest[0] ?? document.sections[0]!).id)

  const list = (label: string, row: (reader: (typeof readers)[number]) => React.ReactNode) => (
    <section aria-label={label}>
      <h3 className="w-label sent-where">{label}</h3>
      <ul className="sent-list">
        {readers.map((reader) => (
          <li key={reader.key} aria-label={reader.name}>
            <button type="button" className="sent-row" dir={wayOf(reader.subject, reader.after)} onClick={open}>
              {row(reader)}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
  return (
    <div className="sent">
      {list('Phone', (reader) => (
        <>
          <span className="sent-top">
            <From name={from} />
            {time ? <span className="sent-time">{time}</span> : null}
          </span>
          <span className="sent-subject" {...autoDir(reader.subject)}>
            {reader.subject}
          </span>
          <span className="sent-after" {...autoDir(reader.after)}>
            {reader.after}
          </span>
        </>
      ))}
      {list('Computer', (reader) => {
        const said = [reader.subject, reader.after].filter(Boolean).join(' - ')
        const shown = fitted(said, reader.subject.length, COMPUTER)
        return (
          <>
            <span className="sent-top">
              <From name={from} />
              {time ? <span className="sent-time">{time}</span> : null}
            </span>
            <span className="sent-line" {...autoDir(said)}>
              <b>{shown.slice(0, reader.subject.length)}</b>
              {shown.slice(reader.subject.length)}
              {shown.length < said.length ? '…' : ''}
            </span>
          </>
        )
      })}
    </div>
  )
}

/* ---- A phone message ---------------------------------------------------------------------- */

/** The words as they are on the phone, with those of a second message marked. */
function Bubble({ words, after }: Wording) {
  const lines = (words + after).split('\n')
  let at = 0
  return (
    <span className="sent-bubble">
      {lines.map((line, index) => {
        const cut = Math.min(line.length, Math.max(0, words.length - at))
        at += line.length + 1
        return (
          <span key={index} className="sent-bubble__line" {...autoDir(line)}>
            {line.slice(0, cut)}
            {cut < line.length ? <mark className="sent-second">{line.slice(cut)}</mark> : null}
            {line ? null : <br />}
          </span>
        )
      })}
    </span>
  )
}

function Phone({ document, project, onPick }: SentProps) {
  const from = senderOf(project, 'sms')
  const wordings = readMessage(document, project).filter(({ words }) => words)
  if (wordings.length === 0) return <p className="w-empty sent-none">Nothing written yet</p>
  return (
    <ul className="sent sent-list--apart">
      {wordings.map((wording) => (
        <li key={wording.section.id}>
          {wording.section.title.trim() && wordings.length > 1 ? (
            <p className="w-label sent-where" {...autoDir(wording.section.title)}>
              {wording.section.title}
            </p>
          ) : null}
          <button type="button" className="sent-phone" dir={wayOf(wording.words)} onClick={() => onPick(wording.section.id)}>
            <span className="sent-phone__from">
              <From name={from} />
            </span>
            <Bubble {...wording} />
          </button>
        </li>
      ))}
    </ul>
  )
}
