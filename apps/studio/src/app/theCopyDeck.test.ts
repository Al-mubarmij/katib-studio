import { describe, expect, it } from 'vitest'
import {
  assembleProductionPacket,
  buildPublishRegistry,
  createDocument,
  markSourceNeed,
  publishFiles,
  publishPreflight,
  setHandoffNote,
  type Format,
  type ProductionPacket,
  type PublishContext,
  type Sha256Digest,
  type StudioDocument,
} from '@katib/core'
import {
  LONG_VIDEO_PUBLISH_RECIPE,
  defaultPublishSelection,
  findFormat,
  formatFor,
  landingSeed,
  publishChromeFor,
  publishLanguageFor,
  publishRecipeFor,
} from '@katib/packs'
import {
  CAMPAIGN_BRIEF_PROFILE,
  CAMPAIGN_PROJECT_TYPE,
  CAMPAIGN_PUBLISH_RECIPE,
  MESSAGE_FORMAT,
  MICROCOPY_FORMAT,
} from '@katib/packs/campaign'
import { exportLabelsFor } from '@/pages/editor/deliverables/exportLabels'

/**
 * THE COPY DECK GROWS UP (ADR 0195, roadmap M12, pain 12) — three things, and each one
 * is asked here as the question a writer would ask:
 *
 *  1. Does the note I wrote for the next person actually GO OUT, in the deck and on the
 *     hand-off page — and does a production kind that declares no note still produce
 *     exactly the bytes it always did?
 *  2. Does the report before hand off tell me what this deck is MISSING, in the deck's
 *     own terms, without refusing anything?
 *  3. Are the three packs three different things, and is the developer's one real?
 */

const NOW = '2026-09-04T09:00:00.000Z'

