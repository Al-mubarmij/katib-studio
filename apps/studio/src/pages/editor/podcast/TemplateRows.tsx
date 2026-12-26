/**
 * WHERE A PART CAME FROM, in the Inspector (ADR 0238 P-1d): the episode an idea became, how many
 * episodes the template has made, and a part whose words the template has changed since.
 *
 * A changed part is offered and nothing changes by itself (ADR 0149's model,
 * `reference/repurposing-link-model-2026-08-27.md` §1): the words this part took and the words
 * the template has now, and three acts. The template's words can take the part's place only while
 * the part still has the ones it took, so nothing the writer wrote is ever replaced. Both acts
 * are one step of Undo.
 *
 * Precedent: `reference/patterns/an-episode-template.md`, `reference/patterns/an-episode-idea.md`.
 */
import { Suspense, lazy, useEffect } from 'react'
import { linkedSectionState, marksOf, updateSection, type Section, type StudioDocument } from '@katib/core'
import { Bidi, autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ChevronDownIcon } from '@/shared/icons'
import { useWrites } from '@/shared/projectLimit'
import { useType, type TypeRowProps } from '../typeParts'
import { MenuButton } from '../typeViews/MenuButton'
import { useSaved } from './saved'
import { numberWord, useShow } from './show'
import { episodeOfIdea, formatRows, inShow, isIdeas, isTemplate, newEpisode, templateOf } from './startEpisode'
import './podcast.css'

const Phone = lazy(() => import('./PhoneTemplateRows').then((m) => ({ default: m.PhoneTemplateRow })))

/* ---- An idea and its episode ----------------------------------------------------------- */

/** The idea's episode as the row names it, "7 · School lunch", and what starts and opens it. */
export function useIdea(section: Section) {
  const studio = useStudio()
  const acts = useType()?.acts
  const show = useShow()
  const doc = episodeOfIdea(studio, section.id)
  const episode = show.ready ? show.episodes.find(({ id }) => id === doc?.id) : undefined
  return {
    started: doc ? [...(episode ? [numberWord(episode)] : []), doc.title.trim() || 'Untitled'] : null,
    open: () => doc && void studio.openDocument(doc.id),
    start: (formatId: string) => acts && void newEpisode(studio, acts.goToSection, formatId, section.id),
  }
}

function DeskIdea({ section }: { section: Section }) {
  const { started, open, start } = useIdea(section)
  return (
    <div className="ed-insp-row">
      <span className="w-label ed-insp-key">Episode</span>
      {started ? (
        <button type="button" className="ed-link ep-made" onClick={open}>
          {started.length > 1 ? `${started[0]} · ` : null}
          <Bidi>{started.at(-1)}</Bidi>
        </button>
      ) : (
        <MenuButton name="Start episode" items={() => formatRows(start)}>
          Start episode
          <ChevronDownIcon size={14} />
        </MenuButton>
      )}
    </div>
  )
}

export function IdeaRow({ format, section, push }: TypeRowProps) {
  if (!section || !isIdeas(format.id)) return null
  return push ? (
    <Suspense fallback={null}>
      <Phone of="idea" section={section} push={push} />
    </Suspense>
  ) : (
    <DeskIdea key={section.id} section={section} />
  )
}

/** "Episode 7" beside the idea it came from, in the project tree (drawing 05). */
export function IdeaNotes(props: { onNotes: (notes: Readonly<Record<string, string>>) => void }) {
  return inShow(useStudio()).some(({ fromIdea }) => fromIdea) ? <UsedIdeas {...props} /> : null
}

function UsedIdeas({ onNotes }: { onNotes: (notes: Readonly<Record<string, string>>) => void }) {
  const { ready, episodes } = useShow()
  const key = ready ? JSON.stringify(episodes.flatMap((episode) => (episode.doc.fromIdea ? [[episode.doc.fromIdea, episode.number === null ? numberWord(episode) : `Episode ${episode.number}`]] : []))) : null
  useEffect(() => {
    if (key !== null) onNotes(Object.fromEntries(JSON.parse(key) as [string, string][]))
  }, [key, onNotes])
  useEffect(() => () => onNotes({}), [onNotes])
  return null
}

