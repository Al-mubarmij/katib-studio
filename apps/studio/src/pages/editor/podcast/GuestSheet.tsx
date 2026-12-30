/**
 * THE GUEST'S SHEET (ADR 0238 P-2b): what the guest is sent before the recording, as it will look,
 * and a tick for each topic. It is made from the episode each time, and only the ticks are kept.
 *
 * Precedent: `reference/patterns/a-guests-sheet.md` (drawing 10); on a phone
 * `reference/patterns/the-instruments-on-a-phone.md`. Print, Download Word and Send a page… are the
 * prep sheet's and Hand off's own.
 */
import { Suspense, lazy, useId } from 'react'
import { toldBlocks, type GuestSheet as Sheet } from '@katib/core/guestSheet'
import { Bidi, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { MarkedRuns } from '@/shared/MarkedText'
import { FailedLine } from '@/shared/NoticeToast'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { useCompactShell } from '@/shared/useCompactShell'
import { InstrumentScreen } from '../deliverables/phoneInstrument'
import type { MenuBarItem } from '../MenuBar'
import { useGuestSheet, type GuestSheetWork } from './useGuestSheet'
import './guestSheet.css'

const SendPageWindow = lazy(() => import('../publish/SendPageWindow').then((m) => ({ default: m.SendPageWindow })))
const NOTHING = 'Nothing written yet'
const TICKS = 'On the sheet'
const UNTITLED = 'Untitled topic'
const UNTITLED_WHY = 'It goes on the sheet once it has a title.'
const FAILED = 'Sorry, the episode template could not be read. What every guest is told is not on this sheet.'

export function GuestSheet({ title, phone }: { title: string; phone: { back: TopBarBack } }) {
  const { activeDocument } = useStudio()
  const compact = useCompactShell()
  if (!activeDocument) return null
  return compact ? <PhoneSheet key={activeDocument.id} title={title} back={phone.back} /> : <DeskSheet key={activeDocument.id} title={title} />
}

/** The sheet itself, on white paper: the page that is printed and sent. */
function Paper({ sheet }: { sheet: Sheet }) {
  const { language } = sheet
  return (
    <article className="gs-paper" dir={language.dir} lang={language.code}>
      <p className="gs-show">
        <Bidi>{sheet.show}</Bidi>
      </p>
      <h2 className="gs-episode">
        <Bidi>{sheet.episode}</Bidi>
      </h2>
      {sheet.topics.length > 0 ? (
        <ul className="gs-topics">
          {sheet.topics.map(({ id, title }) => (
            // The sheet's side, whichever language a topic is in.
            <li key={id} dir={language.dir}>
              <Bidi>{title}</Bidi>
            </li>
          ))}
        </ul>
      ) : null}
      {toldBlocks(sheet).map(({ runs, rtl, lang }, at) => (
        <p key={at} className="gs-told" dir={rtl ? 'rtl' : 'ltr'} lang={lang}>
          <MarkedRuns runs={runs} />
        </p>
      ))}
    </article>
  )
}

function SendWindow({ work }: { work: GuestSheetWork }) {
  const { activeDocument } = useStudio()
  return work.sending && activeDocument ? (
    <Suspense fallback={null}>
      <SendPageWindow {...work.sending} documentId={activeDocument.id} page={work.page} />
    </Suspense>
  ) : null
}

function DeskSheet({ title }: { title: string }) {
  const { activeDocument } = useStudio()
  const edits = useWrites()
  const ticks = useId()
  const work = useGuestSheet(activeDocument!)
  const { ready, failed, sheet, empty, topics } = work
  if (!ready) return <div className="gs-view" />
  const act = (label: string, run: () => void, accent = false) => (
    <Tooltip label={empty ? NOTHING : undefined}>
      <button type="button" className={accent ? 'ed-control ed-control--accent' : 'ed-control'} aria-disabled={empty || undefined} aria-haspopup={accent ? 'dialog' : undefined} onClick={() => !empty && run()}>
        {label}
      </button>
    </Tooltip>
  )
  return (
    <>
    <div className="gs-view">
      <header className="gs-head">
        <h1 className="w-page-title gs-title">{title}</h1>
        {act('Print', () => void work.print())}
        {act('Download Word', () => void work.downloadWord())}
        {act('Send a page…', work.send, true)}
      </header>
      <FailedLine why={failed && FAILED} className="gs-failed" />
      <div className="gs-body">
        <Paper sheet={sheet} />
        {topics.length > 0 ? (
          <section className="gs-ticks" aria-labelledby={ticks}>
            <h2 id={ticks} className="w-card-title gs-ticks__title">
              {TICKS}
            </h2>
            <ul className="gs-ticks__list">
              {topics.map(({ id, title: topic, on }) => (
                <li key={id}>
                  {topic ? (
                    <label className="w-value gs-tick" {...edits.around}>
                      <input type="checkbox" checked={on} {...edits.tick((event) => work.set(id, event.target.checked))} />
                      <Words className="gs-tick__title">{topic}</Words>
                    </label>
                  ) : (
                    <div className="w-value gs-tick">
                      <input type="checkbox" checked={false} {...edits.tick(() => undefined, true)} aria-label={UNTITLED} aria-describedby={`${ticks}-${id}`} />
                      <span className="gs-tick__title">
                        <button type="button" className="ed-link" onClick={() => work.goTo(id)}>
                          {UNTITLED}
                        </button>
                        <span id={`${ticks}-${id}`} className="w-meta gs-tick__why">
                          {UNTITLED_WHY}
                        </span>
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
    <SendWindow work={work} />
    </>
  )
}

function PhoneSheet({ title, back }: { title: string; back: TopBarBack }) {
  const { activeDocument } = useStudio()
  const work = useGuestSheet(activeDocument!)
  const { ready, failed, sheet, empty, topics } = work
  const row = (id: string, label: string, run: () => void): MenuBarItem => ({ kind: 'action', id, label, run, disabled: empty, disabledReason: empty ? NOTHING : undefined })
  return (
    <InstrumentScreen
      title={title}
      back={back}
      helpTopic="podcast"
      rows={ready ? [row('sheet.send', 'Send a page…', work.send), row('sheet.print', 'Print', () => void work.print()), row('sheet.word', 'Download Word', () => void work.downloadWord())] : []}
    >
      {ready ? (
        <>
          <FailedLine why={failed && FAILED} className="phone-failed" />
          <Paper sheet={sheet} />
          {topics.length > 0 ? (
            <ListGroup heading={TICKS}>
              {topics.map(({ id, title: topic, on }) =>
                topic ? (
                  <ListRow key={id} title={topic} titleWraps checked={on} checkAt="leading" writes onPress={() => work.set(id, !on)} />
                ) : (
                  <ListRow key={id} title={UNTITLED} detail={UNTITLED_WHY} detailWraps chevron onPress={() => work.goTo(id)} />
                ),
              )}
            </ListGroup>
          ) : null}
        </>
      ) : null}
      <SendWindow work={work} />
    </InstrumentScreen>
  )
}
