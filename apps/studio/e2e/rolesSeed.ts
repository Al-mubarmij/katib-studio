/**
 * The projects the checks of what a role may do read (ADR 0236 §1.8), in English and in Arabic: a
 * video with something of everything a writer can put in one, so that every surface has its controls
 * to try, and a campaign, for the surfaces only a campaign has. The walk that measures Arabic fills them with
 * words of its own (`arabicSeed.ts`). Not a `.spec` file.
 */
import { askAboutFact, type Fact } from '@katib/core/projectFacts'
import type { DocTakes, MaterialItem, MaterialPassageLink, StudioDocument } from '@katib/core'
import { canvasSchema, PARAGRAPH_BREAK } from '@katib/core/canvasSchema'
import { buildProjectSeed } from '@katib/core/sharedProject'

export type RolesLanguage = 'en' | 'ar'

const NOW = '2026-12-20T09:00:00.000Z'

export const ROLES = {
  en: {
    project: 'The river gauge',
    script: 'Script',
    short: 'A short',
    deleted: 'An old draft',
    campaign: 'The spring launch',
    sections: ['The flood', 'After the water', 'Thanks'],
    bodies: [
      'Nobody told the town. In 1946 Wad Madani lost 3,200 homes.\n\nHe wrote: “The river rose by a third.” Then he left the blue door open.',
      'They came back in May. Nobody asked them why, and the blue door was shut.\n\nWe heard nothing until morning.',
      'This part is brought to you by a friend. The blue door again.',
    ],
    quote: 'The river rose by a third',
    source: 'The river rose by a third. Nobody wrote it down.',
    name: 'Wad Madani',
    claim: 'lost 3,200 homes',
    phrase: 'blue door',
    said: 'They came back in May',
    line: 'We heard nothing until morning',
    keyword: 'water',
    comment: 'Who said this?',
    reply: 'The engineer did.',
    translated: 'لم يخبر أحد أهل البلدة.\n\nكتب ثم رحل.',
    into: { language: 'Arabic', code: 'ar', quote: 'ارتفع النهر مقدار الثلث' },
    kept: 'A sentence worth keeping',
    message: 'One message',
    emails: ['The first email', 'The second email'],
    ad: 'The ad',
  },
  ar: {
    project: 'مقياس النهر',
    script: 'النص',
    short: 'مقطع قصير',
    deleted: 'مسودة قديمة',
    campaign: 'إطلاق الربيع',
    sections: ['الفيضان', 'بعد الماء', 'شكر'],
    bodies: [
      'لم يخبر أحد أهل البلدة. في 1946 خسرت ود مدني نحو 3,200 بيت.\n\nكتب: «ارتفع النهر مقدار الثلث.» ثم رحل وترك الباب الأزرق مفتوحا.',
      'عادوا في مايو. لم يسألهم أحد عن السبب، وكان الباب الأزرق مغلقا.\n\nلم نسمع شيئا قبل الصباح.',
      'هذا الجزء برعاية صديق. الباب الأزرق مرة أخرى.',
    ],
    quote: 'ارتفع النهر مقدار الثلث',
    source: 'ارتفع النهر مقدار الثلث. ولم يكتب ذلك أحد.',
    name: 'ود مدني',
    claim: 'نحو 3,200 بيت',
    phrase: 'الباب الأزرق',
    said: 'عادوا في مايو',
    line: 'لم نسمع شيئا قبل الصباح',
    keyword: 'الماء',
    comment: 'من قال هذا؟',
    reply: 'قاله المهندس.',
    translated: 'Nobody told the town.\n\nHe wrote, then he left.',
    into: { language: 'English', code: 'en', quote: 'The river rose by a third' },
    kept: 'جملة تستحق أن تبقى',
    message: 'رسالة واحدة',
    emails: ['الرسالة الأولى', 'الرسالة الثانية'],
    ad: 'الإعلان',
  },
} as const

/** What the two projects say: `ROLES`, or words of a check's own. */
export interface SeedWords extends Record<'project' | 'script' | 'short' | 'deleted' | 'campaign' | 'quote' | 'source' | 'name' | 'claim' | 'phrase' | 'said' | 'line' | 'keyword' | 'comment' | 'reply' | 'translated' | 'kept' | 'message' | 'ad', string> {
  sections: readonly [string, string, string]
  bodies: readonly [string, string, string]
  emails: readonly [string, string]
  into: { language: string; code: string; quote: string }
  /** The people, in Latin letters where a check gives none. */
  people?: Record<'writer' | 'attested' | 'speaker' | 'asked', string>
  alias?: string
  /** On the short's cover and under it: empty where a check gives none. */
  cover?: { line: string; caption: string }
}

