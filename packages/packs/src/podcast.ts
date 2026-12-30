/**
 * THE PODCAST'S RECORDS, whole (ADR 0238): one project is one show, and its episodes, its ideas,
 * its guests, its questions and what every episode has are documents of it. They arrive with a
 * podcast project and never at the start (`lateTypes.ts`), so nothing the start holds may
 * import this file.
 *
 * WHAT IT DOES NOT DECLARE, each for a reason: no `packagingProfileId`, since a host platform's
 * episode page is P-4's; no story-structure methods, which measure a drama; no Shorts and no
 * camera frame, which are a video's.
 *
 * THE ARABIC (ADR 0243 §2). An episode's parts are the ones Arabic shows use: «المقدمة», the
 * points or «محاور» the producer builds it from, each named by what it says, «فاصل» for a break,
 * and «الخاتمة» (`research/arabic-section-role-words.md`, "A podcast's parts"). No attested word
 * was found for a sponsor read, so it has none. The headings a guest's page starts with and
 * «للضيف» are a first pass (`open-questions/A-waiting-on-the-owner.md`, A12), so they name the
 * page a writer sees and no delivery's `labels` (ADR 0219).
 */
import { ENGLISH_SPEAKING_SOURCE, type CheckId, type Format, type PublishRecipe, type SectionSlot, type StructurePart } from '@katib/core'
import type { BriefProfile } from './briefProfiles'
import { CALENDARS, NUMERAL_SYSTEMS, SCRIPT_NUMERALS, type DeliverablesProfile } from './deliverableSpecs'
import { ON_EVERY_FORMAT } from './formats'
import type { TypeData } from './lateTypes'
import type { ProjectType } from './projectTypes'
import type { PublishRecipeVocabOverlay } from './publishRecipeVocab'

/* ---- The parts ----------------------------------------------------------------------- */

/* How each is said is what a new one starts as (W2, `patterns/a-planned-length.md`): the intro, the
   outro and the reads are scripted, an interview's topics are not, and one voice alone is. */

const INTRO: SectionSlot = { role: 'intro', label: 'Intro', labels: { ar: 'المقدمة' }, max: 1, said: 'read' }
const TOPIC: SectionSlot = { role: 'topic', label: 'Topic', labels: { ar: 'محور' }, said: 'notes', asks: true, toGuest: true }
const SECTION: SectionSlot = { role: 'section', label: 'Section', labels: { ar: 'القسم' }, seed: false, said: 'notes' }
const BREAK: SectionSlot = { role: 'break', label: 'Break', labels: { ar: 'فاصل' }, seed: false, said: 'read', lengthApart: true }
const SPONSOR: SectionSlot = { role: 'sponsor', label: 'Sponsor read', labels: { ar: 'فقرة الرعاية' }, seed: false, said: 'read', mustSay: true }
const OUTRO: SectionSlot = { role: 'outro', label: 'Outro', labels: { ar: 'الخاتمة' }, max: 1, said: 'read' }

/** One of a Format's own parts, as a new document starts with it. */
const part = ({ role, label }: SectionSlot): StructurePart => ({ role, title: label })

const INTRO_AR: StructurePart = { role: 'intro', title: 'المقدمة' }
const TOPIC_AR: StructurePart = { role: 'topic', title: '', word: 'محور' }
const SECTION_AR: StructurePart = { role: 'section', title: '' }
const BREAK_AR: StructurePart = { role: 'break', title: 'فاصل', seed: false }
const OUTRO_AR: StructurePart = { role: 'outro', title: 'الخاتمة' }

/* ---- What an episode is written in ---------------------------------------------------- */

const SPOKEN_CHECKS: readonly CheckId[] = [
  'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
  'coverage',
  'constraint',
  'must-say',
  'must-not-say',
  ...ON_EVERY_FORMAT,
  'motif',
]

/** The show's own pages are read and never recorded, so their Inspector has Keywords and Sources, and
 *  no card about a script read aloud: no Takes, no Promises, no Held beats. */
const KEYWORDS_ONLY: Format['timelineLanes'] = ['threads']

/** What every spoken page of a show has in common. The pace is the video script's, a person
 *  speaking, from the same published source. */
