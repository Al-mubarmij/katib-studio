/**
 * THE SHOW'S QUESTIONS BESIDE AN EPISODE (ADR 0238 P-2a): every theme's questions in the pane where
 * a material is read, and on a phone in its sheet over the lower half of the page. Insert puts one
 * after the question the caret is in; on the desk a question is also dragged to its place. Each says
 * where it has been asked, and each episode's number is a way there.
 *
 * Where a question was asked is read from the episodes as they are, never kept
 * (`core/askedQuestions.ts`); the open one is read as it is on the page.
 *
 * Precedent: `reference/patterns/a-question-bank.md`, in the pane of
 * `reference/patterns/the-reading-pane-beside-the-editor.md` and the sheet of
 * `reference/patterns/reading-a-second-document-beside-the-writing.md`; the drag is
 * `reference/patterns/dragging-a-source-onto-the-page.md`'s.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { StudioDocument } from '@katib/core'
import { askedIn, asksIn, questionsIn, sameWords, type AskedPlace, type Question } from '@katib/core/askedQuestions'
import { formatFor } from '@katib/packs'
import { Bidi, autoDir, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { CheckIcon, CloseIcon } from '@/shared/icons'
import { MoreButton } from '@/pages/phone/MoreButton'
import { Sheet } from '@/shared/phone/Sheet'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { materialRows, PaneSwitch } from '../materials/PaneSwitch'
import '../materials/materials.css'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { Resizer } from '../Resizer'
import { useType } from '../typeParts'
import { putIn, questionsPage } from './questions'
import { numberWord, useShow, type Episode } from './show'
import './questionsBeside.css'

const TITLE = 'Questions'
const CLOSE = 'Close the questions pane'
const PANE_ID = 'mr-pane'

/** The show's page of themes, read again as it is saved: undefined while it is on its way, null
 *  where there is none. */
function useThemes(): StudioDocument | null | undefined {
  const studio = useStudio()
  const { readDocument } = studio
  const page = questionsPage(studio)
  const [held, setHeld] = useState<StudioDocument | null>()
  const [id, at] = [page?.id, page?.updatedAt]
  useEffect(() => {
    if (id === undefined) return
    let live = true
    void readDocument(id).then(
      (doc) => live && setHeld(doc ?? null),
      () => live && setHeld(null),
    )
    return () => {
      live = false
    }
  }, [id, at, readDocument])
  return page ? held : null
}

/** An episode in a line about others: its number, with its season's where the show has several. */
const nameIn = (episode: Episode, seasons: readonly number[]) => (seasons.length > 1 && episode.number !== null ? `S${episode.season} E${episode.number}` : numberWord(episode))

export function QuestionsBeside(props: ReadBesidePaneProps & { shown: string }) {
  const { phone, onClose, materials, onShow } = props
  const rows = [...(props.otherRows ?? []), ...materialRows(materials, null, onShow)]
  if (phone)
    return phone.shown ? (
      <Sheet open title={TITLE} heights={['medium', 'large']} onClose={onClose} close={{ label: CLOSE }} className="qb-sheet" barEnd={rows.length > 1 ? <MoreButton items={rows} menuLabel={TITLE} /> : null}>
        <Themes phone />
      </Sheet>
    ) : null
  return (
    <aside id={PANE_ID} className="mr-pane" aria-label={TITLE}>
      <Resizer
        edge="start"
        label="Resize questions pane"
        value={props.resizerValue}
        min={props.resizerMin}
        max={props.resizerMax}
        defaultValue={props.resizerDefault}
        controls={PANE_ID}
        onChange={props.onResizerChange}
        onResizeStart={props.onResizeStart}
      />
      <header className="ed-dock-head mr-pane__head">
        <div className="mr-pane__titles">
          <h2 className="w-row-title mr-pane__title qb-title">{TITLE}</h2>
          <PaneSwitch name="Read beside" rows={[...rows, { kind: 'separator', id: 'material.show-separator' }, ...props.addRows]} />
        </div>
        <button type="button" className="ed-dock-collapse mr-pane__close" aria-label={CLOSE} onClick={onClose}>
          <CloseIcon />
        </button>
      </header>
      <div className="mr-pane__body">
        <Themes onDragSource={props.onDragSource} />
      </div>
    </aside>
  )
}

