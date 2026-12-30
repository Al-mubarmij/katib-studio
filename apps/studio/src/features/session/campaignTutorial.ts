/**
 * THE CAMPAIGN'S TUTORIAL, PERFORMED (ADR 0034 addendum 6, ADR 0259): the words of one real job
 * (`@katib/packs/tutorialCampaign`) become a project by the acts a writer does, in the order they were done.
 * The pages are written, a price changes, a yes is given, a folder goes out, and each act leaves what it leaves
 * for anybody: that a page changed since its yes is found by the studio, and is written nowhere here.
 *
 * FIVE WEEKS IN ONE PRESS. The screen's own acts date a thing when it is done, so these are the pure ones
 * beneath them, which are told the moment. The moments are the job's, counted from the opening, and the opening
 * from the day of birth (`days.ts`). No screen can say one.
 *
 * WHOLE OR NOT AT ALL. It goes into the library through the import that a copy of a project goes in by
 * (`duplicateProject.ts`): written with a journal, read back, the project last, and taken out again where any of
 * it fails, or at the next start where the tab was closed.
 *
 * Fetched when somebody asks for it, with its words (ADR 0129).
 */
import {
  addCommentReply,
  addDocumentToProject,
  addMaterialPassageLink,
  addRangeComment,
  addTakeForSection,
  addTranslation,
  blankMaterial,
  blankMaterialSource,
  captureDurableTextRange,
  createDocument,
  createProject,
  CSV_MIME,
  emptyTakes,
  ensureAnchor,
  fileDocumentInProject,
  labelTake,
  makeVersion,
  projectBriefOf,
  readBackConfirmation,
  removeSectionAndItsRecords,
  resolveRangeComment,
  setBriefField,
  setConstraintIn,
  setHandoffNote,
  setPartNote,
  setPlannedSeconds,
  setSequenceStep,
  setTranslationSection,
  toCsv,
  translationsOf,
  withDocumentReason,
  withDocumentSetAside,
  withProjectBrief,
  withProjectConstraints,
  withProjectLanguages,
  withProjectLexicon,
  withProjectType,
  withReadBackConfirmation,
  withStatus,
  withTranslations,
  type DocTakes,
  type DocumentRepository,
  type DocumentVersion,
  type Format,
  type KtbBundle,
  type KtbCut,
  type MaterialItem,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { withRefusal } from '@katib/core/adSheet'
import { withAnswer } from '@katib/core/answers'
import { withQuestion } from '@katib/core/catchUp'
import { withStageChosen } from '@katib/core/episodes'
import { factsOnPage, shownAt } from '@katib/core/factPlaces'
import { goneOut, setGoneOut, WENT } from '@katib/core/goneOut'
import { KEYS, withHandOver, withNamesOut } from '@katib/core/handOver'
import { ignorePlace } from '@katib/core/ignoredPlaces'
import { endsOf } from '@katib/core/lastDay'
import { withFieldWords, withSender } from '@katib/core/mergeFields'
import { setOwing } from '@katib/core/owed'
import { keysOf, languageOfSource, outGroups, stateOf, type OutSource } from '@katib/core/outPages'
import { withFolder, withOtherLanguage, withPagesIn } from '@katib/core/pageFolders'
import { dayWordsIn, setCreator, setDay, setFrom, setGoesTo, setHour, setLeadsTo, setMakes, setPinned, setPostStage, todayIn, withDayNote, withIdea, withTimeZone, withWeekStarts } from '@katib/core/posts'
import { addFact, changeFact, factsOf, linkToFact, newFact, sayFact, setFactField, settleFact } from '@katib/core/projectFacts'
import { changePage, passageUntil } from '@katib/core/projectPlaces'
import { setRoom } from '@katib/core/room'
import { briefProfileFor, fetchTypeData, formatFor, projectLanguageChoiceById, projectTypeFor } from '@katib/packs'
import * as job from '@katib/packs/tutorialCampaign'
import { makeCut } from '@/shared/persistence/cutsStore'
import { outWords } from '@/shared/outWords'
import { readTable } from '@/shared/tableFile'
import type { StudioStorage } from '@/shared/persistence/studioStorage'

const mint = () => crypto.randomUUID()

/** The project as its five weeks leave it. */
export interface Performed {
  project: Project
  documents: StudioDocument[]
  versions: Record<string, DocumentVersion[]>
  cuts: Record<string, KtbCut[]>
  takes: Record<string, DocTakes>
  files: { key: string; type: string; text: string }[]
  /** Each page and each part of a page, by the name its words have it by. */
  pages: ReadonlyMap<string, string>
}

/** What a page is written as first, before the acts of the clock. */
const PROJECT_MADE: job.Moment = { day: -35, hour: '10:00' }
const WRITTEN: job.Moment = { day: -28, hour: '10:00' }
const OTHER_WAYS: job.Moment = { day: -27, hour: '12:00' }

export async function performCampaign(now: string): Promise<Performed> {
  await fetchTypeData([job.PROJECT.type])
  const zone = job.PROJECT.timeZone
  const birth = todayIn(zone, new Date(now))
  const opening = job.openingFor(birth)
  const say = (words: string) => job.filled(words, opening)
  const day = (offset: number) => job.dayAt(opening, offset)
  // Riyadh is three hours ahead of UTC all year.
  const at = ({ day: offset, hour = '09:00' }: job.Moment) => new Date(`${day(offset)}T${hour}:00+03:00`).toISOString()
  const type = projectTypeFor(job.PROJECT.type)

  /* ---- the project and its Brief ------------------------------------------------------------------ */
  let project = createProject({ id: mint(), now: at(PROJECT_MADE), title: job.PROJECT.title })
  project = withProjectLanguages(withProjectType(project, type.id), projectLanguageChoiceById(job.PROJECT.language)!.codes)
  project = withWeekStarts(withTimeZone(project, zone), job.PROJECT.weekStarts)
  for (const [field, words] of Object.entries(job.BRIEF)) project = withProjectBrief(project, setBriefField(projectBriefOf(project) ?? { fields: {} }, field, say(words)))
  const kinds = briefProfileFor(type.briefProfileId)!.mustSayKinds!
  for (const [line, owing] of Object.entries(job.OWED)) for (const { id } of kinds) project = setOwing(project, line, id, owing.includes(id), kinds)
  project = withReadBackConfirmation(project, readBackConfirmation(say(job.BRIEF['read-back']!), new Date(`${day(job.READ_BACK_BY.day)}T12:00:00`)))
  project = withProjectLexicon(project, job.TERMS.names)
  project = withProjectConstraints(project, setConstraintIn([], 'say-instead', job.TERMS.rules))
  for (const [field, { example, missing }] of Object.entries(job.PROJECT.fields)) project = withFieldWords(withFieldWords(project, field, 'example', example), field, 'missing', missing)
  project = withSender(withSender(project, 'email', job.PROJECT.senders.email), 'sms', job.PROJECT.senders.sms)

  /* ---- what arrived ------------------------------------------------------------------------------- */
  const files: Performed['files'] = []
  const materials = new Map<string, MaterialItem>()
  for (const { id, title, kind, sources, body, sheet } of job.MATERIALS) {
    const item: MaterialItem = { ...blankMaterial(), title: say(title), kind, sources: sources.map((text) => ({ ...blankMaterialSource(), text: say(text) })), body: say(body) }
    if (sheet) {
      // The file is made of its rows, and the material's words are read from the file as anybody's are.
      const text = toCsv(item.body.split('\n').map((line) => line.split('\t')))
      const bytes = new TextEncoder().encode(text)
      const file = { name: `${item.title}.csv`, type: CSV_MIME, size: bytes.length, key: mint() }
      const read = await readTable(file, bytes)
      if ('problem' in read) throw new Error(`The sheet ${id} could not be read.`)
      files.push({ key: file.key, type: file.type, text })
      materials.set(id, { ...item, body: read.text, file: { ...file, table: 0 } })
    } else materials.set(id, item)
  }
  project = { ...project, sharedMaterials: [...materials.values()] }

  /* ---- the folders and the pages ------------------------------------------------------------------ */
  const folders = new Map(job.FOLDERS.map(({ id }) => [id, mint()]))
  for (const { id, name } of job.FOLDERS) project = withFolder(project, folders.get(id)!, name)
  const pages = new Map<string, StudioDocument>()
  const parts = new Map<string, string>()
  const partId = (page: string, part: string) => parts.get(`${page} ${part}`)!
  const pageId = (page: string) => pages.get(page)!.id
  const change = (page: string, act: (doc: StudioDocument) => StudioDocument) => void pages.set(page, act(pages.get(page)!))
  const formatOf = (page: string): Format => formatFor(pages.get(page)!.formatId)
  const earliest = { day: -Infinity }
  for (const page of job.PAGES) {
    const held = page.parts.map((part) => ({ ...part, words: say(job.wordsAt(page, part.id, earliest)) }))
    // What was cut was on the page first, where it stood.
    for (const cut of [...job.CUTS].reverse()) if (cut.page === page.id) held.splice(held.findIndex(({ id }) => id === cut.after) + 1, 0, cut.part)
    const doc = fileDocumentInProject(
      createDocument(formatFor(page.format), { now: at(WRITTEN), title: page.title, content: { sections: held.map(({ role, title, words }) => ({ title, body: words, ...(role && { role }) })) } }),
      project.id,
    )
    held.forEach(({ id }, index) => parts.set(`${page.id} ${id}`, doc.sections[index]!.id))
    pages.set(page.id, doc)
    project = addDocumentToProject(project, doc.id)
    if (page.folder) project = withPagesIn(project, [doc.id], folders.get(page.folder)!)
    change(page.id, (doc) => dressed(doc, page, held))
  }
  for (const { id, creator } of job.PAGES) if (creator) change(id, (doc) => setCreator(doc, pageId(creator)))
  for (const { id, pair, language } of job.PAGES)
    if (pair) project = withOtherLanguage(project, pageId(id), pageId(pair), language === 'en' ? { its: 'en', others: 'ar' } : { its: 'ar', others: 'en' })
  for (const { id: page, pair, same = [] } of job.PAGES)
    for (const id of pair ? same : [])
      change(page, (doc) => ({ ...doc, sections: doc.sections.map((one) => (one.id === partId(page, id) ? { ...one, [`also:${partId(pair!, id)}`]: true } : one)) }))

  /** What a page has beside its words: the notes to its parts, its English, its day and its idea. */
  function dressed(made: StudioDocument, page: job.TutorialPage, held: readonly job.TutorialPart[]): StudioDocument {
    let doc = made
    for (const { id, room, note, meaning, seconds, from } of held) {
      const part = partId(page.id, id)
      if (room !== undefined) doc = setRoom(doc, part, room)
      if (note) doc = setHandoffNote(doc, part, say(note))
      if (meaning) doc = setPartNote(doc, part, 'meaning', say(meaning))
      if (seconds !== undefined) doc = setPlannedSeconds(doc, part, seconds)
      if (from !== undefined) doc = setFrom(doc, part, day(from))
    }
    if (page.parts.some(({ english }) => english)) {
      const translation = mint()
      let list = addTranslation(translationsOf(doc), { id: translation, code: 'en', language: 'English', sections: {} })
      for (const { id, english, words } of held) if (english) list = setTranslationSection(list, translation, partId(page.id, id), say(englishFirst(page.id, id, english)), words)
      doc = withTranslations(doc, list)
    }
    if (page.day !== undefined) doc = setDay(doc, day(page.day))
    if (page.hour) doc = setHour(doc, page.hour)
    if (page.makes) doc = setMakes(doc, page.makes)
    if (page.goesTo) doc = setGoesTo(doc, page.goesTo)
    if (page.leadsTo) doc = setLeadsTo(doc, page.leadsTo)
    if (page.pinned) doc = setPinned(doc, true)
    const gap = job.EMAIL_GAPS[page.id]
    if (gap) doc = setSequenceStep(doc, { gapDays: gap.days, reason: gap.why })
    if (page.idea) doc = withIdea(doc, job.ideaTitle(page), job.IDEA_TITLES)
    return doc
  }

  /* ---- the rest by the clock ---------------------------------------------------------------------- */
  const acts: { at: string; act: (now: string) => void }[] = []
  const then = (moment: job.Moment, act: (now: string) => void) => void acts.push({ at: at(moment), act })
  const touch = (page: string, act: (doc: StudioDocument, now: string) => StudioDocument) => (now: string) => change(page, (doc) => ({ ...act(doc, now), updatedAt: now }))
  const bodyOf = (page: string, part: string) => pages.get(page)!.sections.find(({ id }) => id === partId(page, part))!.body
  const placeOf = ({ page, part, words }: job.Place) => {
    const start = bodyOf(page, part).indexOf(say(words))
    if (start < 0) throw new Error(`${page} › ${part} does not say it: ${words}`)
    return { sectionId: partId(page, part), start, end: start + say(words).length }
  }
  /** The moment, or the first one after it at which the page says these words. */
  const once = (moment: job.Moment, { page, part, words }: job.Place): job.Moment => {
    const of = job.PAGES.find(({ id }) => id === page)!
    const changes = job.EARLIER.filter((one) => one.page === page && one.part === part && !one.english).map(({ until }) => until)
    return [moment, ...changes.filter((until) => at(until) > at(moment)).sort((a, b) => (at(a) < at(b) ? -1 : 1))].find((when) => job.wordsAt(of, part, when).includes(words)) ?? moment
  }
  const factId = new Map(job.FACTS.map(({ id }) => [id, mint()]))
  const versions: Performed['versions'] = {}
  const cuts: Performed['cuts'] = {}

  for (const one of job.EARLIER)
    then(
      one.until,
      touch(one.page, (doc) => {
        const sectionId = partId(one.page, one.part)
        if (one.english) {
          const [translation] = translationsOf(doc)
          const said = translation!.sections[sectionId] ?? ''
          return withTranslations(doc, setTranslationSection(translationsOf(doc), translation!.id, sectionId, one.was ? said.replace(say(one.was), () => say(one.now)) : say(one.now), bodyOf(one.page, one.part)))
        }
        const before = bodyOf(one.page, one.part)
        // Words that were not there go in where they stand once everything of that hour is said.
        const start = one.was ? before.indexOf(say(one.was)) : say(job.wordsAt(job.PAGES.find(({ id }) => id === one.page)!, one.part, one.until)).indexOf(say(one.now))
        if (start < 0) throw new Error(`${one.page} › ${one.part} did not say it: ${one.was}`)
        return changePage(doc, { id: doc.id, texts: [{ kind: 'words', path: ['sections', { id: sectionId }, 'body'], sectionId, before, places: [[{ start, end: start + say(one.was).length, replacement: say(one.now) }]] }] }).held
      }),
    )

  for (const { material, passage, to } of job.LINKS)
    then(once(WRITTEN, to), (now) => {
      const item = materials.get(material)!
      const start = item.body.indexOf(say(passage))
      const { sectionId, ...on } = placeOf(to)
      // Read with the project's materials and kept without them, as an act on a page is (`projectMaterials.ts`).
      change(to.page, (doc) => {
        const { materials: _read, ...kept } = addMaterialPassageLink({ ...doc, materials: [item] }, item.id, start, start + say(passage).length, sectionId, on.start, on.end, { linkId: mint(), materialAnchorId: mint(), manuscriptAnchorId: mint(), now })
        return kept
      })
    })

  for (const one of job.FACTS) {
    const id = factId.get(one.id)!
    one.wordings.forEach(({ language, words, since }, index) =>
      then(since, (now) => {
        if (index > 0) return void (project = changeFact(project, id, (fact) => sayFact(fact, language, say(words), { id: mint(), now })))
        let fact = newFact(say(words), language, { id, now, wordingId: mint() })
        fact = setFactField(setFactField(setFactField(setFactField(fact, 'name', one.name), 'condition', one.condition ?? ''), 'source', one.source), 'why', one.why ?? '')
        const proof = one.proof && materials.get(one.proof.material)!
        const from = proof ? proof.body.indexOf(say(one.proof!.passage)) : -1
        const range = proof && from >= 0 && captureDurableTextRange(proof.body, from, from + say(one.proof!.passage).length, mint())
        if (range) fact = { ...fact, proof: { ...range, materialId: proof.id } }
        project = addFact(project, fact)
        for (const place of one.linked ?? []) change(place.page, (doc) => linkToFact(doc, placeOf(place), id, { id: mint(), now }))
      }),
    )
    // Settled last: a fact said again since is settled as it is now.
    if (one.state) then({ day: Math.max(one.on!, one.wordings.at(-1)!.since.day), hour: '23:00' }, (now) => void (project = changeFact(project, id, (fact) => settleFact(fact, one.state, { by: one.settledBy, on: day(one.on!), now }))))
  }

  for (const { page, part, at: moment } of job.CUTS)
    then(
      moment,
      touch(page, (doc, now) => {
        const section = doc.sections.find(({ id }) => id === partId(page, part.id))!
        cuts[doc.id] = [makeCut(doc.id, section, now, doc.sections.indexOf(section)), ...(cuts[doc.id] ?? [])]
        return removeSectionAndItsRecords(doc, section.id)
      }),
    )

  for (const { on, words, at: moment, by, asks, replies = [], settled } of job.COMMENTS) {
    const id = mint()
    then(
      moment,
      touch(on.page, (doc, now) => {
        const { sectionId, start, end } = placeOf(on)
        const said = addRangeComment(doc, sectionId, start, end, say(words), { commentId: id, anchorId: mint(), now, ...(by && { author: person(by) }) })
        return asks ? withQuestion(said, id, { for: { name: asks.of }, by: day(asks.by), holds: asks.holds.map(pageId) }) : said
      }),
    )
    for (const reply of replies) then(reply.at, touch(on.page, (doc, now) => addCommentReply(doc, id, say(reply.words), { replyId: mint(), now, ...(reply.by && { author: person(reply.by) }) })))
    if (settled) then(replies.at(-1)?.at ?? moment, touch(on.page, (doc, now) => resolveRangeComment(doc, id, now)))
  }

  for (const { page, parts: some, said, by, at: moment, note } of job.ANSWERS)
    then(
      moment,
      touch(page, (doc, now) =>
        withAnswer(doc, { said, on: some ? { sectionIds: some.map((part) => partId(page, part)) } : { page: true }, ...(note && { note: say(note) }), format: formatOf(page) }, { commentId: mint(), anchorId: mint(), now, author: person(by) }),
      ),
    )

  for (const page of job.PAGES) {
    if (!job.isOut(page, birth)) continue
    then(
      { day: page.day!, hour: page.hour },
      touch(page.id, (doc, now) => {
        const format = formatOf(page.id)
        if (format.stages) return withStageChosen(setPostStage(doc, format.stages.find(({ out }) => out)!.id, format.stages), format.stages)
        const went = setGoneOut(doc, format, day(page.day!))
        if (!goneOut(went, format)) return doc
        versions[doc.id] = [{ ...makeVersion(went, now, outWords(went, dayWordsIn(null, project)), versions[doc.id]?.[0]?.id), id: `${WENT}${mint()}` }, ...(versions[doc.id] ?? [])]
        return went
      }),
    )
  }

  for (const { page, at: moment, why, words, over } of job.REFUSALS)
    then(over ?? moment, () => {
      const label = (part: string) => {
        const { role, title } = job.PAGES.find(({ id }) => id === page)!.parts.find(({ id }) => id === part)!
        return formatOf(page).structureTemplate.find((slot) => slot.role === role)?.label ?? title
      }
      project = withRefusal(project, pageId(page), { at: at(moment), why: say(why), words: words.map((one) => ({ label: label(one.part), words: say(one.words) })), ...(over && { over: at(over) }) })
    })

  // The folder's files were not made: what is kept of one is what went, and by which names (`jobFiles.ts`).
  then(job.HANDED_OVER.at, (now) => {
    const { for: who, items, pages: some } = job.HANDED_OVER
    const sources = some.map((page): OutSource => ({ typed: pages.get(page)!, shown: pages.get(page)!, format: formatOf(page) }))
    const names = keysOf(outGroups(project, sources, 'en'))
    const over = { id: mint(), at: now, for: who, items: [...items], language: 'en', only: some.map(pageId) }
    project = withNamesOut(withHandOver(project, over, sources.map((source) => stateOf(source, languageOfSource(project, source, 'en'), names))), KEYS, names)
  })

  for (const { on, ends, then: after } of job.UNTILS)
    then(
      job.LIST_KEEPS,
      touch(on.page, (doc, now) => {
        const { sectionId, ...where } = placeOf(on)
        return changePage(doc, passageUntil(doc, sectionId, where, { now: say(on.words), words: say(after), ends: endsOf(day(ends.day), ends.hour), id: mint(), at: now })).held
      }),
    )

  const inOrder = acts.map((one, index) => ({ ...one, index })).sort((a, b) => (a.at === b.at ? a.index - b.index : a.at < b.at ? -1 : 1))
  for (const { act, at: moment } of inOrder) act(moment)

  /* ---- what the last look over them left ----------------------------------------------------------- */
  const takes = new Map<string, DocTakes>()
  for (const { page, part, words, name = '', note = '' } of job.TAKES) {
    const section = pages.get(page)!.sections.find(({ id }) => id === partId(page, part))!
    // Each was the line once, and was kept when the next was written over it.
    const filed = addTakeForSection(takes.get(page) ?? emptyTakes(), { ...section, body: say(words) }, { now: at(OTHER_WAYS), mint })
    takes.set(page, ensureAnchor(labelTake(filed, filed.takes.at(-1)!.id, { name, note: say(note) }), section, mint).next)
  }
  for (const page of job.PAGES) {
    const { stages } = formatOf(page.id)
    if (page.state) change(page.id, (doc) => withStatus(doc, page.state!))
    if (page.stage && stages && !job.isOut(page, birth)) change(page.id, (doc) => withStageChosen(setPostStage(doc, page.stage!, stages), stages))
  }
  for (const { page, part, fact } of job.SAYS_IT_ON_PURPOSE)
    for (const place of factsOnPage(pages.get(page)!, factsOf(project)))
      if (place.old && place.fact.id === factId.get(fact) && place.text.sectionId === partId(page, part)) change(page, (doc) => ignorePlace(doc, place.fact.id, shownAt(place)))
  for (const [page, why] of Object.entries(job.SET_ASIDE)) project = withDocumentReason(withDocumentSetAside(project, pageId(page), true, null), pageId(page), say(why))
  for (const [offset, note] of Object.entries(job.DAY_NOTES)) project = withDayNote(project, day(Number(offset)), say(note))

  return {
    project: { ...project, updatedAt: now },
    documents: job.PAGES.map(({ id }) => pages.get(id)!),
    versions,
    cuts,
    takes: Object.fromEntries([...takes].map(([page, held]) => [pageId(page), held])),
    files,
    pages: new Map([...[...pages].map(([name, { id }]) => [name, id] as const), ...parts]),
  }
}

const person = (name: string) => ({ id: name, name })

/** A part's English as it was first. */
const englishFirst = (page: string, part: string, english: string): string =>
  job.EARLIER.filter((one) => one.english && one.page === page && one.part === part).reduce((words, one) => words.replace(one.now, () => one.was), english)

/** The project performed and kept, and the page it opens on. What failed half way is not there. */
export async function makeCampaignTutorial(documents: DocumentRepository, projects: ProjectRepository, store: StudioStorage, now: string): Promise<{ projectId: string; documentId: string }> {
  const [done, { importKtbIntoLibrary, KATIB_APP_VERSION, KTB_FORMAT_VERSION }] = await Promise.all([performCampaign(now), import('@/shared/persistence/ktbArchive')])
  const { project, documents: pages, versions, cuts, takes, files } = done
  const base64 = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text)))
  const bundle: KtbBundle = {
    ktbFormatVersion: KTB_FORMAT_VERSION,
    app: 'katib-studio',
    appVersion: KATIB_APP_VERSION,
    project,
    projects: [project],
    documents: pages,
    materials: [],
    versions,
    cuts,
    takes,
    materialFiles: Object.fromEntries(files.map(({ key, type, text }) => [key, { type, data: base64(text) }])),
  }
  try {
    const { projectIds } = await importKtbIntoLibrary(JSON.stringify(bundle), documents, { projectRepository: projects, store })
    const made = (await projects.list()).find(({ id }) => id === projectIds[0])!
    return { projectId: made.id, documentId: made.documentIds[pages.findIndex(({ id }) => id === done.pages.get(job.OPENS_ON))]! }
  } catch (error) {
    await Promise.all(files.map(({ key }) => store.materialFiles.delete(key))).catch(() => undefined)
    throw error
  }
}