const SPOKEN = {
  family: 'podcast',
  lengthUnit: 'run-min',
  tempoWpm: 150,
  tempoSource: ENGLISH_SPEAKING_SOURCE,
  editorSurface: 'teleprompter',
  timelineLanes: ['threads', 'promises', 'motifs', 'held-beats', 'takes'],
  previewLenses: ['preview.teleprompter', 'preview.outline'],
  shipPresets: ['export.autocue', 'export.docx', 'export.pdf', 'export.plaintext'],
  repurposeTargets: [],
  standaloneCreation: true,
  checkIds: SPOKEN_CHECKS,
  methodTags: ['podcast'],
  partsInLanguage: true,
} as const satisfies Partial<Format>

/**
 * How far along an episode is, in the trade's own words (`patterns/episodes-in-a-table.md`,
 * elements 8 to 12). Published keeps the episode's number.
 */
export const EPISODE_STAGES: NonNullable<Format['stages']> = [
  { id: 'draft', label: 'Draft', count: ['draft', 'drafts'] },
  { id: 'ready', label: 'Ready to record', count: ['ready to record', 'ready to record'] },
  { id: 'recorded', label: 'Recorded', count: ['recorded', 'recorded'] },
  { id: 'edited', label: 'Edited', count: ['edited', 'edited'] },
  { id: 'published', label: 'Published', count: ['published', 'published'], keepsNumber: true, out: true },
]

/** What the three an episode is written in share, and the show's own pages do not: its stages, and
 *  the folder Hand off makes of it. */
const EPISODE = {
  word: 'episode',
  stages: EPISODE_STAGES,
  deliverableSetIds: ['publish.podcast'],
} satisfies Partial<Format>

export const PODCAST_INTERVIEW_FORMAT: Format = {
  ...SPOKEN,
  id: 'format.podcast-interview',
  label: 'Interview',
  ...EPISODE,
  structureTemplate: [INTRO, TOPIC, SECTION, BREAK, SPONSOR, OUTRO],
  starts: [INTRO, TOPIC, TOPIC, OUTRO].map(part),
  structureIn: { ar: [INTRO_AR, TOPIC_AR, TOPIC_AR, BREAK_AR, OUTRO_AR] },
} as Format

export const PODCAST_CONVERSATION_FORMAT: Format = {
  ...SPOKEN,
  id: 'format.podcast-conversation',
  label: 'Conversation',
  ...EPISODE,
  structureTemplate: [INTRO, TOPIC, SECTION, BREAK, SPONSOR, OUTRO],
  starts: [INTRO, TOPIC, TOPIC, TOPIC, OUTRO].map(part),
  structureIn: { ar: [INTRO_AR, TOPIC_AR, TOPIC_AR, TOPIC_AR, BREAK_AR, OUTRO_AR] },
} as Format

export const PODCAST_SOLO_FORMAT: Format = {
  ...SPOKEN,
  id: 'format.podcast-solo',
  label: 'Solo',
  ...EPISODE,
  structureTemplate: [INTRO, { ...SECTION, seed: true, said: 'read' }, BREAK, SPONSOR, OUTRO],
  structureIn: { ar: [INTRO_AR, SECTION_AR, BREAK_AR, OUTRO_AR] },
} as Format

/**
 * WHAT EVERY EPISODE HAS (`patterns/an-episode-template.md`): the show's intro and outro, the
 * place the episode's own parts go between them, and what every guest is told. A recurring
 * part, a break or a standing read is added before or after "The episode".
 */
export const PODCAST_TEMPLATE_FORMAT: Format = {
  ...SPOKEN,
  id: 'format.podcast-template',
  label: 'Episode template',
  word: 'template',
  timelineLanes: KEYWORDS_ONLY,
  structureTemplate: [
    INTRO,
    SECTION,
    BREAK,
    SPONSOR,
    { role: 'episode', label: 'The episode', labels: { ar: 'الحلقة' }, max: 1, said: 'never', stays: 'Each episode’s own parts go here.' },
    OUTRO,
    { role: 'for-guest', label: 'For the guest', max: 1, said: 'never' },
  ],
  structureIn: {
    ar: [INTRO_AR, BREAK_AR, { role: 'episode', title: 'الحلقة' }, OUTRO_AR, { role: 'for-guest', title: 'للضيف' }],
  },
} as Format

