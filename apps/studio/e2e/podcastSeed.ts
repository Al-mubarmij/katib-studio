/**
 * A show with something in every place a show has one (ADR 0238), in English and in Arabic, for
 * the podcast's checks. They write its records, as a project from another device would arrive;
 * `podcastDeskWalk.ts` makes one from New project. Not a `.spec` file.
 */
import { expect, type Page } from '@playwright/test'
import { addMaterialPassageLink, setSequenceStep, setTargetMinutes, type StudioDocument } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export type ShowLanguage = 'en' | 'ar'
export const LANGUAGES = ['en', 'ar'] as const
const NOW = '2026-12-20T09:00:00.000Z'

export const SHOW = {
  en: {
    show: 'Bread and Salt',
    promise: 'People who cook for a living, on the work nobody at the table sees.',
    interview: 'The baker who stopped selling bread',
    solo: 'What an oven costs',
    guest: 'Salma Osman',
    ideas: ['The night shift', 'Who owns a recipe'],
    questions: ['How they started', 'Money'],
    parts: ['Intro', 'The first oven', 'The night she closed', 'Break', 'Outro'],
    words: ['Today, a baker who has not sold a loaf in two years.', 'Ask her about the oven.', 'She closed on a Friday.', 'After the break, the letter.', 'Thank you for listening.'],
    template: ['Intro', 'The episode', 'Outro', 'For the guest'],
    topic: 'Topic',
  },
  ar: {
    show: 'خبز وملح',
    promise: 'طباخون يحكون عن العمل الذي لا يراه من يجلس إلى المائدة.',
    interview: 'الخبازة التي توقفت عن البيع',
    solo: 'كم يكلف الفرن',
    guest: 'سلمى عثمان',
    ideas: ['وردية الليل', 'من يملك الوصفة'],
    questions: ['البدايات', 'المال'],
    parts: ['المقدمة', 'الفرن الأول', 'ليلة الإغلاق', 'فاصل', 'الخاتمة'],
    words: ['معنا اليوم خبازة لم تبع رغيفًا منذ سنتين.', 'اسألها عن الفرن.', 'أغلقت المحل يوم جمعة.', 'بعد الفاصل، الرسالة.', 'شكرًا لاستماعكم.'],
    template: ['المقدمة', 'الحلقة', 'الخاتمة', 'للضيف'],
    topic: 'محور',
  },
} as const

const ROLES = ['intro', 'topic', 'topic', 'break', 'outro']

/** The show's documents, as the studio saves them. */
export function showDocuments(language: ShowLanguage): StudioDocument[] {
  const w = SHOW[language]
  const document = (id: string, kind: string, title: string, sections: StudioDocument['sections']): StudioDocument =>
    ({ id, projectId: 'show', title, formatId: `format.podcast-${kind}`, status: 'draft', notes: '', materials: [], createdAt: NOW, updatedAt: NOW, sections }) as unknown as StudioDocument
  return [
    document('ideas', 'ideas', 'Ideas', w.ideas.map((title, at) => ({ id: `idea-${at}`, title, body: '' }))),
    document('questions', 'questions', 'Questions', w.questions.map((title, at) => ({ id: `theme-${at}`, title, body: '' }))),
    document('template', 'template', 'Episode template', w.template.map((title, at) => ({ id: `frame-${at}`, title, body: '', role: ['intro', 'episode', 'outro', 'for-guest'][at] }))),
    document('interview', 'interview', w.interview, w.parts.map((title, at) => ({ id: `part-${at}`, title, body: w.words[at]!, role: ROLES[at] }))),
    document('solo', 'solo', w.solo, [{ id: 'solo-1', title: w.parts[0], body: '', role: 'intro' }]),
    document('guest', 'guest', w.guest, [{ id: 'who', title: '', body: '', role: 'who' }]),
  ]
}

