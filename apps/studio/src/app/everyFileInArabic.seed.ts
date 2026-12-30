/**
 * A PROJECT OF ANY TYPE WITH EVERY PLACE FOR WORDS FILLED (ADR 0243, "What holds it"): a page of every
 * Format the type can hold, every part of its structure written, and each record that has a file of its own.
 *
 * `written` says whose words they are. In Arabic there is no Latin letter in any of them, so whatever Latin a
 * file has is the studio's. In Latin letters every word begins with Q, so the writer's words are told from the
 * studio's in one look. A name the writer types is long enough that a file name made of it has to be cut.
 */
import { createDocument, roleWordIn, type Brief, type DocTakes, type Format, type MaterialItem, type Project, type StudioDocument } from '@katib/core'
import { arrivedTypes, deliverablesProfileFor, findFormat, listFormats, type BriefProfile, type ProjectType } from '@katib/packs'

export type Written = 'ar' | 'latin'
const NOW = '2026-12-20T09:00:00.000Z'

const LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'

export const WORDS = {
  ar: {
    name: 'مقياس النهر الذي أغرق المدينة',
    long: 'مقياس النهر الذي أغرق المدينة كلها في ليلة واحدة من صيف بعيد ولم يصدق أحد من أهلها ما قيل عنه بعد ذلك بأعوام طويلة',
    person: 'مها الطيب',
    lines: ['لم يخبر أحد أهل البلدة. كتب المهندس أن النهر ارتفع مقدار الثلث، ثم رحل.', 'عادوا في مايو، وكان الباب الأزرق مغلقًا، ولم يسألهم أحد عن السبب.'],
    quote: 'النهر ارتفع مقدار الثلث',
    said: 'الباب الأزرق',
    other: 'المحمصة الصغيرة',
  },
  latin: {
    name: 'Qalam Qasr Qamar',
    long: 'Qalam Qasr Qamar Qahwa Qitar Qarib Qadim Qalam Qasr Qamar Qahwa Qitar Qarib Qadim Qalam Qasr Qamar Qahwa Qitar Qarib Qadim',
    person: 'Qasim Qadi',
    lines: ['Qadim Qalam Qitar. Qasr Qahwa Qamar Qarib Qadi, Qitar Qalam.', 'Qahwa Qarib, Qasr Qadim Qamar, Qalam Qitar Qahwa.'],
    quote: 'Qasr Qahwa Qamar Qarib',
    said: 'Qasr Qadim',
    other: 'Qahwa Qitar',
  },
} as const

/** The Formats a project of this type can hold: what it starts with, what it adds and what is cut from those. */
export function formatsOf(type: ProjectType): Format[] {
  const held = new Set<string>()
  const add = (id: string | undefined) => {
    const format = id === undefined || held.has(id) ? undefined : findFormat(id)
    if (!format) return
    held.add(format.id)
    format.repurposeTargets.forEach(add)
  }
  type.documents.forEach(({ formatId }) => add(formatId))
  type.standaloneFormatIds?.forEach(add)
  arrivedTypes().find((data) => data.type.id === type.id)?.formats.forEach(({ id }) => add(id))
  return listFormats().filter(({ id }) => held.has(id))
}

const place = (text: string, quote: string) => {
  const start = text.indexOf(quote)
  const end = start + quote.length
  return { start, end, quote, prefix: text.slice(Math.max(0, start - 32), start), suffix: text.slice(end, end + 32), state: 'attached' as const }
}