/* ---- The show's own pages -------------------------------------------------------------- */

/** A page about the show, read and never spoken. */
const PAGE = {
  family: 'podcast',
  lengthUnit: 'words',
  editorSurface: 'prose',
  timelineLanes: KEYWORDS_ONLY,
  previewLenses: ['preview.outline'],
  shipPresets: ['export.docx', 'export.pdf', 'export.plaintext'],
  repurposeTargets: [],
  standaloneCreation: true,
  checkIds: ON_EVERY_FORMAT,
  methodTags: ['podcast'],
  partsInLanguage: true,
} as const satisfies Partial<Format>

/** One part to an idea: its name, and whatever the writer has under it. The parts have no job
 *  to name, so none is offered. */
export const PODCAST_IDEAS_FORMAT: Format = {
  ...PAGE,
  id: 'format.podcast-ideas',
  label: 'Ideas',
  word: 'page',
  structureTemplate: [],
  starts: [{ title: '' }],
} as Format

/** One part to a theme, with its questions under it. */
export const PODCAST_QUESTIONS_FORMAT: Format = {
  ...PAGE,
  id: 'format.podcast-questions',
  label: 'Questions',
  word: 'page',
  structureTemplate: [],
  starts: [{ title: '' }],
} as Format

export const PODCAST_GUEST_FORMAT: Format = {
  ...PAGE,
  id: 'format.podcast-guest',
  label: 'Guest',
  word: 'page',
  // Made by the type's own New guest, which asks for the name.
  standaloneCreation: false,
  structureTemplate: [
    { role: 'who', label: 'Who they are', max: 1 },
    { role: 'why', label: 'Why them', max: 1 },
    { role: 'talk-about', label: 'To talk about', max: 1 },
    { role: 'leave-out', label: 'To leave out', max: 1 },
  ],
  structureIn: {
    ar: [
      { role: 'who', title: 'التعريف بالضيف' },
      { role: 'why', title: 'سبب الاستضافة' },
      { role: 'talk-about', title: 'ما سنتحدث عنه' },
      { role: 'leave-out', title: 'ما لن نتطرق إليه' },
    ],
  },
} as Format

/** The Formats an episode is written in, in the order New episode offers them. */
export const EPISODE_FORMAT_IDS = [
  PODCAST_INTERVIEW_FORMAT.id,
  PODCAST_CONVERSATION_FORMAT.id,
  PODCAST_SOLO_FORMAT.id,
] as const

/* ---- The show -------------------------------------------------------------------------- */

/**
 * THE SHOW'S ONE-PAGER: what Lower Street's show one-pager and NPR's founding questions both
 * ask before a first episode (`reference/podcast-grounding-hand-off-2026-09-25.md` E1, N6). Every field is
 * optional, and nothing reads one back against an episode (ADR 0004).
 */
export const PODCAST_BRIEF_PROFILE: BriefProfile = {
  id: 'brief.podcast',
  label: 'Brief',
  fields: [
    {
      id: 'show',
      label: 'What the show is',
      help: 'One sentence: what the show is about, and whose story it tells.',
      shape: 'block',
      placeholder: 'People who cook for a living, on the work nobody at the table sees…',
    },
    {
      id: 'audience',
      label: 'Who it’s for',
      help: 'The one person you are talking to. The trade calls this the target audience.',
      shape: 'block',
      aliases: ['audience', 'target audience', 'الجمهور', 'الجمهور المستهدف', 'الشريحة المستهدفة', 'الفئة المستهدفة'],
      placeholder: 'Who is listening, and what they already know…',
    },
    {
      id: 'listener-leaves-with',
      label: 'What a listener leaves with',
      help: 'What they know, feel or can do after an episode.',
      shape: 'block',
      placeholder: 'One thing they will repeat at dinner…',
    },
    {
      id: 'never-does',
      label: 'What it never does',
      help: 'What the show stays away from.',
      shape: 'block',
      placeholder: 'No recipes, no famous chefs…',
    },
    {
      id: 'people',
      label: 'Who is on it',
      help: 'The hosts, and the people who make it.',
      shape: 'block',
      placeholder: 'Who hosts, who produces, who edits…',
    },
    {
      id: 'schedule',
      label: 'How often and how long',
      help: 'When an episode comes out, and how long it runs.',
      shape: 'line',
      placeholder: 'Every other Tuesday, about 45 minutes…',
    },
  ],
  promiseFieldId: 'show',
  promiseLabel: 'The show',
}