/** The interview with its first topic read for 11 minutes and its second from notes for 8. */
export const withLengths = (documents: StudioDocument[]): StudioDocument[] =>
  documents.map((document) =>
    document.id === 'interview'
      ? { ...document, sections: document.sections.map((section, at) => (at === 1 ? { ...section, spoken: 'read', plannedSeconds: 660, read: { seconds: 640, words: 5, on: '2026-12-20', mark: 1 } } : at === 2 ? { ...section, plannedSeconds: 480 } : section)) }
      : document,
  )

export const showProject = (language: ShowLanguage) => ({
  id: 'show', title: SHOW[language].show, createdAt: NOW, updatedAt: NOW, sharedMaterials: [],
  documentIds: ['ideas', 'questions', 'template', 'interview', 'solo', 'guest'],
  metadata: { projectTypeId: 'project.podcast', language: [language], brief: { fields: { show: SHOW[language].promise } } },
})

/** The show in this browser's own library, on the library's screen. */
export async function writeShow(page: Page, language: ShowLanguage, more?: (documents: StudioDocument[]) => StudioDocument[]): Promise<void> {
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  for (const document of (more ?? ((all) => all))(showDocuments(language))) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', showProject(language))
  await reloadInLibrary(page)
  await expect(page.getByText(SHOW[language].show, { exact: true }).first()).toBeVisible()
}

/** A season under way: its titles, and why each is there (drawings 02 and 03). */
export const SEASON = {
  en: {
    show: 'Bread and Salt',
    titles: ['The first loaf of the day', 'Forty covers, one cook', 'What the fishermen keep', 'Trailer: season two', 'A wedding for nine hundred', 'The knife maker', 'The bakery that never closed', 'School lunch', 'What my mother would not write down'],
    reasons: ['Opens the season on the work itself.', 'The first woman to run that kitchen.', 'Leaves the kitchen for the boats.', '', 'The largest meal in the season.', 'Who the cooks depend on.', 'The answer to episode 1: a night, not a morning.', '', 'Closes on recipes nobody wrote down.'],
    first: ['The oven', 'Salt', 'The night market'],
    line: 'She opens the door before the street is awake and lights the oven by hand. ',
    long: 'What the people who cook for nine hundred at a wedding eat when the last plate has gone out and the hall is dark again',
  },
  ar: {
    show: 'خبز وملح',
    titles: ['أول رغيف في اليوم', 'أربعون ضيفًا وطاهية واحدة', 'ما يبقيه الصيادون لأنفسهم', 'إعلان الموسم الثاني', 'عرس لتسعمئة ضيف', 'صانع السكاكين', 'فرن لا ينطفئ', 'غداء المدرسة', 'ما لم تكتبه أمي'],
    reasons: ['نفتتح به الموسم من داخل العمل.', 'أول امرأة تدير ذلك المطبخ.', 'نترك المطبخ إلى المراكب.', '', 'أكبر مائدة في الموسم.', 'من يعتمد عليه الطهاة.', 'جواب الحلقة الأولى: ليل لا صباح.', '', 'نختم بوصفات لم يكتبها أحد.'],
    first: ['الفرن', 'الملح', 'سوق الليل'],
    line: 'تفتح الباب قبل أن يصحو الشارع وتوقد الفرن بيدها. ',
    long: 'ماذا يأكل الذين طبخوا لتسعمئة ضيف في عرس واحد حين يخرج آخر طبق وتنطفئ أنوار القاعة ويعود المكان كما كان',
  },
} as const

const STAGES = ['published', 'published', 'published', 'published', 'edited', 'recorded', 'ready', undefined, undefined] as const
const MINUTES = [41, 44, 40, 2, 46, 43, 49, 38, 0]

const NOTES = (language: ShowLanguage) => showDocuments(language).filter(({ id }) => ['ideas', 'questions', 'template'].includes(id))

