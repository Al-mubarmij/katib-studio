/**
 * HOW DIGITS AND DATES GO OUT, SET IN HAND OFF (ADR 0257 VD-19): Numerals and Dates, beside the
 * delivery language, on the desk and on a phone. They are the project's, so the prompter, Preview,
 * the captions and File ▸ Export show the same (`@katib/core/shownNumerals`).
 *
 * Precedent: Word's Numeral option (Arabic, Hindi, Context, System) and the Hijri calendar of its
 * dates, in the select this view's Delivery language already is.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { DEFAULT_PUBLISH_LANGUAGE, inShownNumerals, handedTitle, inItsVariety, outgoingOf, publishFileContent, publishItemHasContent, resolveJobConstraints, withOutgoing, withDeliveryTitles, withRowsNamed, type Outgoing, type PublishArchiveOptions, type PublishContext, type PublishedArchive, type PublishLanguage, type PublishMade, type PublishRecipe, type StudioDocument } from '@katib/core'
import { dayWordsIn } from '@katib/core/posts'
import { formatFor, publishLanguageFor, publishRecipeFor, type OutgoingOption } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { writesUnder } from '@/shared/projectLimit'
import { outFact } from '@/shared/outWords'
import { untilIn, withUntilNotes, type SectionNote } from '@/shared/untilNotes'
import type { prepPageOf } from '../brief/prepFile'
import type * as CountFile from './countFile'
import type { PublishViewProps } from './PublishView'

export interface OutgoingSetting {
  field: keyof Outgoing
  label: string
  options: readonly OutgoingOption[]
  value: string
  choose: (value: string) => void
}

/** What both Hand off screens make the folder from, and the two settings they draw. */
export function useOutgoing({ project, onChangeProject, deliverablesProfile, scriptVariety, projectLanguage }: Pick<PublishViewProps, 'projectLanguage' | 'project' | 'onChangeProject' | 'deliverablesProfile' | 'scriptVariety'>, languageCode: string) {
  const { numerals, calendar } = outgoingOf(project)
  const language = useMemo<PublishLanguage>(() => ({ ...publishLanguageFor(languageCode), ...(calendar && { calendar }) }), [languageCode, calendar])
  /** A document as the folder has it, as typed where that is another, the words that have a last day in
   *  its notes, and the project's word rules. */
  const written = useMemo(
    () => (doc: StudioDocument, note?: SectionNote) => {
      const { document, sectionNote } = withUntilNotes(doc, project, languageCode, note)
      const format = formatFor(doc.formatId)
      const typed = inItsVariety(withRowsNamed(withDeliveryTitles(document, format, language), format), scriptVariety)
      // The rules written on the project (VD-17); a type's own rules are not this writer's to send.
      return { document: inShownNumerals(typed, numerals), jobConstraints: resolveJobConstraints(project ?? {}), ...(numerals && { typed }), sectionNote }
    },
    [scriptVariety, numerals, project, languageCode, language],
  )
  /** A page as it is kept of a hand-over: as it was typed, and nothing said in its notes but what the writer did. */
  const asTyped = useCallback((doc: StudioDocument) => inItsVariety(withRowsNamed(doc, formatFor(doc.formatId)), scriptVariety), [scriptVariety])
  /** A title as the folder's first page has it. */
  const shownTitle = numerals ? (title: string, of: StudioDocument) => inShownNumerals({ ...of, title }, numerals).title : undefined
  const setting = (field: keyof Outgoing, label: string, options: readonly OutgoingOption[] = []): OutgoingSetting => ({
    field,
    label,
    options,
    value: { numerals, calendar }[field] ?? '',
    choose: (value) => onChangeProject?.((now) => withOutgoing(now, field, value)),
  })
  const settings = deliverablesProfile ? [setting('numerals', 'Numerals', deliverablesProfile.scriptNumerals), setting('calendar', 'Dates', deliverablesProfile.calendars)] : []
  /** What a row of Which documents says of its page: its kind, that it has gone out, and its size. */
  const days = useMemo(() => dayWordsIn(projectLanguage, project), [projectLanguage, project])
  const aboutPage = (page: StudioDocument, bytes: string | null) => [formatFor(page.formatId).label, ...outFact(page, days), ...(bytes ? [`about ${bytes}`] : [])].join(' · ')
  /** Words with a last day, said in the folder's language. */
  const sayUntil = useMemo(() => untilIn(languageCode, dayWordsIn(languageCode, project)), [languageCode, project])
  return { language, written, asTyped, sayUntil, shownTitle, settings, aboutPage }
}