export function projectOf(type: ProjectType, written: Written, { long = false } = {}): { project: Project; documents: StudioDocument[]; takes: (id: string) => DocTakes; brief: (profile: BriefProfile | null | undefined) => Brief } {
  const w = WORDS[written]
  const [one, two] = w.lines
  const into = written === 'ar' ? 'latin' : 'ar'
  const material: MaterialItem = { id: 'letter', title: w.other, sources: [{ id: 'src-1', text: w.name }, { id: 'src-2', text: w.person }], body: one }
  const marks = deliverablesProfileFor(type.deliverablesProfileId)
  const by = { id: 'maya', name: w.person }

  const documents = formatsOf(type).flatMap((format, at): StudioDocument[] => {
    const id = format.id.replace(/\W/g, '-')
    const page = createDocument(format, { id, title: long ? w.long : `${w.name} ${written === 'ar' ? LETTERS[at % LETTERS.length] : `Q${'q'.repeat(at + 1)}`}`, now: NOW })
    const roles = format.structureTemplate.length > 0 ? format.structureTemplate : [{ role: '', label: '', labels: undefined }]
    const sections = roles.map(({ role, label, labels }, n) => ({
      id: `${id}-${n}`,
      ...(role && { role }),
      // In a project of theirs the part has that language's own name, or the studio's, still on it and to be
      // said in the folder's; a part with neither is one the writer names.
      title: written === 'latin' || labels?.ar ? label : roleWordIn(format, role, 'ar') || w.other,
      body: n === 0 ? `${one}\n\n${two}` : two,
      handoffNote: one,
      notes: two,
      threads: [w.said],
      reel: true,
      soundCue: w.said,
      mustSay: w.other,
      plannedSeconds: 20,
      cutAt: n * 60,
      ...(n === 0 ? { 'need:n1': { id: 'n1', ...place(one, w.quote), on: '2026-12-20', reason: two } } : {}),
    }))
    const first = sections[0]!
    const second = sections[1] ?? first
    const anchor = (key: string, quote: string) => ({ id: key, sectionId: first.id, ...place(first.body, quote) })
    const own = {
      ...page,
      projectId: 'job',
      sections: [...sections, { id: `${id}-own`, title: w.name, body: two, cutAt: roles.length * 60 }],
      brief: { fields: {} },
      day: `2027-03-${String((at % 27) + 1).padStart(2, '0')}`,
      hour: '19:30',
      makes: w.person,
      goesTo: w.person,
      ...(at % 3 === 0 ? { pinned: true } : {}),
      guestIds: ['format-podcast-guest'],
      materials: [material, { ...material, id: 'counted', title: w.said }],
      links: [{ id: 'whole', materialId: 'letter', sectionId: second.id, createdAt: NOW }],
      passageLinks: [{ id: 'quoted', exact: true, createdAt: NOW, material: { id: 'quoted-m', materialId: 'letter', ...place(one, w.quote) }, manuscript: anchor('quoted-s', w.quote), 'translation:en': WORDS[into].quote, 'attested:en': { words: WORDS[into].quote, of: w.quote, by: w.person, on: NOW } }],
      promises: [{ id: 'open', setupSectionId: first.id, setupText: w.said, createdAt: NOW }],
      motifs: [{ id: 'motif', phrase: w.said, createdAt: NOW }],
      heldBeats: [{ id: 'beat', sectionId: first.id, durationSeconds: 5, intention: two, createdAt: NOW }],
      comments: [
        { id: 'comment', anchor: anchor('comment-a', w.quote), body: two, state: 'open', createdAt: NOW, updatedAt: NOW, author: by, replies: [{ id: 'reply', body: one, createdAt: NOW, updatedAt: NOW, author: by }] },
        { id: 'settled', anchor: anchor('settled-a', w.quote), body: one, state: 'resolved', createdAt: NOW, updatedAt: NOW, author: by },
      ],
      constraints: [{ id: 'say-instead', rules: [{ avoid: [w.said], instead: w.other, reason: two }] }],
      packaging: {
        titles: [{ id: 't1', text: w.name }, { id: 't2', text: w.other, test: true }], primaryTitleId: 't1',
        thumbnailTexts: [{ id: 'w1', text: w.said }, { id: 'w2', text: w.other }], primaryThumbnailTextId: 'w1',
        description: two, tags: `${w.said}, ${w.other}`, pinnedComment: one,
      },
      deliverables: {
        shots: [
          ...(marks?.footageTypes ?? []).map((kind, n) => ({ id: `shot-${n}`, anchor: anchor(`shot-${n}-a`, w.quote), visual: two, footageType: kind.id, source: w.name, notes: one, createdAt: NOW, speaker: w.person, delivery: marks?.deliveryMarks?.[n]?.id })),
          { id: 'shot-lost', anchor: { ...anchor('shot-lost-a', w.quote), state: 'detached' }, visual: two, footageType: '', source: '', notes: '', createdAt: NOW },
        ],
        screenNotes: (marks?.screenNotes ?? []).map(({ kind }) => ({ id: kind, kind, anchor: anchor(`${kind}-a`, w.quote), primary: w.person, secondary: w.other, quoteText: w.quote, createdAt: NOW })),
        terms: [{ id: 'term', term: w.said, respelling: w.other, anchor: anchor('term-a', w.quote) }],
        shorts: { [first.id]: { title: w.name, hook: two, coverLine: w.said, caption: one } },
        teaser: { picture: two, caption: one },
        doNotTranslate: [{ id: 'dnt', anchor: anchor('dnt-a', w.quote), createdAt: NOW }],
      },
      translations: [{ id: 'into', language: into === 'ar' ? 'Arabic' : 'English', code: into === 'ar' ? 'ar' : 'en', sections: Object.fromEntries(sections.map((section) => [section.id, WORDS[into].lines[1]])) }],
      translatorNotes: { [first.id]: two },
    }
    return [own as unknown as StudioDocument]
  })
  const creator = documents.find(({ formatId }) => formatId === 'format.creator')
  const posts = documents.filter(({ formatId }) => /tiktok|instagram-stories/.test(formatId))
  if (creator && posts[0]) Object.assign(posts[0], { creator: creator.id })

  const project = {
    id: 'job', title: long ? w.long : w.name, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [{ ...material, id: 'shared' }],
    metadata: { projectTypeId: type.id, language: [written === 'ar' ? 'ar' : 'en'], lexicon: [{ word: w.said, aliases: [w.other], note: two }], timeZone: 'Asia/Riyadh', dayNotes: { '2027-03-04': w.said } },
  } as unknown as Project
  return {
    project,
    documents,
    takes: (id) => ({
      anchors: [{ id: 'anchor', sectionId: documents.find((page) => page.id === id)?.sections[0]?.id ?? '', text: one, currentId: null }],
      takes: [{ id: 'take-1', anchorId: 'anchor', text: two, preview: two, name: w.said, note: one, createdAt: NOW, state: 'kept' }],
    }) as unknown as DocTakes,
    brief: (profile) => ({ fields: Object.fromEntries((profile?.fields ?? []).map((field) => [field.id, field.choices?.[0]?.id ?? two])) }),
  }
}