/** Season 1 with three episodes, all out, and season 2 with nine, one of them a trailer. */
export function seasonDocuments(language: ShowLanguage): StudioDocument[] {
  const w = SEASON[language]
  const words = w.line.trim().split(' ').length
  const lasting = (minutes: number) => w.line.repeat(Math.round((minutes * 136) / words)).trim()
  const episode = (id: string, title: string, minutes: number, more: Partial<StudioDocument>): StudioDocument =>
    ({ id, projectId: 'show', title, formatId: 'format.podcast-interview', status: 'draft', notes: '', materials: [], createdAt: NOW, updatedAt: NOW, sections: [{ id: `${id}-1`, title: SHOW[language].parts[0], body: lasting(minutes), role: 'intro' }], ...more }) as unknown as StudioDocument
  const first = w.first.map((title, at) => episode(`one-${at + 1}`, title, 30, { episodeStage: 'published', episodeNumber: at + 1 }))
  const numbers = [1, 2, 3, undefined]
  const second = w.titles.map((title, at) => {
    const made = episode(`two-${at + 1}`, title, MINUTES[at]!, {
      season: 2,
      ...(STAGES[at] ? { episodeStage: STAGES[at] } : {}),
      ...(numbers[at] ? { episodeNumber: numbers[at] } : {}),
      ...(at === 3 ? { episodeType: 'trailer' as const } : {}),
    })
    const target = setTargetMinutes(undefined, at === 6 ? 45 : null)
    return { ...(w.reasons[at] ? setSequenceStep(made, { reason: w.reasons[at] }) : made), ...(target ? { target } : {}) }
  })
  return [...NOTES(language), ...first, ...second]
}

/** One season of many episodes, all drafts. */
export const manyEpisodes = (language: ShowLanguage, count: number): StudioDocument[] => [
  ...NOTES(language),
  ...Array.from({ length: count }, (_, at): StudioDocument => ({ ...seasonDocuments(language)[3]!, id: `many-${at + 1}`, title: at === 4 ? SEASON[language].long : `${SEASON[language].first[at % 3]} ${at + 1}`, episodeStage: undefined, episodeNumber: undefined })),
]

export const seasonProject = (language: ShowLanguage, documents: readonly StudioDocument[]) => ({ ...showProject(language), documentIds: documents.map(({ id }) => id) })

/** A show's records in this browser's own library, on the library's screen. */
export async function writeSeason(page: Page, language: ShowLanguage, documents = seasonDocuments(language)): Promise<void> {
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', seasonProject(language, documents))
  await reloadInLibrary(page)
  await expect(page.getByText(SHOW[language].show, { exact: true }).first()).toBeVisible()
}

/** What every episode of the show says, and an idea with a source (drawings 04 and 05). */
export const STANDING = {
  en: { intro: 'You are listening to Bread and Salt. I am Dana Karam.', outro: 'Bread and Salt is made in Amman.', guest: 'We record for an hour.', idea: 'Ask who opens the shop at three.', words: 'opens the shop', source: 'Interview notes' },
  ar: { intro: 'تستمعون إلى خبز وملح. معكم دانة كرم.', outro: 'يُنتج خبز وملح في عمّان.', guest: 'نسجل ساعة كاملة.', idea: 'اسأل من يفتح المحل عند الثالثة.', words: 'يفتح المحل', source: 'ملاحظات المقابلة' },
} as const

/** The season, a template with its words, a break and a target, and the first idea with a note
 *  linked to a source. */
export function standingDocuments(language: ShowLanguage): StudioDocument[] {
  const w = STANDING[language]
  return seasonDocuments(language).map((document) => {
    if (document.id === 'template') {
      const [intro, place, outro, guest] = document.sections as [StudioDocument['sections'][number], StudioDocument['sections'][number], StudioDocument['sections'][number], StudioDocument['sections'][number]]
      const sections = [{ ...intro, body: w.intro, marks: [{ kind: 'bold' as const, start: 0, end: 5 }] }, place, { id: 'frame-break', role: 'break', title: SHOW[language].parts[3], body: '' }, { ...outro, body: w.outro }, { ...guest, body: w.guest }]
      return { ...document, sections, target: setTargetMinutes(undefined, 45) }
    }
    if (document.id !== 'ideas') return document
    const at = w.idea.indexOf(w.words)
    const ideas = {
      ...document,
      sections: document.sections.map((section, index) => (index === 0 ? { ...section, body: w.idea } : section)),
      materials: [{ id: 'notes', title: w.source, body: w.words, sources: [], createdAt: NOW }] as unknown as StudioDocument['materials'],
    }
    return addMaterialPassageLink(ideas, 'notes', 0, w.words.length, 'idea-0', at, at + w.words.length, { linkId: 'link', materialAnchorId: 'link-m', manuscriptAnchorId: 'link-p', now: NOW })
  })
}