const PEOPLE = { writer: 'maya', attested: 'Sara Adel', speaker: 'Mona Aziz', asked: 'Lina' }

/** Where `words` stand in `text`. */
function place(text: string, words: string) {
  const start = text.indexOf(words)
  if (start < 0) throw new Error(`not in the seed: ${words}`)
  const end = start + words.length
  return { start, end, quote: words, prefix: text.slice(Math.max(0, start - 32), start), suffix: text.slice(end, end + 32), state: 'attached' as const }
}

export const manuscript = (document: StudioDocument): unknown => {
  const s = canvasSchema
  const text = (words: string) => (words ? [s.text(words)] : [])
  return s
    .node('doc', null, [
      s.node('title', null, text(document.title)),
      ...document.sections.map((section) =>
        s.node('section', { id: section.id, role: section.role ?? '' }, [
          s.node('heading', null, text(section.title)),
          ...section.body.split(PARAGRAPH_BREAK).map((paragraph) => s.node('paragraph', null, text(paragraph))),
        ]),
      ),
    ])
    .toJSON()
}

const document = (id: string, projectId: string, title: string, formatId: string, more: Partial<StudioDocument>): StudioDocument => ({
  id, projectId, title, formatId, status: 'draft', sections: [], notes: '', materials: [], createdAt: NOW, updatedAt: NOW, ...more,
})