export const PODCAST_PROJECT_TYPE: ProjectType = {
  id: 'project.podcast',
  partsId: 'podcast',
  label: 'Podcast',
  blurb: 'A show and its episodes, from the first idea to the recording.',
  documents: [
    { title: 'Ideas', formatId: PODCAST_IDEAS_FORMAT.id },
    { title: 'Questions', formatId: PODCAST_QUESTIONS_FORMAT.id },
    { title: 'Episode template', formatId: PODCAST_TEMPLATE_FORMAT.id, landing: true },
  ],
  // An episode one person writes and says; the landing is the template every episode has.
  pieceFormatId: PODCAST_SOLO_FORMAT.id,
  singleDocumentFormatIds: [PODCAST_IDEAS_FORMAT.id, PODCAST_QUESTIONS_FORMAT.id, PODCAST_TEMPLATE_FORMAT.id],
  standaloneFormatIds: [
    ...EPISODE_FORMAT_IDS,
    PODCAST_IDEAS_FORMAT.id,
    PODCAST_QUESTIONS_FORMAT.id,
    PODCAST_TEMPLATE_FORMAT.id,
    'format.count',
  ],
  opensOn: 'type.episodes',
  rootNodes: [
    'brief',
    { id: 'episodes', label: 'Episodes', formatIds: EPISODE_FORMAT_IDS, empty: 'No episodes yet.', view: { id: 'type.episodes', all: 'All episodes' } },
    { id: 'ideas', label: 'Ideas', formatIds: [PODCAST_IDEAS_FORMAT.id], page: 'parts' },
    { id: 'guests', label: 'Guests', formatIds: [PODCAST_GUEST_FORMAT.id], empty: 'No guests yet.' },
    { id: 'questions', label: 'Questions', formatIds: [PODCAST_QUESTIONS_FORMAT.id], page: 'parts' },
    { id: 'template', label: 'Episode template', formatIds: [PODCAST_TEMPLATE_FORMAT.id], page: 'plain' },
    'documents',
    'materials',
    'terms',
    'keywords',
  ],
  documentNodes: ['deliverables'],
  deliverablesProfileId: 'deliverables.podcast',
  deliverableSetIds: [],
  // A tease can be for the next episode (`patterns/a-sponsor-read.md`).
  promisesCross: true,
  briefProfileId: PODCAST_BRIEF_PROFILE.id,
  publishRecipeId: 'publish.podcast',
}

/* ---- What an episode is handed off as ------------------------------------------------- */

/**
 * ONE EPISODE'S FOLDER (`reference/podcast-first-release-2026-12-25.md` §b): the script the host
 * reads, the run of show, the finished episode's chapters, and what stays with the writer unless
 * they send it. It lists only what the studio makes, so an episode page, the feed's tags and sponsor
 * packs are not in it (P-4b on, P-5).
 */