/* ---- The template's count --------------------------------------------------------------- */

export function MadeRow({ document, format, push }: TypeRowProps) {
  const studio = useStudio()
  if (!isTemplate(format.id)) return null
  const made = inShow(studio).filter(({ ancestry }) => ancestry?.kind === 'derived' && ancestry.sourceDocumentId === document.id).length
  return push ? (
    <Suspense fallback={null}>
      <Phone of="made" made={made} />
    </Suspense>
  ) : (
    <div className="ed-insp-row">
      <span className="w-label ed-insp-key">Episodes made from it</span>
      <span className="w-value ed-insp-val">{made}</span>
    </div>
  )
}

/* ---- A part the template has changed since --------------------------------------------- */

export interface ChangedPart {
  /** The words this part took, and the ones the template has now. */
  then: string
  now: string
  /** Why the template's words cannot take this part's place, or null while they can. */
  kept: string | null
  use: () => void
  catchUp: () => void
  show: () => void
}

/** What the template has changed of one part, or null while it has changed nothing. */
export function useChangedPart(section: Section | null): ChangedPart | null {
  const studio = useStudio()
  const { activeDocument: doc, changeDocument } = studio
  const acts = useType()?.acts
  const link = section ? doc?.sectionLinks?.[section.id] : undefined
  const template = useSaved(link && templateOf(studio))
  const source = template?.sections.find(({ id }) => id === link?.sourceSectionId)
  if (!doc || !section || !link || !template || !source) return null
  const state = linkedSectionState(link, source.body, section.body)
  if (state.script !== 'script-changed') return null
  const relinked = (cur: StudioDocument): StudioDocument => ({
    ...cur,
    sectionLinks: { ...cur.sectionLinks, [section.id]: { ...link, sourceTitle: source.title, sourceText: source.body, linkedAt: new Date().toISOString() } },
  })
  return {
    then: link.sourceText,
    now: source.body,
    kept: state.ownText === 'still-the-scripts-words' ? null : 'This part has been rewritten here.',
    use: () => void changeDocument(doc.id, (cur) => relinked(updateSection(cur, section.id, { body: source.body, marks: marksOf(source), paragraphDirections: source.paragraphDirections ?? [] }))),
    catchUp: () => void changeDocument(doc.id, relinked),
    show: () => acts?.goToSection(template.id, source.id),
  }
}

function Words({ label, text }: { label: string; text: string }) {
  return (
    <div className="ep-words">
      <h4 className="w-label ep-words__label">{label}</h4>
      <p className="w-body-sm ep-words__text" {...autoDir(text)}>
        {text.trim() || NOTHING}
      </p>
    </div>
  )
}
export const NOTHING = 'Nothing'

function DeskChanged({ section }: { section: Section }) {
  const changed = useChangedPart(section)
  const edits = useWrites()
  if (!changed) return null
  return (
    <section className="ed-insp-card" aria-label="Changed in the template">
      <h3 className="w-card-title ed-insp-card-title">Changed in the template</h3>
      <Words label="Then" text={changed.then} />
      <Words label="Now" text={changed.now} />
      <div className="ep-changed__acts">
        <button type="button" className="ed-control ed-control--accent" {...edits.press(changed.use, changed.kept !== null)}>
          Use the template’s current text
        </button>
        {changed.kept && edits.limit === null ? <p className="w-meta ep-changed__why">{changed.kept}</p> : null}
        <button type="button" className="ed-control" {...edits.press(changed.catchUp)}>
          Mark as caught up
        </button>
        <button type="button" className="ed-link" onClick={changed.show}>
          Show in template
        </button>
      </div>
    </section>
  )
}

export function ChangedCard({ document, section, push }: TypeRowProps) {
  if (!section || !document.sectionLinks?.[section.id]) return null
  return push ? (
    <Suspense fallback={null}>
      <Phone of="changed" section={section} push={push} />
    </Suspense>
  ) : (
    <DeskChanged key={section.id} section={section} />
  )
}
