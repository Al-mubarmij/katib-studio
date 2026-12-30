/**
 * WHAT THE WRITER SAYS OF AN EMAIL OR A PHONE MESSAGE (ADR 0259 point 11), in the Inspector and in a phone's
 * Properties: its day, its hour, who it goes to and who it is from; what stands for each field a mailer
 * fills in; and of a message, how it is charged.
 *
 * Precedent: `reference/patterns/an-email-in-the-inbox.md` (Mailchimp's From name, and the default of a
 * merge tag) and `reference/patterns/a-phone-message-and-its-count.md` (Twilio's count, and its plain
 * letters), in the Inspector's own rows and those of `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { useId } from 'react'
import { isolateAuto, updateSection, type Section, type StudioDocument } from '@katib/core'
import { fieldsIn, fieldWordsOf, senderOf, withFieldWords, withSender, type FieldWords } from '@katib/core/mergeFields'
import { inPlain } from '@katib/core/phoneMessage'
import { dayOf, dayWordsIn, goesToOf, hourOf, setDay, setGoesTo, setHour } from '@katib/core/posts'
import { Bidi, fieldDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ChoiceRow, FactRow, PhoneField } from '@/shared/phone/controls'
import { ListRow } from '@/shared/phone/rows'
import { useProjectWrites, useWrites } from '@/shared/projectLimit'
import { DayField, HourField, PickerRow } from '../calendar/DayField'
import type { TypeRowProps } from '../typeParts'
import { ProjectsOwn, Row } from '../typeViews/facts'
import { charactersOf, messagesOf, readMessage } from './message'
import './sentFacts.css'

/* ---- When, to whom and from whom ----------------------------------------------------------- */

const LABELS = { to: 'Goes to', from: 'From' } as const

/** The open one's own facts, and how each is written. */
function useSent(document: StudioDocument, as: 'email' | 'sms') {
  const { activeProject, projectLanguage, changeDocument, changeProject } = useStudio()
  const change = (edit: (doc: StudioDocument) => StudioDocument, key: string) => void changeDocument(document.id, edit, `sent:${key}`)
  return {
    words: dayWordsIn(projectLanguage.language, activeProject),
    day: { value: dayOf(document), keep: (day: string | null) => change((doc) => setDay(doc, day), 'day') },
    hour: { value: hourOf(document), keep: (hour: string | null) => change((doc) => setHour(doc, hour), 'hour') },
    to: { value: goesToOf(document), keep: (text: string) => change((doc) => setGoesTo(doc, text), 'to') },
    from: { value: senderOf(activeProject, as), keep: (text: string) => changeProject((project) => withSender(project, as, text), `sent:from:${as}`) },
  }
}

function TextPage({ which, as }: { which: keyof typeof LABELS; as: 'email' | 'sms' }) {
  const { activeDocument } = useStudio()
  const field = activeDocument && <TextField document={activeDocument} which={which} as={as} />
  return which === 'from' ? <ProjectsOwn>{field}</ProjectsOwn> : field
}
function TextField({ document, which, as }: { document: StudioDocument; which: keyof typeof LABELS; as: 'email' | 'sms' }) {
  const { value, keep } = useSent(document, as)[which]
  return (
    <div className="phone-properties__form">
      <PhoneField label={LABELS[which]} labelHidden enterKeyHint="done" value={value} onChange={keep} />
    </div>
  )
}

export function SentRows({ document, format, push }: TypeRowProps) {
  const edits = useWrites()
  const ours = useProjectWrites()
  const id = useId()
  const as = format.sentAs!
  const { words, day, hour, ...typed } = useSent(document, as)
  const dayField = <DayField id={`${id}-day`} value={day.value} words={words} onChange={day.keep} />
  const hourField = <HourField id={`${id}-hour`} value={hour.value} words={words} onChange={hour.keep} />
  const texts = ['to', 'from'] as const
  if (push)
    return (
      <>
        <PickerRow label="Day" htmlFor={`${id}-day`}>
          {dayField}
        </PickerRow>
        <PickerRow label="Hour" htmlFor={`${id}-hour`}>
          {hourField}
        </PickerRow>
        {texts.map((which) => (
          <ChoiceRow key={which} label={LABELS[which]} answer={typed[which].value} onPress={() => push({ title: LABELS[which], Page: () => <TextPage which={which} as={as} /> })} />
        ))}
      </>
    )
  return (
    <>
      <Row label="Day" htmlFor={`${id}-day`}>
        {dayField}
      </Row>
      <Row label="Hour" htmlFor={`${id}-hour`}>
        {hourField}
      </Row>
      {texts.map((which) => (
        <Row key={which} label={LABELS[which]} htmlFor={`${id}-${which}`}>
          <input id={`${id}-${which}`} type="text" className="w-value ed-insp-number cal-field" autoComplete="off" {...fieldDir(typed[which].value)} value={typed[which].value} {...(which === 'from' ? ours : edits).type((event) => typed[which].keep(event.target.value))} />
        </Row>
      ))}
    </>
  )
}