export const PODCAST_PUBLISH_RECIPE: PublishRecipe = {
  id: 'publish.podcast',
  label: 'Episode folder',
  blurb: 'Everything needed to record this episode, and its chapters.',
  oneDocument: { whyNot: 'Open an episode to hand it off.' },
  folderOrder: 'The script first, then the run of show, then what the guest is sent, then the chapters, then the working notes.',
  folders: [
    { name: '01-script', label: 'The script' },
    { name: '02-run-of-show', label: 'The run of show' },
    { name: '03-for-the-guest', label: 'For the guest' },
    { name: '04-chapters', label: 'Chapters' },
    { name: '05-working-notes', label: 'The writer’s own material' },
  ],
  items: [
    {
      id: 'script',
      label: 'Script',
      note: 'The host’s script, with the breaks, the reads and the sound cues in place.',
      folder: '01-script',
      nature: 'out',
      files: [
        { artifactId: 'publish.script.teleprompter', filename: 'teleprompter.txt', note: 'The script as plain text, for the prompter.' },
        { artifactId: 'publish.script.master', filename: 'script.md', note: 'The script as a document.' },
      ],
    },
    {
      id: 'run-of-show',
      label: 'Run of show',
      note: 'Every part in order: when it starts, how it is said and how long it is.',
      folder: '02-run-of-show',
      nature: 'out',
      files: [
        { artifactId: 'publish.run-of-show-html', filename: 'run-of-show.html', note: 'The run of show as a page to print.' },
        { artifactId: 'publish.run-of-show-csv', filename: 'run-of-show.csv', note: 'The run of show as a spreadsheet.' },
      ],
    },
    {
      id: 'guests-sheet',
      label: 'Guest’s sheet',
      note: 'The topics of the episode, and what every guest is told.',
      folder: '03-for-the-guest',
      nature: 'out',
      files: [
        { artifactId: 'publish.guests-sheet-html', filename: 'guests-sheet.html', note: 'The guest’s sheet as a page to print.', made: true },
        { artifactId: 'publish.guests-sheet-docx', filename: 'guests-sheet.docx', note: 'The guest’s sheet in Word.', made: true },
      ],
    },
    {
      id: 'chapters',
      label: 'Chapters',
      note: 'Each chapter’s time in the finished episode, to paste or to upload.',
      folder: '04-chapters',
      nature: 'out',
      files: [
        { artifactId: 'publish.chapters-text', filename: 'chapters.txt', note: 'A time and a title to a line, for the episode’s description.', made: true },
        { artifactId: 'publish.chapters-json', filename: 'chapters.json', note: 'For a host that takes a chapters file.', made: true },
        { artifactId: 'publish.chapters-podlove', filename: 'chapters.psc', note: 'For Podlove Publisher.', made: true },
      ],
    },
    {
      id: 'brief',
      label: 'Brief',
      note: 'What the show promises, who it is for and what stays out of it.',
      folder: '05-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.brief', filename: 'brief.txt' }],
    },
    {
      id: 'template',
      label: 'Episode template',
      note: 'What every episode has: its parts and the words in them.',
      folder: '05-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.template', filename: 'episode-template.md', made: true }],
    },
    {
      id: 'guest',
      label: 'Guest',
      note: 'The guest’s page: who they are, why them, what to talk about and what to leave out, with its sources.',
      folder: '05-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.guest', filename: 'guest.md', made: true }],
    },
    {
      id: 'research',
      label: 'Research',
      note: 'The sources, and the notes kept about them.',
      folder: '05-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.research', filename: 'research.txt' }],
    },
    {
      id: 'comments',
      label: 'Comments',
      note: 'The comments on the script, open and resolved.',
      folder: '05-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.comments', filename: 'comments.csv' }],
    },
  ],
  neverIncluded: [
    { label: 'Cuts', reason: 'Removed sections and takes are the document’s working history. They are kept so you can bring them back.' },
    { label: 'Versions', reason: 'Saved versions are the document’s own history. A copy of the whole project (File > Download a copy) is what carries them.' },
  ],
}

/**
 * The folder's words in an Arabic delivery, a first pass (A12). «السكريبت», «البرومبتر», the
 * working notes and what is never in the folder are the video's own. A run of show has no Arabic name
 * of its own; «ترتيب الفقرات» is what Arabic television writes for what is on it (`runOfShowFile.ts`).
 */