/** The folder's file name, or its own with a slash after it. An Arabic title would turn the date after it round (24-12-2026.zip), so
 *  the date, the hour of a second one and the ending stand on their own, left to right and on one line. Where the whole of it has no room it goes to the next line, in one piece. */
export function ArchiveName({ name }: { name: string }) {
  const tail = /[\d-]*(?: \d{4})?(\.\w+|\/)$/.exec(name)?.index ?? name.length
  return (
    <span style={{ display: 'inline-flex' }}>
      <Bidi text={name}>
        {name.slice(0, tail)}
        <bdi dir="ltr" style={{ whiteSpace: 'nowrap' }}>
          {name.slice(tail)}
        </bdi>
      </Bidi>
    </span>
  )
}

const research = (document: StudioDocument) => publishFileContent('publish.internal.research', { document } as PublishContext)

type Handed = Pick<PublishViewProps, 'document' | 'projectDocuments' | 'loadDocument' | 'briefProfile' | 'brief' | 'ownWords' | 'project' | 'makeFiles' | 'recipe'>

/** What the folder is made from and is read after the page opens: the job's other documents, the
 *  project's prep sheet (VD-20), and the files the project type's own parts make
 *  (`PublishFile.made`). `ready` once all of it is here for this language, since a folder missing a
 *  file without saying so is worse than no folder (ADR 0037 §3). A count that a document rests on
 *  adds its page (ADR 0261), and its row to the recipe, whatever the type. */