const sha256: Sha256Digest = async (value) => {
  const bytes = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** The second section's id — minted by `createDocument`, so never hardcoded. */
function secondSectionId(document: StudioDocument): string {
  return document.sections[1]!.id
}

function aMessage(): StudioDocument {
  const seed = landingSeed(CAMPAIGN_PROJECT_TYPE)!
  const message = createDocument(MESSAGE_FORMAT, { id: 'msg-1', title: seed.title, now: NOW })
  message.sections[0]!.body = 'Bread worth the walk.'
  message.sections[1]!.title = 'Baked the same morning'
  message.sections[1]!.body = 'Every loaf leaves the oven before seven.'
  return message
}

function contextFor(
  document: StudioDocument,
  recipe = CAMPAIGN_PUBLISH_RECIPE,
  languageCode: string | null = null,
): PublishContext {
  const delivery = publishRecipeFor(recipe, languageCode)
  return {
    document,
    labels: exportLabelsFor(null),
    chapterClock: { speakingWpm: 240, heldSecondsForSection: () => 0 },
    briefFields: CAMPAIGN_BRIEF_PROFILE.fields.map((field) => ({ id: field.id, label: field.label })),
    brief: document.brief,
    format: formatFor(document.formatId),
    // The packet's own delivery language, exactly as the Hand off view resolves it
    // (ADR 0101) — so an Arabic packet's column headers really are Arabic here too.
    language: publishLanguageFor(languageCode),
    chrome: publishChromeFor(languageCode),
    sectionNote: delivery.sectionNote,
  }
}

/** The same Message with a note on its second section. */
function withNote(document: StudioDocument, note: string): StudioDocument {
  return setHandoffNote(document, secondSectionId(document), note)
}

/** Build one document's packet and return its files by leaf name. */
async function packetFiles(
  document: StudioDocument,
  recipe = CAMPAIGN_PUBLISH_RECIPE,
  languageCode: string | null = null,
): Promise<Map<string, string>> {
  const delivery = publishRecipeFor(recipe, languageCode)
  const options = {
    recipe: delivery,
    context: contextFor(document, recipe, languageCode),
    selection: defaultPublishSelection(delivery),
  }
  const assembly = await assembleProductionPacket({
    document,
    format: formatFor(document.formatId),
    definitionId: delivery.id,
    registry: buildPublishRegistry(options),
    generatedAt: NOW,
    sha256,
  })
  expect(assembly.issues.filter((issue) => issue.severity === 'error')).toEqual([])
  const packet = assembly.packet as ProductionPacket
  return new Map(
    packet.artifacts.map((artifact) => [
      artifact.filename,
      typeof artifact.content === 'string' ? artifact.content : '',
    ]),
  )
}

describe('the note the writer wrote for the next person goes out', () => {
  it('prints in the deck, under the section it belongs to', async () => {
    const message = withNote(aMessage(), 'Sits under the fold, beside the photo.')
    const files = await packetFiles(message)
    const deck = files.get('copy.md')!
    expect(deck).toContain('## Baked the same morning')
    expect(deck).toContain('Notes: Sits under the fold, beside the photo.')
    // Under ITS OWN section, after the copy — not collected at the end of the file.
    expect(deck.indexOf('Every loaf leaves the oven')).toBeLessThan(deck.indexOf('Notes:'))
  })

  it('prints an Arabic note, and the heading in Arabic when the packet is Arabic', async () => {
    const note = 'يوضع تحت الطية، بجانب الصورة.'
    const message = withNote(aMessage(), note)
    const arabic = await packetFiles(message, CAMPAIGN_PUBLISH_RECIPE, 'ar')
    const deck = arabic.get('copy.md')!
    expect(deck).toContain(note)
    expect(deck).toContain('ملاحظات:')
    // The writer's own note is never translated, whichever language the packet speaks.
    const english = await packetFiles(withNote(aMessage(), note))
    expect(english.get('copy.md')).toContain(note)
  })

  it('is absent from a deck where the writer wrote none, with no empty heading left behind', async () => {
    const files = await packetFiles(aMessage())
    expect(files.get('copy.md')).not.toContain('Notes')
  })

  it('changes nothing for a production kind whose recipe declares no note', () => {
    // The video's recipe declares none, so the same serializer is handed no label and
    // writes exactly what it always has — which is what keeps `publish.test.ts`'s
    // byte-for-byte video packet green.
    expect(LONG_VIDEO_PUBLISH_RECIPE.sectionNote).toBeUndefined()
    expect(CAMPAIGN_PUBLISH_RECIPE.sectionNote?.label).toBe('Notes')
  })
})

describe('the report before hand off says what the deck is missing', () => {
  function report(document: StudioDocument, recipe = CAMPAIGN_PUBLISH_RECIPE) {
    const delivery = publishRecipeFor(recipe, null)
    return publishPreflight({
      recipe: delivery,
      context: contextFor(document, recipe),
      selection: defaultPublishSelection(delivery),
      document,
      format: formatFor(document.formatId),
    })
  }

  it('names an empty section by the part it was made from', () => {
    const message = createDocument(MESSAGE_FORMAT, { id: 'm', title: 'Message', now: NOW })
    const missing = report(message).findings.filter((finding) => finding.kind === 'missing')
    expect(missing.map((finding) => finding.message)).toContain(
      '“Proposition” has nothing written in it.',
    )
  })

  it('says a claim rests on nothing when the deck has no Proof section', () => {
    const messages = report(aMessage()).findings.map((finding) => finding.message)
    expect(messages).toContain('There is no “Proof” section.')
  })

  it('names the three brief lines the deck’s front matter recaps, and only those', () => {
    const message = aMessage()
    message.brief = { fields: { objective: 'Get people through the door.' } }
    const messages = report(message).findings.map((finding) => finding.message)
    expect(messages).not.toContain('The brief’s “What this copy must do” is empty.')
    expect(messages).toContain('The brief’s “Tone of voice” is empty.')
    // ADR 0191 split that one brief line in two and the id stayed on this half, so the
    // deck names the same field under its new label. Whether the deck should also name
    // the forbidden half is a product decision neither unit made; the recipe's ids are
    // unchanged, so it does not.
    expect(messages).toContain('The brief’s “Must say” is empty.')
    expect(messages).not.toContain('The brief’s “Must not say” is empty.')
    // The other lines are the writer's own ground and are deliberately not named.
    expect(messages).not.toContain('The brief’s “Who it’s for” is empty.')
  })

  it('names a promise set up and never paid off', () => {
    const message = aMessage()
    message.promises = [
      {
        id: 'p1',
        setupSectionId: message.sections[0]!.id,
        setupText: 'Bread worth the walk.',
        createdAt: NOW,
      },
    ] as StudioDocument['promises']
    const messages = report(message).findings.map((finding) => finding.message)
    expect(messages).toContain('“Bread worth the walk.” is set up and not paid off.')
  })

  it('names words marked as needing a source, whose mark does not leave with them', () => {
    const message = aMessage()
    const section = message.sections[1]!
    const marked = markSourceNeed(message, section.id, 0, 10, { id: 'n1', on: '2026-12-20' })
    expect(report(marked).findings.map((finding) => finding.message)).toContain(`“${section.body.slice(0, 10)}” still needs a source.`)
    expect(report(message).findings.some((finding) => finding.message.includes('needs a source'))).toBe(false)
  })

  it('names what still stands in square brackets, in either language, once for a section', () => {
    const message = aMessage()
    message.sections[1]!.body = 'The box is [price]. In Arabic: «[السعر]». Again [price].'
    const said = report(message).findings.map((finding) => finding.message).filter((each) => each.includes('['))
    expect(said).toEqual(['“Baked the same morning” still has “[price]” in it.', '“Baked the same morning” still has “[السعر]” in it.'])
  })

  it('names a string longer than its room in any of its languages, once, and one only where a Format gives room (ADR 0259)', () => {
    const strings = createDocument(MICROCOPY_FORMAT, { id: 's', title: 'Checkout', now: NOW })
    const [skip, other] = strings.sections
    Object.assign(skip!, { title: 'skip_week', body: 'Skip this week', room: 18 })
    Object.assign(other!, { title: 'resume', body: 'Start again {date}', room: 12 })
    strings.translations = [{ id: 'ar', language: 'Arabic', code: 'ar', sections: { [skip!.id]: 'تخطَّ شحنة هذا الأسبوع فقط' } }]
    const said = report(strings).findings.map((finding) => finding.message).filter((each) => each.includes('room'))
    expect(said).toEqual(['“skip_week” is 6 characters longer than its room.'])
    const message = aMessage()
    message.sections[1]!.room = 1
    expect(report(message).findings.some((finding) => finding.message.includes('room'))).toBe(false)
  })

  it('refuses nothing: every one of these is a statement, never a gate', () => {
    const bare = createDocument(MESSAGE_FORMAT, { id: 'm', title: 'Message', now: NOW })
    bare.sections[0]!.body = 'Something, so the deck is not empty.'
    const result = report(bare)
    expect(result.findings.some((finding) => finding.kind === 'missing')).toBe(true)
    expect(result.findings.some((finding) => finding.kind === 'refusal')).toBe(false)
    expect(result.wouldRefuse).toBe(false)
  })

  it('reports none of them for a recipe that declares no checks', () => {
    // The video's report is untouched by this unit, which is the whole point of
    // declaring the checks on the recipe rather than in the report.
    expect(LONG_VIDEO_PUBLISH_RECIPE.handoffChecks).toBeUndefined()
  })
})

describe('the copy as keyed strings — what makes a developer’s pack real', () => {
  it('keys every written section from the document and section titles', async () => {
    const files = await packetFiles(aMessage())
    const json = JSON.parse(files.get('copy-strings.json')!) as Record<string, string>
    expect(json['message.baked-the-same-morning']).toBe('Every loaf leaves the oven before seven.')
    // A section with nothing written in it is not a row: there is nothing to implement.
    expect(Object.values(json)).not.toContain('')
  })

  it('carries the note beside the copy in the sheet a person reads', async () => {
    const message = withNote(aMessage(), 'Sits under the fold.')
    const csv = (await packetFiles(message)).get('copy-strings.csv')!
    expect(csv).toContain('Key')
    expect(csv).toContain('Sits under the fold.')
  })

  it('gives two sections with the same title two different keys', async () => {
    const message = aMessage()
    message.sections[0]!.title = 'Baked the same morning'
    const json = JSON.parse((await packetFiles(message)).get('copy-strings.json')!) as Record<
      string,
      string
    >
    expect(Object.keys(json)).toEqual([
      'message.baked-the-same-morning',
      'message.baked-the-same-morning-2',
    ])
  })

  it('hands over each translation under the same keys, a column in the sheet and a file of its own', () => {
    const message = aMessage()
    const [first, second] = message.sections
    first!.title = 'Opening'
    first!.body = 'Bread.'
    message.translations = [{ id: 'en', language: 'Arabic', code: 'ar', sections: { [second!.id]: 'يخرج كل رغيف قبل السابعة.' } }]
    const files = publishFiles({ recipe: CAMPAIGN_PUBLISH_RECIPE, context: contextFor(message), selection: new Set(['strings']) })
    expect(files.map(({ file }) => file.filename)).toEqual(['copy-strings.csv', 'copy-strings.json', 'copy-strings-ar.json'])
    const [csv, , arabic] = files.map(({ content }) => String(content))
    expect(csv).toContain('"Copy","Arabic","Note"')
    expect(csv).toContain('"Every loaf leaves the oven before seven.","يخرج كل رغيف قبل السابعة."')
    // The one not translated yet is left out, so the page falls back to the copy.
    expect(JSON.parse(arabic!)).toEqual({ 'message.baked-the-same-morning': 'يخرج كل رغيف قبل السابعة.' })
  })

  it('translates the sheet’s headers and never the keys', async () => {
    const arabic = await packetFiles(aMessage(), CAMPAIGN_PUBLISH_RECIPE, 'ar')
    const csv = arabic.get('copy-strings.csv')!
    expect(csv).toContain('المفتاح')
    expect(csv).toContain('message.baked-the-same-morning')
  })

  /** A document an Arabic project starts, with something written in every part (C9-13). */
  const startedInArabic = (format: Format): StudioDocument => {
    const document = createDocument(format, { id: 'msg-1', title: 'Message', now: NOW, language: 'ar' })
    return { ...document, sections: document.sections.map((section) => ({ ...section, body: 'نص' })) }
  }
  const keysOf = async (format: Format) =>
    Object.keys(JSON.parse((await packetFiles(startedInArabic(format), CAMPAIGN_PUBLISH_RECIPE, 'ar')).get('copy-strings.json')!) as object)

  it('keys a part an Arabic page started as the English page’s same part', async () => {
    expect(await keysOf(MESSAGE_FORMAT)).toEqual(['message.proposition', 'message.pillar'])
    expect(await keysOf(findFormat('format.newsletter')!)).toEqual(['message.subject', 'message.dek', 'message.section', 'message.untitled', 'message.section-2'])
  })

  it('names the kind of each string in an Arabic sheet’s own words', async () => {
    const csv = (await packetFiles(startedInArabic(findFormat('format.microcopy')!), CAMPAIGN_PUBLISH_RECIPE, 'ar')).get('copy-strings.csv')!
    expect(csv).toContain('"رسالة الخطأ","رسالة الخطأ","نص"')
    expect(csv).not.toContain('Error message')
  })
})

describe('the three packs are three different things', () => {
  it('gives each recipient a different subset, and every one of them is real', () => {
    const presets = CAMPAIGN_PUBLISH_RECIPE.turnoverPresets!
    const by = (id: string) => presets.find((preset) => preset.id === id)!.itemIds
    // The client chooses between the lines, so the ones set aside go too.
    expect([...by('client')].sort()).toEqual(['copy', 'options'])
    // The designer lays them out: the notes they need are inside the deck, and a carousel's on its sheet (ADR 0258).
    expect([...by('designer')].sort()).toEqual(['copy', 'slides'])
    // The developer implements them, which is what the keyed strings are for.
    expect([...by('developer')].sort()).toEqual(['copy', 'strings'])
  })

  it('names each pack in Arabic too', () => {
    const arabic = publishRecipeFor(CAMPAIGN_PUBLISH_RECIPE, 'ar')
    expect(arabic.turnoverPresets?.map((preset) => preset.label)).toEqual([
      'للعميل',
      'للمصمّم',
      'للمطوّر',
    ])
    // And the machinery is untranslated, exactly as every other overlay leaves it.
    expect(arabic.turnoverPresets?.map((preset) => preset.id)).toEqual([
      'client',
      'designer',
      'developer',
    ])
  })

  it('keeps the writer’s own material off in every pack, the Brief too', () => {
    for (const preset of CAMPAIGN_PUBLISH_RECIPE.turnoverPresets!) {
      for (const itemId of preset.itemIds) {
        const item = CAMPAIGN_PUBLISH_RECIPE.items.find((entry) => entry.id === itemId)!
        expect(item.nature, `${preset.id}/${itemId}`).toBe('out')
      }
    }
  })
})