/** An interview being planned, the show's questions, and who was asked them before (drawings 06,
 *  07 and 14). `own` are the episode's, its first with a line under it and its second in the
 *  other language. */
export const ASKING = {
  en: {
    title: 'The bakery that never closed',
    topics: ['The first oven', 'The night she closed'],
    own: ['Who taught you to bake?', 'هل كان الفرن لعائلتك؟', 'What did the street smell of at three in the morning?', 'Why did you close?'],
    under: 'And who taught them?',
    themes: ['How they started', 'Money'],
    bank: ['Who taught you to bake?\nAnd who taught them?', 'What did you cook on the first day you were paid?', 'Who decides the price?\nThem or the street?', 'What do you give away?'],
    before: ['The first loaf of the day', 'Forty covers, one cook'],
    theirs: 'I heard you raised it once.',
    word: 'price',
  },
  ar: {
    title: 'فرن لا ينطفئ',
    topics: ['الفرن الأول', 'ليلة الإغلاق'],
    own: ['من علّمك الخبز؟', 'Who owned the oven?', 'كيف كانت رائحة الشارع عند الثالثة فجرًا؟', 'لماذا أغلقت المحل؟'],
    under: 'ومن علّمه هو؟',
    themes: ['البدايات', 'المال'],
    bank: ['من علّمك الخبز؟\nومن علّمه هو؟', 'ماذا طبخت في أول يوم قبضت فيه أجرًا؟', 'من يحدد السعر؟\nأنت أم السوق؟', 'ما الذي تقدمه بلا مقابل؟'],
    before: ['أول رغيف في اليوم', 'أربعون ضيفًا وطاهية واحدة'],
    theirs: 'سمعت أنك رفعته مرة.',
    word: 'السعر',
  },
} as const

/** The show's pages, two episodes that asked the price, and the one being planned: `now`. */
export function askingDocuments(language: ShowLanguage): StudioDocument[] {
  const w = ASKING[language]
  const { parts } = SHOW[language]
  const episode = (id: string, title: string, number: number, topics: readonly (readonly [string, string])[]): StudioDocument =>
    ({
      id, projectId: 'show', title, formatId: 'format.podcast-interview', status: 'draft', notes: '', materials: [], createdAt: NOW, updatedAt: NOW, episodeNumber: number,
      sections: [
        { id: `${id}-intro`, title: parts[0], body: STANDING[language].intro, role: 'intro' },
        ...topics.map(([title, body], at) => ({ id: `${id}-topic-${at}`, title, body, role: 'topic' })),
        { id: `${id}-outro`, title: parts[4], body: STANDING[language].outro, role: 'outro' },
      ],
    }) as unknown as StudioDocument
  const price = w.bank[2].split('\n')[0]!
  const [one, two, three, four] = w.own
  return [
    ...NOTES(language).map((document) => (document.id === 'questions' ? { ...document, sections: w.themes.map((title, at) => ({ id: `theme-${at}`, title, body: `${w.bank[at * 2]}\n\n${w.bank[at * 2 + 1]}` })) } : document)),
    episode('ask-1', w.before[0], 1, [[w.topics[0], `${w.own[2]}\n\n${price}`]]),
    episode('ask-2', w.before[1], 2, [[w.topics[0], price]]),
    episode('now', w.title, 3, [[w.topics[0], `${one}\n${w.under}\n\n${two}\n\n${three}`], [w.topics[1], four]]),
  ]
}

/** Two guests of the show, what is written about the first, and what every guest is told (drawing
 *  10). `secret` is in every other field of the episode, the template and the page of the guest. */
