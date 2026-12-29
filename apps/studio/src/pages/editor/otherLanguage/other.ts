/** THE PAGE THAT IS THE OPEN ONE IN THE OTHER LANGUAGE (ADR 0259 point 12): read for what stands beside it, and
 *  written in from there. */
import { useEffect, useState } from 'react'
import { createDocument, insertSectionAt, languageOfText, otherLanguageOf, projectIdOf, type Format, type Section, type StudioDocument } from '@katib/core'
import { withOtherLanguage } from '@katib/core/pageFolders'
import { projectLanguageChoiceFor } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLabel } from '../InspectorTab'
import { LANGUAGE_PANE, type TypeActs } from '../typeParts'
import { useWritten } from '../typeViews/written'

export type Language = 'ar' | 'en'
export const LANGUAGE: Readonly<Record<Language, string>> = { ar: 'Arabic', en: 'English' }
export const notThis = (language: Language): Language => (language === 'ar' ? 'en' : 'ar')

/** `TypeActs.pane` while the two are side by side. */
export const PANE = LANGUAGE_PANE

/** A table of the page's own is read beside the other's, and not in half its width. */
export const isTable = (format: Format | null): boolean => format?.structureTemplate.some(({ rows }) => rows?.across) === true

type Studio = ReturnType<typeof useStudio>

/** The other one as it was last written, here or by somebody else, and the languages of the two. */
export function useOther(): { live: StudioDocument; other: StudioDocument | null; in: Language; its: Language } | null {
  const { activeDocument, activeProject, documents, readDocument } = useStudio()
  // The one just left is the other one now: it stands there as it was, at once.
  const [seen, setSeen] = useState<{ live: StudioDocument | null; other: StudioDocument | null }>({ live: activeDocument, other: null })
  if (activeDocument !== seen.live) setSeen({ live: activeDocument, other: seen.live && seen.live.id !== activeDocument?.id ? seen.live : seen.other })
  const tie = activeDocument ? otherLanguageOf(activeProject, activeDocument.id) : null
  const id = tie?.id
  const saved = documents.find((one) => one.id === id)?.updatedAt
  const written = useWritten(id)
  useEffect(() => {
    let here = true
    if (id !== undefined)
      void readDocument(id).then((other) => {
        if (here && other) setSeen((now) => ({ ...now, other }))
      })
    return () => {
      here = false
    }
  }, [id, saved, written, readDocument])
  return activeDocument && tie ? { live: activeDocument, other: seen.other?.id === id ? seen.other : null, in: tie.in, its: tie.its } : null
}

/** What a part is called on a page in this language where it has no title there yet. */
export const nameIn = (section: Pick<Section, 'role' | 'title'>, format: Format | null, language: Language): string => (section.role ? roleLabel(section.role, format, language) : '')

/** An empty part on that page for one that only this page has, with the caret in it. */
export async function writeThere(acts: TypeActs, { to, of, after, title }: { to: string; of: Section; after: string | null; title: string }): Promise<void> {
  if (acts.studio().activeDocument?.id !== to) await acts.studio().openDocument(to)
  const part = { id: crypto.randomUUID(), title, body: '', ...(of.role && { role: of.role }), [`also:${of.id}`]: true }
  const made = await acts.studio().changeDocument(to, (doc) => insertSectionAt(doc, part, doc.sections.findIndex(({ id }) => id === after) + 1))
  if (made) acts.goToSection(to, part.id, { start: 0, end: 0 })
}

const wordsOf = (doc: StudioDocument | undefined) => (doc?.sections ?? []).map(({ title, body }) => `${title}\n${body}`).join('\n')

/** The languages of two pages, by their words: what one is in, the other is not. */
export function languagesOf(one: StudioDocument, other: StudioDocument | undefined, projects: Language): { its: Language; others: Language } {
  const [said, saidThere] = [one, other].map((doc) => languageOfText(wordsOf(doc), projects))
  const its = said ?? (saidThere ? notThis(saidThere) : projects)
  return { its, others: notThis(its) }
}
const projects = ({ activeProject }: Studio): Language => (projectLanguageChoiceFor(activeProject).language === 'en' ? 'en' : 'ar')

/** A page of the project is this one in the other language. */
export async function tie(studio: Studio, doc: StudioDocument, other: string): Promise<void> {
  const there = await studio.readDocument(other)
  studio.changeProject((project) => withOtherLanguage(project, doc.id, other, languagesOf(doc, there, projects(studio))))
}

/** A new page of the same kind, with the parts of its own language, and the two side by side. */
export async function writeOther(acts: TypeActs, doc: StudioDocument, format: Format): Promise<void> {
  const studio = acts.studio()
  const languages = languagesOf(doc, undefined, projects(studio))
  let made = ''
  await studio.createDocument(doc.formatId, projectIdOf(doc), undefined, (page) => {
    made = page.id
    return { ...page, sections: createDocument(format, { language: languages.others }).sections }
  })
  if (!made) return
  acts.studio().setProject(projectIdOf(doc), (project) => withOtherLanguage(project, doc.id, made, languages))
  acts.showPane(PANE)
  acts.nameDocument(made)
}