export function useHanded(
  { document: doc, projectDocuments, loadDocument, briefProfile, brief, ownWords, project, makeFiles, recipe: ofType }: Handed,
  languageCode: string,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
) {
  // Never the open one: props hold it LIVE, with the edits the writer has not saved, and the header
  // already promises those are what the folder is made from.
  const [loaded, setLoaded] = useState<{ of: typeof projectDocuments; besides: string; documents: ReadonlyMap<string, StudioDocument> }>()
  useEffect(() => {
    let current = true
    const others = projectDocuments.filter(({ id }) => id !== doc.id)
    void Promise.all(others.map(({ id }) => loadDocument(id).catch(() => undefined))).then((read) => {
      if (current) setLoaded({ of: projectDocuments, besides: doc.id, documents: new Map(read.flatMap((each) => (each ? [[each.id, each]] : []))) })
    })
    return () => {
      current = false
    }
  }, [projectDocuments, loadDocument, doc.id])
  /** A document the writer can actually hand off: the open one, or one that loaded. */
  const resolveDocument = useCallback((id: string): StudioDocument | null => (id === doc.id ? doc : (loaded?.documents.get(id) ?? null)), [doc, loaded])

  // What makes the prep sheet is fetched here, so the rest of the folder does not carry it (ADR 0129).
  const wanted = briefProfile?.prepSheet !== undefined
  const [prep, setPrep] = useState<{ of?: typeof prepPageOf }>()
  useEffect(() => {
    if (wanted)
      void import('../brief/prepFile').then(
        (made) => setPrep({ of: made.prepPageOf }),
        () => setPrep({}),
      )
  }, [wanted])
  const prepSheet = useMemo(() => {
    if (!prep?.of || !briefProfile) return undefined
    const documents = projectDocuments.flatMap(({ id }) => resolveDocument(id) ?? []).map((document) => ({ document, title: document.title }))
    return prep.of({ profile: briefProfile, brief, documents, names: ownWords, project }, languageCode)
  }, [prep, briefProfile, brief, ownWords, project, projectDocuments, resolveDocument, languageCode])

  // Made again as the episode or the folder's language changes.
  const [own, setOwn] = useState<{ of: unknown; by: unknown; in: unknown; made?: PublishMade }>()
  useEffect(() => {
    let current = true
    const settle = (made?: PublishMade) => current && setOwn({ of: doc, by: makeFiles, in: language, made })
    void makeFiles?.({ document: doc, language, research }).then(settle, () => settle())
    return () => {
      current = false
    }
  }, [makeFiles, doc, language])

  const proofs = useMemo(() => [...new Map(projectDocuments.flatMap(({ id }) => resolveDocument(id)?.materials?.flatMap((one) => (one.proof ? [[one.id, one] as const] : [])) ?? [])).values()], [projectDocuments, resolveDocument])
  const [count, setCount] = useState<typeof CountFile | null>()
  const counted = proofs.length > 0
  useEffect(() => {
    if (counted)
      void import('./countFile').then(setCount, () => setCount(null))
  }, [counted])
  const name = handedTitle(ofType, project?.title ?? doc.title, doc.title)
  const typed = makeFiles && own?.made
  const made = useMemo(() => (counted && count ? count.withCountFile(typed, proofs, name, language) : typed), [counted, count, typed, proofs, name, language])
  const recipe = useMemo(() => (counted && count ? count.withCount(ofType, false) : ofType), [counted, count, ofType])
  const deliveryRecipe = useMemo(() => {
    const said = publishRecipeFor(ofType, languageCode)
    return counted && count ? count.withCount(said, languageCode.startsWith('ar')) : said
  }, [counted, count, ofType, languageCode])

  const ready =
    loaded?.of === projectDocuments &&
    loaded.besides === doc.id &&
    (!wanted || prep !== undefined) &&
    (!counted || count !== undefined) &&
    (!makeFiles || (own?.of === doc && own.by === makeFiles && own.in === language))
  return { resolveDocument, prepSheet, made, recipe, deliveryRecipe, ready }
}

/** Which items have something to put in the folder: read off the open document, and for what the type
 *  makes off any document that goes, since a carousel's slides are there whichever page is open. */
export function useAvailability(recipe: PublishRecipe, context: PublishContext, contextFor: (target: StudioDocument) => PublishContext, chosen: readonly StudioDocument[]): ReadonlyMap<string, boolean> {
  return useMemo(
    () =>
      new Map(
        recipe.items.map((item) => [item.id, publishItemHasContent(item, context) || (item.files.some(({ made }) => made) && chosen.some((target) => publishItemHasContent(item, contextFor(target))))] as const),
      ),
    [recipe, context, contextFor, chosen],
  )
}

/** What writes the folder, fetched when one is asked for (ADR 0129). */
export const writeFolder = async (options: PublishArchiveOptions): Promise<PublishedArchive> =>
  (await import('@katib/core/publishArchive')).publishArchive(options)

/** Makes the folder that was asked for before everything in it had been read. */
export function useFolderAskedFor(now: boolean, run: () => Promise<void>): void {
  useEffect(() => {
    if (now) void run()
  }, [now, run])
}

/** One of them on the desk, for someone who may change the project (ADR 0236 §1.8). */
export function OutgoingSelect({ setting: { label, options, value, choose }, limit }: { setting: OutgoingSetting; limit: string | null }) {
  const edits = writesUnder(limit)
  return (
    <label className="pb-head__lang">
      <span className="w-label">{label}</span>
      <select className="ed-input pb-head__lang-select" value={value} {...edits.choose((event) => choose(event.target.value))}>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
