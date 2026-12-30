import { describe, expect, it } from 'vitest'
import {
  createDocument,
  markSourceNeed,
  publishPreflight,
  setHandoffNote,
  type Format,
  type PublishContext,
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
import { jobFiles } from '@/pages/editor/publish/jobFiles'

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

/** What is made of these pages for the folder. */
function madeOf(pages: readonly StudioDocument[], recipe = CAMPAIGN_PUBLISH_RECIPE, languageCode: string | null = null) {
  const delivery = publishRecipeFor(recipe, languageCode)
  return jobFiles({
    project: { id: 'p', title: 'Bakery', documentIds: pages.map(({ id }) => id) },
    title: 'Bakery',
    who: '',
    at: NOW,
    recipe: delivery,
    contexts: pages.map((page) => contextFor(page, recipe, languageCode)),
    typed: pages,
    changedSince: new Set(),
    made: undefined,
    projects: languageCode === 'ar' ? 'ar' : 'en',
    selection: defaultPublishSelection(delivery),
    versionOf: () => undefined,
  }).made
}

/** Its files, by the names they have there. */
function filesOf(page: StudioDocument, recipe = CAMPAIGN_PUBLISH_RECIPE, languageCode: string | null = null): Map<string, string> {
  const { files } = madeOf([page], recipe, languageCode)
  return new Map(recipe.items.flatMap((item) => item.files).map(({ artifactId, filename }) => [filename, String(files[artifactId] ?? '')]))
}

describe('the note the writer wrote for the next person goes out', () => {
  it('prints in the pages, beside the part it belongs to', () => {
    const page = filesOf(withNote(aMessage(), 'Sits under the fold, beside the photo.')).get('pages.html')!
    expect(page).toContain('Baked the same morning')
    expect(page.indexOf('Every loaf leaves the oven')).toBeLessThan(page.indexOf('Sits under the fold, beside the photo.'))
  })

  it('prints an Arabic note as it was written, whichever language the folder is in', () => {
    const note = 'يوضع تحت الطية، بجانب الصورة.'
    expect(filesOf(withNote(aMessage(), note), CAMPAIGN_PUBLISH_RECIPE, 'ar').get('pages.html')).toContain(note)
    expect(filesOf(withNote(aMessage(), note)).get('pages.html')).toContain(note)
  })

  it('is absent where the writer wrote none, with no empty heading left behind', () => {
    expect(filesOf(aMessage()).get('pages.html')!.split('</style>')[1]).not.toContain('Note')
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
      context: { ...contextFor(document, recipe), made: madeOf([document], recipe) },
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
    expect(said).toEqual(['“Baked the same morning” still has “[price]” in it.', '“Baked the same morning” still has «\u2068[السعر]\u2069» in it.'])
    message.translations = [{ id: 'ar', language: 'Arabic', code: 'ar', sections: { [message.sections[1]!.id]: 'العلبة بـ[كم؟]' } }]
    expect(report(message).findings.map((finding) => finding.message)).toContain('“Baked the same morning” still has «\u2068[كم؟]\u2069» in it.')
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
  /** The Message is built into nothing, so what is keyed is a page's own words. */
  const aPage = (): StudioDocument => {
    const page = createDocument(findFormat('format.landing-page')!, { id: 'page-1', title: 'Message', now: NOW })
    const [first, second] = page.sections
    page.sections = [
      { ...first!, body: 'Bread worth the walk.' },
      { ...second!, title: 'Baked the same morning', body: 'Every loaf leaves the oven before seven.' },
    ]
    return page
  }
  const stringsIn = (page: StudioDocument, languageCode: string | null = null) =>
    JSON.parse(filesOf(page, CAMPAIGN_PUBLISH_RECIPE, languageCode).get('strings.json')!) as Record<string, Record<string, string>>

  it('keys every written section from the document and section titles', () => {
    expect(stringsIn(aPage())['message.baked-the-same-morning']).toEqual({ en: 'Every loaf leaves the oven before seven.' })
  })

  it('carries the note beside the copy in the sheet a person reads', () => {
    const csv = filesOf(withNote(aPage(), 'Sits under the fold.')).get('strings.csv')!
    expect(csv).toContain('Key')
    expect(csv).toContain('Sits under the fold.')
  })

  it('gives two sections with the same title two different keys', () => {
    const page = aPage()
    page.sections[0]!.title = 'Baked the same morning'
    expect(Object.keys(stringsIn(page))).toEqual(['message.baked-the-same-morning', 'message.baked-the-same-morning-2'])
  })

  it('hands over each translation in the same row, under the same key', () => {
    const page = aPage()
    const [first, second] = page.sections
    first!.title = 'Opening'
    first!.body = 'Bread.'
    page.translations = [{ id: 'en', language: 'Arabic', code: 'ar', sections: { [second!.id]: 'يخرج كل رغيف قبل السابعة.' } }]
    expect(filesOf(page).get('strings.csv')).toContain('"Every loaf leaves the oven before seven.","يخرج كل رغيف قبل السابعة."')
    // The one not translated yet is left out, so the page falls back to the copy.
    expect(stringsIn(page)).toEqual({
      'message.opening': { en: 'Bread.' },
      'message.baked-the-same-morning': { en: 'Every loaf leaves the oven before seven.', ar: 'يخرج كل رغيف قبل السابعة.' },
    })
  })

  it('translates the sheet’s headers and never the keys', () => {
    const csv = filesOf(aPage(), CAMPAIGN_PUBLISH_RECIPE, 'ar').get('strings.csv')!
    expect(csv).toContain('المفتاح')
    expect(csv).toContain('message.baked-the-same-morning')
  })

  /** A document an Arabic project starts, with something written in every part (C9-13). */
  const startedInArabic = (format: Format): StudioDocument => {
    const document = createDocument(format, { id: 'msg-1', title: 'Message', now: NOW, language: 'ar' })
    return { ...document, sections: document.sections.map((section) => ({ ...section, body: 'نص' })) }
  }

  it('keys a part an Arabic page started as the English page’s same part', () => {
    const format = findFormat('format.landing-page')!
    expect(Object.keys(stringsIn(startedInArabic(format), 'ar'))).toEqual(['headline', 'subhead', 'call-to-action', 'section', 'proof', 'objections', 'closing-call-to-action'].map((part) => `message.${part}`))
  })

  it('has no string of the Message, which nobody builds', () => {
    expect(filesOf(aMessage()).get('strings.csv')).toBe('')
  })

  it('names the kind of each string in an Arabic sheet’s own words', () => {
    const csv = filesOf(startedInArabic(findFormat('format.microcopy')!), CAMPAIGN_PUBLISH_RECIPE, 'ar').get('strings.csv')!
    expect(csv).toContain('"رسالة الخطأ"')
    expect(csv).not.toContain('Error message')
  })
})

describe('the three packs are three different things', () => {
  it('gives each recipient a different subset, and every one of them is real', () => {
    const presets = CAMPAIGN_PUBLISH_RECIPE.turnoverPresets!
    const by = (id: string) => presets.find((preset) => preset.id === id)!.itemIds
    // The client chooses between the lines, so the ones set aside go too.
    expect([...by('client')].sort()).toEqual(['options', 'pages'])
    // The designer lays them out: the notes they need are inside the deck, and a carousel's on its sheet (ADR 0258).
    expect([...by('designer')].sort()).toEqual(['pages', 'pictures', 'slides'])
    // The developer implements them, which is what the keyed strings are for.
    expect([...by('developer')].sort()).toEqual(['pages', 'pictures', 'strings'])
    // Whoever buys the ads has the ads, and whoever sends has what is sent.
    expect([...by('ads')].sort()).toEqual(['ads', 'pictures'])
    expect([...by('emails')].sort()).toEqual(['emails', 'messages'])
  })

  it('names each pack in Arabic too', () => {
    const arabic = publishRecipeFor(CAMPAIGN_PUBLISH_RECIPE, 'ar')
    expect(arabic.turnoverPresets?.map((preset) => preset.label)).toEqual([
      'للعميل',
      'للمصمّم',
      'للمطوّر',
      'لمن يشتري الإعلانات',
      'لمن يرسل الرسائل',
    ])
    // And the machinery is untranslated, exactly as every other overlay leaves it.
    expect(arabic.turnoverPresets?.map((preset) => preset.id)).toEqual([
      'client',
      'designer',
      'developer',
      'ads',
      'emails',
    ])
  })

  it('keeps the writer’s own material off in every pack, the Brief too, but for the lines the client chooses between', () => {
    for (const preset of CAMPAIGN_PUBLISH_RECIPE.turnoverPresets!) {
      for (const itemId of preset.itemIds) {
        const item = CAMPAIGN_PUBLISH_RECIPE.items.find((entry) => entry.id === itemId)!
        expect(item.nature, `${preset.id}/${itemId}`).toBe(itemId === 'options' ? 'internal' : 'out')
      }
    }
  })
})