/* ---- What stands for a field ---------------------------------------------------------------- */

const STANDS: readonly { key: keyof FieldWords; label: string }[] = [
  { key: 'example', label: 'Example' },
  { key: 'missing', label: 'If missing' },
]

export function FieldsCard({ document, push }: TypeRowProps) {
  const { activeProject, changeProject } = useStudio()
  const edits = useProjectWrites()
  const id = useId()
  const fields = fieldsIn(document.sections.map(({ body }) => body).join('\n'))
  if (fields.length === 0) return null
  const keep = (field: string, key: keyof FieldWords, text: string) => changeProject((project) => withFieldWords(project, field, key, text), `sent:field:${field}:${key}`)
  if (push)
    return <ProjectsOwn>{fields.map((field) => (
      <section key={field} className="phone-group phone-properties__note sent-fields">
        <h2 className="phone-group__heading sent-field">
          <Bidi>{field}</Bidi>
        </h2>
        {STANDS.map(({ key, label }) => (
          <PhoneField key={key} label={label} value={fieldWordsOf(activeProject, field)[key] ?? ''} onChange={(text) => keep(field, key, text)} />
        ))}
      </section>
    ))}</ProjectsOwn>
  return (
    <section className="ed-insp-card" aria-label="Fields">
      <h3 className="w-card-title ed-insp-card-title">Fields</h3>
      {fields.map((field, at) => (
        <div key={field} role="group" aria-labelledby={`${id}-${at}`}>
          <p id={`${id}-${at}`} className="w-value sent-field">
            <Bidi>{field}</Bidi>
          </p>
          {STANDS.map(({ key, label }) => {
            const value = fieldWordsOf(activeProject, field)[key] ?? ''
            return (
              <Row key={key} label={label} htmlFor={`${id}-${at}-${key}`}>
                <input id={`${id}-${at}-${key}`} type="text" className="w-value ed-insp-number cal-field" autoComplete="off" {...fieldDir(value)} value={value} {...edits.type((event) => keep(field, key, event.target.value))} />
              </Row>
            )
          })}
        </div>
      ))}
    </section>
  )
}

/* ---- How a message is charged ---------------------------------------------------------------- */

const SEEN = /[\p{L}\p{N}\p{P}\p{S}]/u

export function ChargedRows({ document, section, push }: TypeRowProps & { section: Section }) {
  const { activeProject, changeDocument } = useStudio()
  const wording = readMessage(document, activeProject).find((one) => one.section.id === section.id)
  if (!wording?.messages) return null
  const { widening } = wording
  const rows = [
    { label: 'Characters', value: charactersOf(wording) },
    { label: 'Sent as', value: messagesOf(wording) },
    // One that cannot be seen, a space that does not break, goes by its name.
    ...(widening ? [{ label: '70 because of', value: widening.signs.map((sign) => (SEEN.test(sign) ? isolateAuto(sign) : 'a hidden space')).join(' ') }] : []),
  ]
  const replace = widening?.plain != null ? () => void changeDocument(document.id, (doc) => updateSection(doc, section.id, { body: inPlain(doc.sections.find(({ id }) => id === section.id)?.body ?? section.body) })) : null
  if (push)
    return (
      <>
        {rows.map((row) => (
          <FactRow key={row.label} {...row} />
        ))}
        {replace ? <ListRow title="Use plain letters" tone="act" onPress={replace} /> : null}
      </>
    )
  return (
    <>
      {rows.map(({ label, value }) => (
        <Row key={label} label={label}>
          <span className="w-value ed-insp-val">{value}</span>
        </Row>
      ))}
      {replace ? <PlainLetters onPress={replace} /> : null}
    </>
  )
}

function PlainLetters({ onPress }: { onPress: () => void }) {
  const edits = useWrites()
  return (
    <button type="button" className="ed-control" {...edits.press(onPress)}>
      Use plain letters
    </button>
  )
}
