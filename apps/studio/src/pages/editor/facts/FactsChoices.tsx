/**
 * THE FACTS SOMEBODY IS TO ANSWER, in Send a page… (ADR 0259 points 3 and 5): each ticked, those that were
 * overruled not offered. The form under it, the list of links and Delete are the window's own
 * (`publish/SendPageWindow.tsx`). What leaves is `factsPage.ts`'s: each fact as it reads now, with every place
 * that says it, and those that still say it as it was, but for one the writer said is so on purpose.
 *
 * Precedent: `reference/patterns/an-approval.md`: choosing what goes in one link is Frame.io's Share. The word
 * Facts is from `reference/patterns/a-fact-and-its-places.md`.
 */
import { useCallback, useEffect, useImperativeHandle, useState, type Ref } from 'react'
import type { Project, StudioDocument } from '@katib/core'
import { coveredNow } from '@katib/core/answers'
import { marksOfWordings } from '@katib/core/approvalSheet'
import { factsOnPage } from '@katib/core/factPlaces'
import { languageOfWords } from '@katib/core/passageLanguage'
import { FACT_LANGUAGES, factsOf, nameOfFact, pageOfFact, wordingOf, type Fact } from '@katib/core/projectFacts'
import { factsPageHtml, placesShown } from '@katib/core/factsPage'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import { outgoingOf } from '@katib/core/shownNumerals'
import { Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { beforeItWent } from '@/shared/outWords'
import { NOTHING_LEFT, TOO_LONG } from '../answers/sendingWords'
import { titleOf } from '../find/placeRows'
import { saidInBrackets } from '../answers/inBrackets'
import { updatePage } from '../publish/pagesClient'
import { NOT_UPDATED } from '../publish/SendPageWindow'
import type { SentPage } from '../publish/sentPages'
import type { OwnPage, OwnStanding } from '../typeParts'
import { stateOf } from './useFacts'

const offered = (fact: Fact) => fact.state !== 'overruled' && pageOfFact(fact).sections.length > 0

/** What the page says of each fact, with every place that says it. */
const saidOf = (facts: readonly Fact[], pages: readonly StudioDocument[], project: Project | null) =>
  facts.map((fact) => ({ fact, places: pages.flatMap((page) => placesShown(factsOnPage(page, facts, beforeItWent(page, project)), fact).map((place) => ({ page: titleOf(page), place }))) }))
/** A short mark of it, to tell a page that says something else by now. */
const markOf = ({ fact, places }: ReturnType<typeof saidOf>[number]): string => {
  const said = JSON.stringify([pageOfFact(fact).sections, fact.proof?.quote, places.map(({ page, place }) => [page, place.line])])
  let mark = 0
  for (let at = 0; at < said.length; at += 1) mark = (Math.imul(mark, 31) + said.charCodeAt(at)) | 0
  return `${said.length}.${mark}`
}
const numbered = (facts: readonly Fact[], before?: SentPage['asks']) => marksOfWordings(facts.map((fact) => ({ documentId: fact.id, covers: coveredNow(pageOfFact(fact), { page: true }) })), before)

/** The page, what it asks, and what the studio keeps of it; `before` is the link it is sent to again. */
function pageOfFacts(facts: readonly Fact[], pages: readonly StudioDocument[], project: Project, code: string, from: string | undefined, before?: SentPage) {
  const said = saidOf(facts, pages, project)
  const { at, asks } = numbered(facts, before?.asks)
  const language = { code, dir: code === 'ar' ? ('rtl' as const) : ('ltr' as const) }
  const html = factsPageHtml({ project: project.title, from, language, numerals: outgoingOf(project).numerals, facts: said }, at.map((on) => asks.find((one) => one.on === on)!))
  if (new TextEncoder().encode(html).length > HANDOFF_PAGE_LIMITS.htmlBytes) return TOO_LONG
  return { html, lang: code, dir: language.dir, asks, facts: { projectId: project.id, at, shown: said.map(markOf) } }
}

export function FactsChoices({ ref, onStanding }: { ref: Ref<OwnPage>; onStanding: (standing: OwnStanding) => void }) {
  const { activeProject, projectLanguage, liveMe, loadTheJob, documents, activeDocument } = useStudio()
  const all = factsOf(activeProject)
  const facts = all.filter(offered)
  const [pages, setPages] = useState<readonly StudioDocument[] | null>(null)
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set())
  const read = useCallback(async () => (await loadTheJob()).map(({ document }) => document), [loadTheJob])
  useEffect(() => {
    let live = true
    void read().then((held) => live && setPages(held))
    return () => {
      live = false
    }
  }, [read, documents, activeDocument])
  const chosen = facts.filter(({ id }) => !left.has(id))
  const ready = chosen.length > 0
  const code = projectLanguage.language ?? (languageOfWords(facts.flatMap((fact) => FACT_LANGUAGES.map((language) => wordingOf(fact, language))).join(' ')) ?? 'ar')
  /** The facts a link holds, as they are now. */
  const heldBy = (row: SentPage, now: readonly Fact[]) => {
    const ids = new Set(row.asks?.map(({ documentId }) => documentId))
    return now.filter((fact) => ids.has(fact.id) && offered(fact))
  }

  useImperativeHandle(ref, () => ({
    page: async () => (activeProject ? pageOfFacts(chosen, await read(), activeProject, code, liveMe?.name) : NOTHING_LEFT),
    update: async (row) => {
      const these = heldBy(row, all)
      if (!activeProject || these.length === 0) return NOTHING_LEFT
      const made = pageOfFacts(these, await read(), activeProject, code, liveMe?.name, row)
      if (typeof made === 'string') return made
      const writtenAt = await updatePage(row.id, row.ownerKey, made.html)
      return writtenAt === null ? NOT_UPDATED : { ...row, asks: made.asks, facts: { ...made.facts, writtenAt } }
    },
  }))
  const changed = useCallback(
    (row: SentPage) => {
      if (!row.facts || !pages) return undefined
      const now = saidOf(heldBy(row, all), pages, activeProject)
      const was = new Map(row.facts.at.map((on, index) => [row.asks?.find((one) => one.on === on)?.documentId, row.facts!.shown[index]]))
      const gone = was.size - now.filter(({ fact }) => was.has(fact.id)).length
      const count = gone + now.filter((one) => was.get(one.fact.id) !== markOf(one)).length
      return count === 0 ? undefined : count === 1 ? '1 fact changed since' : `${count} facts changed since`
    },
    [pages, all, activeProject],
  )
  const inBrackets = saidInBrackets(chosen.map(pageOfFact), activeProject)
  useEffect(() => onStanding({ ready, changed, inBrackets }), [ready, changed, inBrackets, onStanding])

  return (
    <fieldset className="an-choices">
      <legend className="w-label">Facts</legend>
      {facts.map((fact) => (
        <label key={fact.id} className="share-check">
          <input
            type="checkbox"
            checked={!left.has(fact.id)}
            onChange={() =>
              setLeft((now) => {
                const next = new Set(now)
                if (!next.delete(fact.id)) next.add(fact.id)
                return next
              })
            }
          />
          <Words className="w-value">{nameOfFact(fact)}</Words>
          <span className="w-meta">{stateOf(fact)}</span>
        </label>
      ))}
    </fieldset>
  )
}
