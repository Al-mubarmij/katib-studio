import { inflateRawSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { blocksPrintHtml, type Project, type Section, type StudioDocument } from '@katib/core'
import { guestSheet, guestSheetBlocks, guestSheetHtml } from '@katib/core/guestSheet'
import { FOR_GUEST } from '@katib/core/guests'
import { EPISODE_FORMAT_IDS, TYPE_DATA } from '@katib/packs/podcast'
import { blocksDocxBytes } from '@/shared/exportDocx'

/**
 * NOTHING BUT THE SHEET IS EVER ON THE SHEET (ADR 0238 P-2b). Every field there is holds a word of
 * its own, and each word is looked for in the printed page, in the Word file and in the page that is
 * sent. The tables below name every field of a part, a document and a project: a field added to one
 * does not compile here until somebody has said whether the guest sees it.
 */
type Told = 'its words are on the sheet' | 'it decides what is there' | 'never'
const SEEN = 'its words are on the sheet'
const DECIDES = 'it decides what is there'
const NEVER = 'never'

const OF_A_PART = {
  id: DECIDES, role: DECIDES, offSheet: DECIDES,
  title: SEEN,
  body: NEVER, marks: NEVER, paragraphDirections: NEVER, threads: NEVER, reel: NEVER, intention: NEVER, obstacle: NEVER, handoffNote: NEVER, stage: NEVER,
  read: NEVER, spoken: NEVER, plannedSeconds: NEVER, mustSay: NEVER, soundCue: NEVER, meaning: NEVER, cutRank: NEVER, cutAt: NEVER, chapter: NEVER,
  speaker: NEVER, from: NEVER, picture: NEVER, standsFor: NEVER, room: NEVER, outcome: NEVER, publishedOn: NEVER, 'need:1': NEVER, 'asked:1': NEVER,
} satisfies Partial<Record<keyof Section, Told>>

const OF_AN_EPISODE = {
  title: SEEN, sections: SEEN,
  // What the numbers' choice is given to read (`inShownNumerals`): no words among them.
  id: DECIDES, formatId: DECIDES, status: DECIDES, finalFor: DECIDES, createdAt: DECIDES, updatedAt: DECIDES,
  promises: NEVER, motifs: NEVER, keptPromises: NEVER, heldBeats: NEVER, comments: NEVER, breathMarks: NEVER, passageLinks: NEVER, markedPassages: NEVER, notes: NEVER,
  materials: NEVER, links: NEVER, projectId: NEVER, sectionLinks: NEVER, ancestry: NEVER, importRecord: NEVER, dismissedFindings: NEVER, beatSheet: NEVER, scaffoldSheets: NEVER,
  sequenceStep: NEVER, goesTo: NEVER, episodeStage: NEVER, season: NEVER, episodeNumber: NEVER, episodeType: NEVER, fromIdea: NEVER, guestIds: NEVER, cutSeconds: NEVER,
  day: NEVER, hour: NEVER, leadsTo: NEVER, makes: NEVER, pinned: NEVER, creator: NEVER, place: NEVER, toldFrom: NEVER, publishedAt: NEVER, piles: NEVER, counted: NEVER, usual: NEVER,
  spark: NEVER, worries: NEVER, obviousTakes: NEVER, constraints: NEVER, packaging: NEVER, deliverables: NEVER, target: NEVER, brief: NEVER, translations: NEVER, translatorNotes: NEVER, picture: NEVER,
} satisfies Record<keyof StudioDocument, Told>

const OF_THE_SHOW = {
  title: SEEN,
  // The numbers' choice.
  metadata: DECIDES,
  id: NEVER, facts: NEVER, createdAt: NEVER, updatedAt: NEVER, documentIds: NEVER, sharedMaterials: NEVER, deletedMaterials: NEVER, sharedId: NEVER, handOvers: NEVER, wentOut: NEVER,
} satisfies Record<keyof Project, Told>

/** The parts' table is whole too, and the keys with a name of their own in them: all but these. */
type Unsaid = Exclude<keyof Section, keyof typeof OF_A_PART | `need:${string}` | `asked:${string}` | `line:${string}` | `take:${string}` | `calls:${string}` | `also:${string}` | `tells:${string}` | `went:${string}` | `fact:${string}` | `until:${string}` | `usual:${string}` | `ends:${string}`>
const everyPartFieldIsNamed: [Unsaid] extends [never] ? true : Unsaid = true

const words = (table: Record<string, Told>, of: string) => Object.fromEntries(Object.entries(table).flatMap(([field, told]) => (told === NEVER ? [[field, `secret-${of}-${field}`]] : [])))
const part = (id: string, role: string, title: string, more: object = {}) => ({ ...words(OF_A_PART, id), id, role, title, ...more }) as unknown as Section

/** Every part an episode of this Format can have, each field of each with a word of its own. */
function episodeOf(formatId: string) {
  const format = TYPE_DATA.formats.find(({ id }) => id === formatId)!
  const others = format.structureTemplate.filter(({ role }) => role !== 'topic').map(({ role }) => part(`${role}-part`, role, `secret-${role}-title`))
  const topics = [part('one', 'topic', 'The first oven'), part('two', 'topic', 'secret-ticked-off', { offSheet: true }), part('three', 'topic', ''), part('four', 'topic', 'الفرن الأخير')]
  const free = part('free', '', 'secret-no-role')
  const doc = { ...words(OF_AN_EPISODE, 'episode'), id: 'e', formatId, status: 'draft', createdAt: '', updatedAt: '', title: 'The bakery', sections: [...others, ...topics, free] } as unknown as StudioDocument
  return { format, doc }
}

const template = {
  ...words(OF_AN_EPISODE, 'template'), id: 't', formatId: 'format.podcast-template', status: 'draft', createdAt: '', updatedAt: '', title: 'secret-template-title',
  sections: [part('t-intro', 'intro', 'secret-template-intro'), part('t-guest', FOR_GUEST, 'secret-for-the-guest-title', { body: 'We record for an hour.', marks: undefined, paragraphDirections: undefined })],
} as unknown as StudioDocument
const project = { ...words(OF_THE_SHOW, 'show'), title: 'Bread and Salt', metadata: { note: 'secret-metadata', brief: { fields: { show: 'secret-brief' } } } } as unknown as Project

/** Every file inside a `.docx`, as text. */
function insideOf(docx: Uint8Array): string {
  const zip = Buffer.from(docx)
  let text = ''
  for (let at = zip.indexOf('PK\x01\x02'); at !== -1; at = zip.indexOf('PK\x01\x02', at + 4)) {
    const [method, size, from] = [zip.readUInt16LE(at + 10), zip.readUInt32LE(at + 20), zip.readUInt32LE(at + 42)]
    const start = from + 30 + zip.readUInt16LE(from + 26) + zip.readUInt16LE(from + 28)
    const bytes = zip.subarray(start, start + size)
    text += (method === 8 ? inflateRawSync(bytes) : bytes).toString('utf8')
  }
  return text
}

describe('a guest’s sheet and everything that is made from it', () => {
  it.each(EPISODE_FORMAT_IDS)('has nothing else of the episode, the template or the show in it (%s)', async (formatId) => {
    expect(everyPartFieldIsNamed).toBe(true)
    const { format, doc } = episodeOf(formatId)
    const sheet = guestSheet({ project, episode: doc, format, template, language: { code: 'en', dir: 'ltr' } })
    const blocks = guestSheetBlocks(sheet)
    const made = {
      'what the screen reads': JSON.stringify(sheet),
      'the printed page': blocksPrintHtml(blocks, 'en'),
      'the Word file': insideOf(await blocksDocxBytes('Bread and Salt The bakery', blocks)),
      'the page that is sent': guestSheetHtml(sheet),
    }
    for (const [name, text] of Object.entries(made)) {
      expect(text.match(/secret-[\w-]+/g) ?? [], name).toEqual([])
      expect(text, name).toContain('We record for an hour.')
      expect(text, name).toContain('The bakery')
      // One voice alone has no topics to tell a guest of.
      expect(text.includes('The first oven'), name).toBe(formatId !== 'format.podcast-solo')
      expect(text.includes('الفرن الأخير'), name).toBe(formatId !== 'format.podcast-solo')
    }
  })
})