/** A video: one script with a record of every kind on it, one short, and a deleted document. */
export function videoSeed(language: RolesLanguage, words: SeedWords = ROLES[language]): unknown {
  const people = words.people ?? PEOPLE
  const WRITER = { id: 'user-maya', name: people.writer }
  const [first, second, last] = words.bodies
  const at = (id: string, sectionId: string, quote: string) => ({ id, sectionId, ...place(sectionId === 's1' ? first : second, quote) })
  const material = { id: 'letter', title: words.quote, sources: [{ id: 'src-1', text: 'https://example.com/a' }, { id: 'src-2', text: 'https://example.com/b' }], body: words.source, kind: 'report' } as MaterialItem
  const { code } = words.into
  const packaging = {
    titles: ['t1', 't2', 't3', 't4'].map((id, index) => ({ id, text: words.bodies[index % 3]!.slice(0, 18 + index), ...(index === 1 ? { test: true as const } : {}) })),
    primaryTitleId: 't1',
    thumbnailTexts: ['w1', 'w2', 'w3', 'w4'].map((id, index) => ({ id, text: words.sections[index % 3]! })),
    primaryThumbnailTextId: 'w1',
    description: second, tags: words.keyword, pinnedComment: words.kept,
  }
  const script = document('doc-script', 'project-roles', words.script, 'format.long-video', {
    sections: [
      { id: 's1', title: words.sections[0], body: first, role: 'hook', threads: [words.keyword], reel: true, 'need:n1': { id: 'n1', ...place(first, words.claim), on: '2026-12-20', reason: words.comment } },
      { id: 's2', title: words.sections[1], body: second, threads: [words.keyword], intention: words.line, obstacle: words.said, read: { seconds: 30, words: 12, on: '2026-12-20', mark: 1, by: WRITER } },
      { id: 's3', title: words.sections[2], body: last, role: 'sponsor' },
    ],
    target: { minutes: 4 },
    materials: [material, { id: 'second', title: words.said, sources: [], body: words.line }],
    links: [{ id: 'whole', materialId: 'second', sectionId: 's2', createdAt: NOW }],
    passageLinks: [
      {
        id: 'quoted', exact: true, createdAt: NOW,
        material: { id: 'quoted-m', materialId: 'letter', ...place(words.source, words.quote) },
        manuscript: at('quoted-s', 's1', words.quote),
        [`translation:${code}`]: words.into.quote,
        [`attested:${code}`]: { words: words.into.quote, of: words.quote, by: people.attested, on: NOW },
      } as MaterialPassageLink,
      {
        id: 'lost', createdAt: NOW,
        material: { id: 'lost-m', materialId: 'letter', ...place(words.source, words.quote) },
        manuscript: { ...at('lost-s', 's2', words.said), state: 'detached' as const },
      },
    ],
    markedPassages: [{ id: 'marked', material: { id: 'marked-m', materialId: 'letter', ...place(words.source, words.quote) }, keywords: [words.keyword], createdAt: NOW }],
    promises: [
      { id: 'kept', setupSectionId: 's1', setupText: words.name, payoffSectionId: 's2', createdAt: NOW },
      { id: 'open', setupSectionId: 's1', setupText: words.phrase, createdAt: NOW },
    ],
    motifs: [{ id: 'motif', phrase: words.phrase, restSeconds: 600, createdAt: NOW }],
    heldBeats: [{ id: 'beat', sectionId: 's1', durationSeconds: 5, intention: words.line, createdAt: NOW }, { id: 'beat-2', sectionId: 's1', durationSeconds: 3, createdAt: NOW }],
    breathMarks: [{ id: 'breath', sectionId: 's1', position: first.indexOf(' ') }],
    comments: [
      { id: 'comment', anchor: at('comment-a', 's1', words.name), body: words.comment, state: 'open', createdAt: NOW, updatedAt: NOW, author: WRITER, replies: [{ id: 'reply', body: words.reply, createdAt: NOW, updatedAt: NOW, author: WRITER }] },
      { id: 'settled', anchor: at('settled-a', 's2', words.said), body: words.reply, state: 'resolved', createdAt: NOW, updatedAt: NOW, author: WRITER },
    ],
    spark: { text: words.kept, writtenAt: NOW },
    worries: [{ id: 'worry', text: words.comment, parkedAt: NOW }],
    obviousTakes: [words.said],
    constraints: [{ id: 'sentence-cap', number: 4 }, { id: 'avoid', words: [words.keyword] }],
    packaging,
    deliverables: {
      shots: [
        { id: 'shot-1', anchor: at('shot-1-a', 's1', words.claim), visual: words.said, footageType: '', source: '', notes: '', createdAt: NOW, speaker: people.speaker, delivery: 'to-camera' },
        { id: 'shot-2', anchor: at('shot-2-a', 's2', words.said), visual: '', footageType: '', source: '', notes: words.line, createdAt: NOW },
      ],
      screenNotes: [
        { id: 'third', kind: 'lower-third', anchor: at('third-a', 's1', words.name), primary: words.name, secondary: words.said, createdAt: NOW },
        { id: 'card', kind: 'quote-card', anchor: at('card-a', 's1', words.quote), primary: people.speaker, secondary: '', quoteText: words.said, createdAt: NOW },
      ],
      terms: [
        { id: 'said', term: words.name, respelling: 'wad MED-a-nee', anchor: at('said-a', 's1', words.name) },
        { id: 'loose', term: words.keyword, respelling: '' },
      ],
      shorts: { s1: { title: words.sections[0], hook: words.said, coverLine: words.cover?.line ?? '', caption: words.cover?.caption ?? '' } },
      teaser: { picture: words.said, caption: words.line },
      doNotTranslate: [{ id: 'dnt', anchor: at('dnt-a', 's1', words.name), createdAt: NOW }],
    } as unknown as StudioDocument['deliverables'],
    translations: [{ id: 'into', ...{ language: words.into.language, code }, sections: { s1: words.translated } }],
    translatorNotes: { s1: words.kept },
  })
  const short = document('doc-short', 'project-roles', words.short, 'format.short-video', {
    sections: [{ id: 'short-1', title: words.sections[0], body: first }],
    ancestry: { kind: 'short', sourceDocumentId: 'doc-script', sourceTitle: words.script, sourceSectionId: 's1', promotedAt: NOW },
  })
  const deleted = document('doc-deleted', 'project-roles', words.deleted, 'format.short-video', { sections: [{ id: 'deleted-1', title: words.sections[1], body: second }] })
  const takes: DocTakes = {
    anchors: [{ id: 'anchor', sectionId: 's1', text: `${words.sections[0]} ${first}`, currentId: null }],
    takes: [
      { id: 'take-1', anchorId: 'anchor', text: second, preview: second.slice(0, 60), name: words.kept, note: '', createdAt: NOW, state: 'kept' },
      { id: 'take-2', anchorId: 'anchor', text: last, preview: last.slice(0, 60), name: '', note: '', createdAt: NOW, state: 'cut' },
    ],
  }
  const cut = { id: 'cut', docId: 'doc-script', section: { id: 'gone', title: words.deleted, body: words.kept }, title: words.deleted, preview: words.kept, cutAt: NOW, atIndex: 1 }
  const version = (id: string, label: string, body: string, day: string) => ({
    id, docId: 'doc-script', label, createdAt: day, wordCount: 12, note: '', snapshot: { ...script, sections: script.sections.map((section, index) => (index === 0 ? { ...section, body } : section)), comments: [] },
  })
  const project = {
    id: 'project-roles', title: words.project, createdAt: NOW, updatedAt: NOW, documentIds: ['doc-script', 'doc-short'], sharedMaterials: [],
    metadata: {
      projectTypeId: 'project.long-video',
      language: [language],
      lexicon: [{ id: 'term-1', word: words.name, note: words.reply, aliases: ['Medani', ...(words.alias ? [words.alias] : [])] }, { id: 'term-2', word: people.speaker }],
      brief: { fields: { 'key-message': words.kept, audience: words.said, 'call-to-action': words.line, angle: words.comment } },
    },
  }
  return buildProjectSeed(
    {
      project, documents: [script, short], takes: { 'doc-script': takes }, cuts: { 'doc-script': [cut] },
      savedLines: [{ id: 'saved', text: words.line, docId: 'doc-script', docTitle: words.script, sectionId: 's2', sectionTitle: words.sections[1], savedAt: NOW }],
      deletedDocuments: [{ document: deleted, deletedAt: NOW }],
      versions: { 'doc-script': [version('v2', words.kept, second, '2026-12-19T09:00:00.000Z'), version('v1', words.deleted, last, '2026-12-18T09:00:00.000Z')] as never },
    },
    manuscript,
  )
}