function Themes({ phone = false, onDragSource }: { phone?: boolean; onDragSource?: ReadBesidePaneProps['onDragSource'] }) {
  const studio = useStudio()
  const { activeDocument: episode } = studio
  const acts = useType()?.acts
  const edits = useWrites()
  const show = useShow()
  const page = useThemes()
  const themes = useMemo(() => (page?.sections ?? []).map(({ id, title, body }) => ({ id, title: title.trim(), questions: questionsIn(body) })).filter(({ questions }) => questions.length > 0), [page])
  const { episodes, seasons } = show
  // Every question of every episode: read again as one changes, not as the pane is drawn.
  const asked = useAsked(episodes)
  if (page === undefined || !episode || !acts) return null
  const format = formatFor(episode.formatId)

  if (themes.length === 0)
    return (
      <div className="qb-none">
        <p className="w-empty">No questions yet.</p>
        {page?.sections[0] ? (
          <button type="button" className="ed-control" {...edits.press(() => acts.goToSection(page.id, page.sections[0]!.id))}>
            New question
          </button>
        ) : null}
      </div>
    )

  const why = episode.sections.some((section) => asksIn(section, format)) ? null : 'This episode has no topics.'
  const lift = (question: Question) =>
    onDragSource?.({
      materialId: '',
      between: (place) => {
        const section = episode.sections.find(({ id }) => id === place.sectionId)
        return section && asksIn(section, format) ? () => putIn(studio, acts, question, place) : null
      },
    })

  return (
    <div className="qb-themes">
      {themes.map(({ id, title, questions }) => (
        <section key={id} className="qb-theme" aria-label={title || undefined}>
          {title ? (
            <h3 className="w-row-title qb-theme__title" {...autoDir(title)}>
              {title}
            </h3>
          ) : null}
          <ul className="qb-list">
            {questions.map((question) => {
              const places = asked.get(sameWords(question.words)) ?? []
              const here = places.some(({ episode: { id: at } }) => at === episode.id)
              const others = places.filter(({ episode: { id: at } }) => at !== episode.id)
              const drags = !phone && !here && why === null && edits.limit === null && onDragSource !== undefined
              return (
                <li
                  key={question.start}
                  className={cn('qb-row', drags && 'qb-row--drags')}
                  draggable={drags || undefined}
                  onDragStart={
                    drags
                      ? (event) => {
                          event.dataTransfer.effectAllowed = 'copy'
                          event.dataTransfer.setData('text/plain', question.words)
                          lift(question)
                        }
                      : undefined
                  }
                >
                  <div className="qb-words" {...autoDir(question.words)}>
                    <p className="qb-question">{question.words}</p>
                    {question.under.map((line, at) => (
                      <p key={at} className="qb-under" {...autoDir(line)}>
                        {line}
                      </p>
                    ))}
                    {show.ready ? (
                      <p className="w-meta qb-use">
                        {/* The studio's own words, in a row that starts where the question does. */}
                        <bdi dir="ltr">
                          {here ? (
                            <span className="qb-here">
                              <CheckIcon size={14} />
                              In this episode
                            </span>
                          ) : null}
                          {others.length > 0 ? (
                            <span className="qb-asked">
                              Asked in{' '}
                              {others.map(({ episode: other, place }) => (
                                <span key={other.id} className="qb-way">
                                  <Way title={other.title} onGo={() => acts.goToSection(other.id, place.sectionId, place)}>
                                    {nameIn(other, seasons)}
                                  </Way>
                                </span>
                              ))}
                            </span>
                          ) : null}
                          {places.length === 0 ? <span>Not asked yet</span> : null}
                        </bdi>
                      </p>
                    ) : null}
                  </div>
                  {here ? null : (
                    <Tooltip label={(edits.limit === null && why) || undefined}>
                      <button type="button" className="ed-control" aria-label={`Insert “${question.words}”`} {...edits.press(() => putIn(studio, acts, question), why !== null)}>
                        Insert
                      </button>
                    </Tooltip>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** An episode's number, which opens it at the question. */
function Way({ title, onGo, children }: { title: string; onGo: () => void; children: ReactNode }) {
  return (
    <Tooltip label={title}>
      <button type="button" className="ed-link" onClick={onGo}>
        {children}
        <span className="w-visually-hidden">
          {' '}
          <Bidi>{title}</Bidi>
        </span>
      </button>
    </Tooltip>
  )
}

interface Asked {
  episode: Episode
  place: AskedPlace
}

/** What each document asks, kept with the document it was read from. */
const read = new WeakMap<StudioDocument, Map<string, AskedPlace>>()

function useAsked(episodes: readonly Episode[]): ReadonlyMap<string, Asked[]> {
  return useMemo(() => {
    const all = new Map<string, Asked[]>()
    for (const episode of episodes) {
      let asks = read.get(episode.doc)
      if (!asks) read.set(episode.doc, (asks = askedIn(episode.doc, formatFor(episode.doc.formatId))))
      for (const [words, place] of asks) all.set(words, [...(all.get(words) ?? []), { episode, place }])
    }
    return all
  }, [episodes])
}
