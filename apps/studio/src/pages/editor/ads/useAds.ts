/**
 * THE PROJECT'S ADS WITH WHAT CAME BACK OF THEM (ADR 0259 point 9), what the desk's view, the Inspector and a
 * phone's screens read. One in two languages is two, as whoever buys them has two. The refused stand first:
 * they are what needs somebody, before the ones that need nobody.
 */
import { useMemo } from 'react'
import { directionOfText, type Project, type StudioDocument } from '@katib/core'
import { adsOf, figuresOf, refusalNow, refusalsOf, refusedWords, withFigure, withNews, withoutRefusal, withRefusal, type Ad, type AdNews, type Figure, type Refusal } from '@katib/core/adSheet'
import { AD_NAMES, namesOut } from '@katib/core/handOver'
import { outGroups } from '@katib/core/outPages'
import { languageNameIn } from '@katib/core/folderWords'
import { goneOut } from '@katib/core/goneOut'
import { dayWordsIn, setLeadsTo } from '@katib/core/posts'
import { formatFor } from '@katib/packs'
import { MESSAGE_PAGE } from '@katib/packs/posts'
import { useStudio } from '@/features/session/StudioProvider'
import { outWords } from '@/shared/outWords'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { isAdPage } from './adsHere'
import { ideasIn } from '../calendar/month'
import { useHeldPages } from '../typeViews/heldPages'
import { changedSince, sinceItWas, wentOf } from '../went/wentAs'

const wanted = (formatId: string) => isAdPage(formatId) || formatId === MESSAGE_PAGE.id

export interface AdRow {
  ad: Ad
  /** The name it went out by; none before it has. */
  name: string | null
  refused: Refusal | null
  /** Every time it was, the last first. */
  refusals: readonly Refusal[]
  figures: readonly Figure[]
  /** That it runs, and since when, and that its words are others now. */
  out: readonly string[]
}

/** The ads of these pages, the Message's ideas with them. */
export function adsIn(project: Project | null, pages: readonly StudioDocument[], language: string | null): Ad[] {
  const ideas = [...new Set(pages.filter(({ formatId }) => formatId === MESSAGE_PAGE.id).flatMap(ideasIn))]
  const sources = pages.filter(({ formatId }) => isAdPage(formatId)).map((page) => ({ typed: page, shown: page, format: formatFor(page.formatId) }))
  return adsOf(project, outGroups(project, sources, language?.startsWith('ar') ? 'ar' : 'en'), ideas)
}

export function useAds() {
  const studio = useStudio()
  const { activeProject, changeProject, projectLanguage } = studio
  const { live } = useStudioStorage()
  const { projectId, pages, ready, change } = useHeldPages(wanted)
  const ads = useMemo(() => adsIn(activeProject, pages, projectLanguage.language), [activeProject, pages, projectLanguage])
  const rows = useMemo(() => {
    const names = namesOut(activeProject, AD_NAMES)
    const days = dayWordsIn(projectLanguage.language, activeProject)
    const out = new Map(
      pages.map((page) => {
        const gone = goneOut(page, formatFor(page.formatId))
        const went = gone && wentOf(studio, page)
        return [page.id, gone ? [outWords(page, days), ...(went && changedSince(page, went) ? [sinceItWas(gone.label)] : [])] : []] as const
      }),
    )
    const all = ads.map((ad): AdRow => ({ ad, name: names[ad.id] ?? null, refused: refusalNow(activeProject, ad.id), refusals: refusalsOf(activeProject, ad.id), figures: figuresOf(activeProject, ad.id), out: out.get(ad.page) ?? [] }))
    return [...all.filter(({ refused }) => refused), ...all.filter(({ refused }) => !refused)]
  }, [activeProject, ads, pages, projectLanguage, studio])
  const now = () => new Date().toISOString()
  return {
    projectId,
    project: activeProject,
    ready,
    ads,
    rows,
    refuse: (ad: Ad, refused: boolean) =>
      changeProject((project) => {
        const under = refusalNow(project, ad.id)
        if (refused === (under !== null)) return project
        // Ticked by mistake, and nothing said of why: it never was.
        if (under?.why === '') return withoutRefusal(project, ad.id, under.at)
        return under ? withRefusal(project, ad.id, { ...under, over: now() }) : withRefusal(project, ad.id, { at: now(), why: '', words: refusedWords(project, ad) })
      }),
    why: (ad: Ad, why: string) =>
      changeProject((project) => {
        const under = refusalNow(project, ad.id)
        return under ? withRefusal(project, ad.id, { ...under, why: why.trim() }) : project
      }),
    figure: (ad: Ad, label: string, said: string) => changeProject((project) => withFigure(project, ad.id, label, said, now())),
    leadsTo: (ad: Ad, address: string) => change(ad.page, (doc) => setLeadsTo(doc, address), 'leads-to'),
    /** All of it at once, and in a shared project on its way at once. */
    keep: (news: readonly AdNews[]) => {
      changeProject((project) => withNews(project, news, now()))
      void live.sendNow()
    },
  }
}
export type Ads = ReturnType<typeof useAds>

/** What an ad is called here, and where it stands. */
export const factsOfAd = ({ ad, name, out }: AdRow): string[] => [name ?? '', ...out, ad.idea, ad.platform, languageNameIn(ad.language, 'en')].filter(Boolean)
export const refusedAs = (why: string) => (why ? `Refused: ${why}` : 'Refused')

/** An ad's texts, those of one kind together: its headlines, its descriptions. Each stands isolated in their line,
 *  so the line cannot find its own direction from them and is told it. */
export function textsByKind({ texts }: Pick<Ad, 'texts'>): { label: string; words: string[]; dir: 'rtl' | 'ltr' }[] {
  const by = new Map<string, string[]>()
  for (const { label, words } of texts) {
    const kind = label.replace(/ \d+$/, '')
    by.set(kind, [...(by.get(kind) ?? []), words])
  }
  return [...by].map(([label, words]) => ({ label, words, dir: directionOfText(words.join(' ')) ?? 'ltr' }))
}