/** A campaign: a message, two emails in a sequence, an ad and a landing page. */
export function campaignSeed(language: RolesLanguage, words: SeedWords = ROLES[language]): unknown {
  const people = words.people ?? PEOPLE
  const WRITER = { id: 'user-maya', name: people.writer }
  const sections = (id: string, roles: readonly string[] = []) => words.bodies.map((body, index) => ({ id: `${id}-${index + 1}`, title: words.sections[index]!, body, ...(roles[index] ? { role: roles[index] } : {}) }))
  const of = (id: string, title: string, formatId: string, more: Partial<StudioDocument> = {}) => document(id, 'project-campaign', title, formatId, { sections: sections(id), ...more })
  const documents = [
    of('message', words.message, 'format.message', { beatSheet: [], scaffoldSheets: {}, constraints: [] }),
    of('email-1', words.emails[0], 'format.newsletter', { sequenceStep: { gapDays: 0, reason: words.said } }),
    of('email-2', words.emails[1], 'format.newsletter', { sequenceStep: { gapDays: 3, reason: words.line } }),
    of('ad', words.ad, 'format.google-search-ad', { sections: sections('ad', ['headline', 'headline', 'description']) }),
  ]
  const project = {
    id: 'project-campaign', title: words.campaign, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    // One settled that the pages still say as it was, and one nobody has ruled on (C9-6).
    facts: [
      { id: 'homes', createdAt: NOW, name: words.name, state: 'settled', settledBy: 'maya', on: '2026-01-02', condition: words.line, 'wording:was': { language, words: words.claim, at: NOW }, 'wording:now': { language, words: words.kept, at: '2026-02-01T00:00:00.000Z' } },
      askAboutFact({ id: 'door', createdAt: NOW, 'wording:door': { language, words: words.phrase, at: NOW } }, { for: { name: people.asked } }, { id: 'asked', now: NOW, author: WRITER }),
    ] satisfies Fact[],
    metadata: {
      projectTypeId: 'project.campaign', language: [language],
      brief: { fields: { mandatories: `${words.phrase}\n${words.said}`, objective: 'acquire', 'key-message': words.kept, audience: words.said, 'market-sophistication': 'plain-claim', 'read-back': words.line } },
      liveDocument: { liveId: 'message', setAsideIds: ['ad'], reasons: { ad: words.comment } },
      constraints: [{ id: 'say-instead', rules: [{ avoid: [words.keyword], instead: words.said, reason: words.comment }] }],
    },
  }
  return buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] }, manuscript)
}