export const PODCAST_PUBLISH_RECIPE_VOCAB_AR: PublishRecipeVocabOverlay = {
  blurb: 'كل ما يلزم لتسجيل هذه الحلقة، وفصولها.',
  folderOrder: 'السكريبت أولًا، ثم ترتيب الفقرات، ثم ما يُرسل إلى الضيف، ثم فصول الحلقة، ثم مواد الكاتب.',
  folders: { '01-script': 'السكريبت', '02-run-of-show': 'ترتيب الفقرات', '03-for-the-guest': 'للضيف', '04-chapters': 'فصول الحلقة', '05-working-notes': 'مواد الكاتب الخاصة' },
  items: {
    script: { label: 'السكريبت', note: 'سكريبت المقدّم، بفواصله وإشاراته الصوتية في مواضعها.' },
    'run-of-show': { label: 'ترتيب الفقرات', note: 'كل فقرة بترتيبها: متى تبدأ، وكيف تقال، وكم مدتها.' },
    'guests-sheet': { label: 'ورقة الضيف', note: 'محاور الحلقة، وما يُقال لكل ضيف.' },
    chapters: { label: 'فصول الحلقة', note: 'وقت كل فصل في الحلقة بعد المونتاج، للصق أو للرفع.' },
    brief: { label: 'الموجز', note: 'ما يعد به البودكاست، ولمن هو، وما لا يدخل فيه.' },
    template: { label: 'قالب الحلقة', note: 'ما تشترك فيه كل الحلقات: الأجزاء وما فيها من كلام.' },
    guest: { label: 'الضيف', note: 'صفحة الضيف: التعريف به، وسبب استضافته، وما سنتحدث عنه، وما لن نتطرق إليه، ومصادرها.' },
    research: { label: 'البحث', note: 'المصادر، والملاحظات المدوّنة عنها.' },
    comments: { label: 'التعليقات', note: 'التعليقات على السكريبت، المفتوحة منها والمغلقة.' },
  },
  fileNotes: {
    'publish.script.teleprompter': 'السكريبت كنص للبرومبتر.',
    'publish.script.master': 'السكريبت كمستند.',
    'publish.run-of-show-html': 'صفحة للطباعة.',
    'publish.run-of-show-csv': 'جدول بيانات.',
    'publish.guests-sheet-html': 'صفحة للطباعة.',
    'publish.guests-sheet-docx': 'ملف Word.',
    'publish.chapters-text': 'وقت وعنوان في كل سطر، لوصف الحلقة.',
    'publish.chapters-json': 'للمنصات التي تقبل ملف فصول.',
    'publish.chapters-podlove': 'لإضافة Podlove Publisher.',
  },
  filenameTerms: {
    folders: { '01-script': 'السكريبت', '02-run-of-show': 'ترتيب-الفقرات', '03-for-the-guest': 'للضيف', '04-chapters': 'فصول-الحلقة', '05-working-notes': 'مواد-الكاتب' },
    files: { 'publish.script.teleprompter': 'برومبتر', 'publish.script.master': 'السكريبت', 'publish.run-of-show-html': 'ترتيب-الفقرات', 'publish.run-of-show-csv': 'ترتيب-الفقرات', 'publish.guests-sheet-html': 'ورقة-الضيف', 'publish.guests-sheet-docx': 'ورقة-الضيف', 'publish.internal.brief': 'الموجز', 'publish.internal.template': 'قالب-الحلقة', 'publish.internal.guest': 'الضيف', 'publish.internal.research': 'البحث', 'publish.internal.comments': 'التعليقات' },
  },
}

/** What an episode hands over that is made from it each time. */
export const GUESTS_SHEET = 'deliverable.guests-sheet'
export const CHAPTERS = 'deliverable.chapters'
export const PODCAST_DELIVERABLES_PROFILE: DeliverablesProfile = {
  id: 'deliverables.podcast',
  label: 'Podcast',
  nodes: [
    { id: GUESTS_SHEET, label: 'Guest’s sheet', blurb: 'What the guest is sent before the recording.', requires: ['told-to-a-guest'] },
    { id: CHAPTERS, label: 'Chapters', blurb: 'Each chapter’s time in the finished episode.', requires: ['an-episode'] },
  ],
  languages: [],
  arabicRegisters: [],
  numeralSystems: NUMERAL_SYSTEMS,
  scriptNumerals: SCRIPT_NUMERALS,
  calendars: CALENDARS,
}

export const TYPE_DATA: TypeData = {
  type: PODCAST_PROJECT_TYPE,
  formats: [
    PODCAST_INTERVIEW_FORMAT,
    PODCAST_CONVERSATION_FORMAT,
    PODCAST_SOLO_FORMAT,
    PODCAST_TEMPLATE_FORMAT,
    PODCAST_IDEAS_FORMAT,
    PODCAST_QUESTIONS_FORMAT,
    PODCAST_GUEST_FORMAT,
  ],
  brief: PODCAST_BRIEF_PROFILE,
  deliverables: PODCAST_DELIVERABLES_PROFILE,
  recipe: PODCAST_PUBLISH_RECIPE,
  recipeIn: { ar: PODCAST_PUBLISH_RECIPE_VOCAB_AR },
}