export const GUESTS = {
  en: {
    names: ['Salma Osman', 'عمر حداد'],
    who: 'Runs a bakery in Amman.',
    talk: ['The oven her grandfather built', 'What the night shift costs', 'لماذا أغلقت المحل'],
    told: ['We record for an hour, in Amman or from your place.', 'Bring headphones if you have them.'],
    tellBold: 'We record',
    secret: 'zanzibar',
  },
  ar: {
    names: ['سلمى عثمان', 'Omar Haddad'],
    who: 'تدير مخبزًا في عمّان.',
    talk: ['الفرن الذي بناه جدها', 'ثمن وردية الليل', 'Why she closed the shop'],
    told: ['نسجل ساعة كاملة في عمّان أو من مكانك.', 'أحضر سماعات إن كانت لديك.'],
    tellBold: 'نسجل',
    secret: 'زنجبار',
  },
} as const

/** The show with its two guests, the first in two episodes, and `now` with nobody yet, or with
 *  `on`: an intro, four topics (one with no title, one in the other language), a break and an outro. */
export function guestDocuments(language: ShowLanguage, on: readonly string[] = []): StudioDocument[] {
  const w = GUESTS[language]
  const kept = [{ kind: 'bold' as const, start: 0, end: w.tellBold.length }]
  const guest = (id: string, title: string, parts: readonly (readonly [string, string])[]) =>
    ({ id, projectId: 'show', title, formatId: 'format.podcast-guest', status: 'draft', notes: '', materials: [], createdAt: NOW, updatedAt: NOW, sections: parts.map(([role, body]) => ({ id: `${id}-${role}`, role, title: '', body })) }) as unknown as StudioDocument
  return [
    ...askingDocuments(language).map((document): StudioDocument => {
      if (document.id === 'template') return { ...document, sections: document.sections.map((part) => ({ ...part, body: part.role === 'for-guest' ? w.told.join('\n\n') : w.secret, ...(part.role === 'for-guest' && { marks: kept }) })) }
      if (document.id === 'ask-1' || document.id === 'ask-2') return { ...document, guestIds: ['salma'] }
      if (document.id !== 'now') return document
      const [intro, one, two, outro] = document.sections as [StudioDocument['sections'][number], StudioDocument['sections'][number], StudioDocument['sections'][number], StudioDocument['sections'][number]]
      const hidden = { mustSay: w.secret, soundCue: w.secret, handoffNote: w.secret }
      return {
        ...document,
        ...(on.length > 0 && { guestIds: [...on] }),
        notes: w.secret,
        sections: [
          { ...intro, body: w.secret, ...hidden },
          { ...one, ...hidden, body: `${w.secret}\n${w.secret}\n\n${one.body}` },
          { ...two, ...hidden },
          { id: 'now-untitled', role: 'topic', title: '', body: w.secret },
          { id: 'now-mixed', role: 'topic', title: w.talk[2], body: '' },
          { id: 'now-break', role: 'break', title: w.secret, body: w.secret },
          { ...outro, body: w.secret, ...hidden },
        ],
      }
    }),
    guest('salma', w.names[0], [['who', w.who], ['why', w.secret], ['talk-about', w.talk.join('\n\n')], ['leave-out', w.secret]]),
    guest('omar', w.names[1], [['who', ''], ['why', ''], ['talk-about', ''], ['leave-out', '']]),
  ]
}

/** An interview of 60 questions in 6 topics and 6,000 words, or a video's script of the same size. */
export function longDocument(kind: 'interview' | 'video'): StudioDocument {
  const line = SEASON.en.line.trim()
  const words = line.split(' ').length
  const question = `${`${line} `.repeat(Math.round(100 / words)).trim()}`
  const sections = Array.from({ length: 6 }, (_, at) => ({ id: `long-${at}`, title: `Part ${at + 1}`, role: kind === 'interview' ? 'topic' : 'section', body: Array.from({ length: 10 }, () => question).join('\n\n') }))
  return { id: 'long', projectId: kind === 'interview' ? 'show' : 'film', title: 'A long one', formatId: kind === 'interview' ? 'format.podcast-interview' : 'format.long-video', status: 'draft', notes: '', materials: [], createdAt: NOW, updatedAt: NOW, sections } as unknown as StudioDocument
}
