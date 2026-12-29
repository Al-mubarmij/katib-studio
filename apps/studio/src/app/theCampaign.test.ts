import { describe, expect, it } from 'vitest'
import {
  assembleProductionPacket,
  buildPublishRegistry,
  createDocument,
  createProject,
  documentIsSetAside,
  resolveLiveDocument,
  withDocumentSetAside,
  withLiveDocument,
  isSpokenSurface,
  repurposeTargetsFor,
  selectedPublishItems,
  type ProductionPacket,
  type PublishContext,
  type Sha256Digest,
  type StudioDocument,
} from '@katib/core'
import { publishArchive } from '@katib/core/publishArchive'
import {
  briefProfileFor,
  defaultPublishSelection,
  deliverableSetsForFormat,
  findFormat,
  findProjectType,
  findPublishRecipe,
  formatFor,
  formatsAtDocumentLimit,
  landingSeed,
  listFormats,
  liveDocumentFormatFor,
  LONG_VIDEO_PROJECT_TYPE,
  publishRecipeFor,
  standaloneFormatsFor,
} from '@katib/packs'
import {
  CAMPAIGN_BRIEF_PROFILE,
  CAMPAIGN_PROJECT_TYPE,
  CAMPAIGN_PUBLISH_RECIPE,
  MESSAGE_FORMAT,
} from '@katib/packs/campaign'
import { exportLabelsFor } from '@/pages/editor/deliverables/exportLabels'

/**
 * THE CAMPAIGN — the studio's second production kind, and its first that is not a video
 * (roadmap row 0, ADR 0158; the direction is
 * `reference/copywriting-studio/01-pains-and-answers.md`).
 *
 * The studio had one project type, so nothing ever proved that "project type" was a real
 * seam rather than a word wrapped around the YouTube video. This is that proof, and it is
 * written as four questions:
 *
 *  1. Does the type declare a whole production out of DATA alone — its document, its
 *     brief, its hand off — with no code that knows the word "campaign"?
 *  2. Is it really the campaign that knows itself: one Message, and assets CUT from it
 *     through the seam that already records where every derived section came from?
 *  3. Does it get its OWN hand-off deck, rather than the video's folder?
 *  4. Does every video-shaped instrument stay away BY ITS OWN RULE — the format's surface
 *     and its declared capabilities — rather than because somebody remembered?
 *
 * The video's own packet is pinned unchanged by `packages/core/src/publish.test.ts`, which
 * builds it byte for byte; nothing here touches it.
 */

const NOW = '2026-09-03T09:00:00.000Z'

const sha256: Sha256Digest = async (value) => {
  const bytes = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** A Message with real copy in it, made the way the studio makes one. */
function aMessage(): StudioDocument {
  const seed = landingSeed(CAMPAIGN_PROJECT_TYPE)!
  const message = createDocument(MESSAGE_FORMAT, { id: 'msg-1', title: seed.title, now: NOW })
  message.sections[0]!.body = 'Bread worth the walk.'
  message.sections[1]!.title = 'Baked the same morning'
  message.sections[1]!.body = 'Every loaf leaves the oven before seven.'
  message.materials = [{ id: 'm1', title: 'Customer reviews', sources: [{ id: 'src', text: 'Acme' }], body: 'Their own words.' }]
  message.brief = { fields: { objective: 'Get people through the door.' } }
  return message
}

function contextFor(document: StudioDocument): PublishContext {
  return {
    document,
    // Null on purpose, and it is still a real case this bridge answers rather than
    // crashing on (ADR 0158): a project type may declare no deliverables profile at all.
    // The Campaign no longer is one (ADR 0213) — its own profile is pinned below — and
    // its RECIPE names no deliverable artifact, so the deck reads none of these words.
    labels: exportLabelsFor(null),
    chapterClock: { speakingWpm: 240, heldSecondsForSection: () => 0 },
    briefFields: CAMPAIGN_BRIEF_PROFILE.fields.map((field) => ({ id: field.id, label: field.label })),
    brief: document.brief,
    format: formatFor(document.formatId),
  }
}

/** Hand off a whole campaign — one part per document, the shape a job takes (ADR 0037 §3). */
async function handOff(documents: readonly StudioDocument[], projectTitle = 'Acme bakery launch') {
  const recipe = CAMPAIGN_PUBLISH_RECIPE
  const parts = []
  for (const document of documents) {
    const options = { recipe, context: contextFor(document), selection: defaultPublishSelection(recipe) }
    const assembly = await assembleProductionPacket({
      document,
      format: formatFor(document.formatId),
      definitionId: recipe.id,
      registry: buildPublishRegistry(options),
      generatedAt: NOW,
      sha256,
    })
    // "Refuses nothing" is the assertion, not a formality: the engine refuses a whole
    // packet for an artifact no serializer writes or no item claims (ADR 0021), which is
    // exactly how a recipe copied off the video's would fail.
    expect(assembly.issues.filter((issue) => issue.severity === 'error'), document.title).toEqual([])
    expect(assembly.packet).not.toBeNull()
    parts.push({
      documentTitle: document.title,
      packet: assembly.packet as ProductionPacket,
      items: selectedPublishItems(options),
    })
  }
  const archive = await publishArchive({ recipe, parts, projectTitle, generatedAt: NOW, sha256 })
  return { paths: archive.paths, index: new TextDecoder().decode(archive.bytes) }
}

describe('the type declares a whole production out of pack data', () => {
  it('is registered, offered, and resolves by its stored id', () => {
    expect(findProjectType('project.campaign')).toBe(CAMPAIGN_PROJECT_TYPE)
    expect(CAMPAIGN_PROJECT_TYPE.hidden).toBeUndefined()
    expect(findFormat('format.message')).toBe(MESSAGE_FORMAT)
  })

  it('starts a campaign on its Message, and lands the writer in it', () => {
    const seed = landingSeed(CAMPAIGN_PROJECT_TYPE)
    expect(CAMPAIGN_PROJECT_TYPE.documents).toHaveLength(1)
    expect(seed?.title).toBe('Message')
    expect(seed?.formatId).toBe(MESSAGE_FORMAT.id)
    expect(seed?.landing).toBe(true)
  })

  it('caps nothing, and names the one Message the job is handed over as (ADR 0231)', () => {
    // It capped the Message at one until ADR 0231, on the reasoning that "a second
    // message is a second campaign". The trade says otherwise — a copywriter writes two
    // or three whole alternatives from one brief and culls to the one the client sees —
    // so the cap is gone, and what it was really carrying is declared on its own: which
    // Format the job's LIVE document is. The assets were never capped and still are not.
    expect(CAMPAIGN_PROJECT_TYPE.singleDocumentFormatIds).toBeUndefined()
    expect(CAMPAIGN_PROJECT_TYPE.liveDocumentFormatId).toBe('format.message')
    expect(liveDocumentFormatFor(CAMPAIGN_PROJECT_TYPE)).toBe('format.message')
    expect(formatsAtDocumentLimit(CAMPAIGN_PROJECT_TYPE, ['format.message'])).toEqual([])
  })

  it('offers the second Message from scratch, and no Format is cut into one', () => {
    // Both halves of ADR 0207's declaration, which is what makes `File ▸ Add document ▸
    // Add a Message` live: the Format says it can be born blank, the type says it offers
    // it. A second Message is a whole alternative written from the same brief, not a
    // document cut from the first, which is why it is this seam and not `repurposeTargets`.
    expect(MESSAGE_FORMAT.standaloneCreation).toBe(true)
    expect(CAMPAIGN_PROJECT_TYPE.standaloneFormatIds).toContain('format.message')
    expect(standaloneFormatsFor(CAMPAIGN_PROJECT_TYPE, listFormats())).toContain('format.message')
    for (const format of listFormats()) {
      expect(format.repurposeTargets, format.id).not.toContain('format.message')
    }
  })

  it('hands over the live Message alone, whatever else the job is holding', () => {
    // The record's own resolution, read the way `EditorPage` reads it: the writer's
    // choice, and the first of the Format in the project's order until they make one.
    const job = [
      { id: 'm1', formatId: 'format.message' },
      { id: 'm2', formatId: 'format.message' },
      { id: 'e1', formatId: 'format.newsletter' },
    ]
    const project = createProject({ id: 'campaign', now: NOW })
    expect(resolveLiveDocument(project, job, MESSAGE_FORMAT.id)).toBe('m1')
    expect(resolveLiveDocument(withLiveDocument(project, 'm2'), job, MESSAGE_FORMAT.id)).toBe('m2')
    // A set-aside alternative is not deleted and is not handed over: it stays in the
    // record, and the resolution steps over it.
    const aside = withDocumentSetAside(project, 'm1', true, 'm2')
    expect(resolveLiveDocument(aside, job, MESSAGE_FORMAT.id)).toBe('m2')
    expect(documentIsSetAside(aside, 'm1')).toBe(true)
  })

  it('seeds the Message with the message hierarchy’s own parts', () => {
    const message = createDocument(MESSAGE_FORMAT, { id: 'm', title: 'Message', now: NOW })
    // A proposition and a pillar. Proof and boilerplate are `seed: false` — real proof is
    // gathered rather than started with, and most campaigns are not a press push.
    expect(message.sections.map((section) => section.title)).toEqual(['Proposition', 'Pillar'])
    const roles = MESSAGE_FORMAT.structureTemplate.map((slot) => slot.role)
    expect(roles).toEqual(['proposition', 'pillar', 'proof', 'boilerplate'])
  })

  it('asks the deck’s own front matter, the two rungs (ADR 0192) and the last two (ADR 0226)', () => {
    const profile = briefProfileFor(CAMPAIGN_PROJECT_TYPE.briefProfileId)
    expect(profile).toBe(CAMPAIGN_BRIEF_PROFILE)
    expect(profile?.fields.map((field) => field.id)).toEqual([
      'objective',
      'key-message',
      'audience',
      'call-to-action',
      'tone-of-voice',
      // Six until ADR 0191 split the mandatories in two: one box asking both halves at
      // once cannot be checked, because a check reading it would have to guess which half
      // a line belongs to. The id of the must-say half does not move, so what a writer had
      // already typed stays where it was.
      'mandatories',
      'must-not-say',
      'reader-awareness',
      'market-sophistication',
      // ADR 0226's two, and they are LAST because neither is a question the client
      // answers: one is a fact the client said out loud, the other is the writer's own
      // restatement written back for the client to confirm.
      'last-result',
      'read-back',
    ])
    expect(profile?.mustSayFieldId).toBe('mandatories')
    expect(profile?.mustNotSayFieldId).toBe('must-not-say')
    // The two seams ADR 0226 opened, declared here and on no other profile: the aim that
    // pins above the work, and the field the confirm control sits beside.
    expect(profile?.strategyFieldId).toBe('objective')
    expect(profile?.readBackFieldId).toBe('read-back')
    // The three the video's brief left out on purpose are exactly the three that arrive
    // here (`briefProfiles.ts`'s own header) — and the video's four are untouched.
    const video = briefProfileFor('brief.long-video')
    expect(video?.fields.map((field) => field.id)).toEqual([
      'key-message',
      'audience',
      'call-to-action',
      'angle',
    ])
    // Mandatories have ONE home. The Message could plausibly carry them and does not.
    expect(MESSAGE_FORMAT.structureTemplate.map((slot) => slot.role)).not.toContain('mandatories')
    // A campaign tells no story, so it traces no spine — and pins its own promise line.
    expect(profile?.storySpineFieldId).toBeUndefined()
    expect(profile?.promiseFieldId).toBe('key-message')
    // And the video declares neither of ADR 0226's seams, which is what makes its strip
    // and its brief page exactly what they were.
    expect(video?.strategyFieldId).toBeUndefined()
    expect(video?.readBackFieldId).toBeUndefined()
  })

  it('declares no destination, so it grows no Packaging node', () => {
    // The one assertion that proves YouTube's published limits never leaked out of the
    // production kind that has them. A campaign's own destinations — the ad card, the
    // result row, the inbox row — are the next unit's, each a profile of its own.
    expect(CAMPAIGN_PROJECT_TYPE.packagingProfileId).toBeUndefined()
    expect(CAMPAIGN_PROJECT_TYPE.documentNodes).not.toContain('packaging')
    // `terms` joined the list on 2026-09-04 (ADR 0186) and belongs to every shipped
    // type, not to the video one: a campaign carries the brand's own names and the
    // spelling it has settled on. It is not a destination and carries no published
    // limits, so it takes nothing away from what this assertion is here to prove.
    // `sequence` joined on 2026-09-05 (ADR 0205) and is the other way round: it belongs
    // to this type alone, because only a type declaring a sequence profile has the node.
    // `keywords` joined on 2026-09-11 (ADR 0229) on `terms`' own footing: a keyword sits
    // on a section in every kind of project, so the board reads what is already there.
    // `facts` joined on 2026-12-29 (ADR 0259 point 5): what the campaign claims, and no destination.
    // The Calendar joined on 2026-12-26 (ADR 0258): where its posts stand, by day, and not a place
    // anything is sent from, so it is no destination either.
    expect(CAMPAIGN_PROJECT_TYPE.rootNodes.map((node) => (typeof node === 'string' ? node : node.id))).toEqual([
      'brief',
      'documents',
      'calendar',
      'sequence',
      'materials',
      'facts',
      'terms',
      'keywords',
    ])
  })
})

describe('the campaign knows itself: every asset is cut from the Message', () => {
  it('offers the assets through the same declaration seam a script uses (ADR 0038)', () => {
    const targets = repurposeTargetsFor(MESSAGE_FORMAT, listFormats())
    expect(targets.map((format) => format.id)).toEqual([
      'format.newsletter',
      'format.article',
      'format.x-thread',
      'format.google-search-ad',
      'format.microsoft-search-ad',
      'format.meta-ad',
      // C6's Line sheet (ADR 0214) — the fourth, and the first whose sections are single
      // sentences rather than a piece of writing.
      'format.lines',
      'format.landing-page',
      'format.web-page',
      // The long sales page (ADR 0216), the fourth asset and the first that is a page
      // rather than a piece of writing sent somewhere.
      'format.sales-page',
    ])
    // Every one resolves: the Message promises no asset kind nobody registers.
    for (const target of MESSAGE_FORMAT.repurposeTargets) {
      expect(findFormat(target), target).toBeDefined()
    }
  })

  it('names both assets part 1 promised, and caps only what a destination publishes', () => {
    // Part 1 names the search-ad set and the landing page as the campaign's first two
    // assets, and both were absent ON PURPOSE until an ad set's slots could carry the
    // platform's published caps. They can (ADR 0206, on ADR 0208's counted slot), so the
    // three ad Formats are named and every slot of a search ad declares a cited cap.
    for (const id of ['format.google-search-ad', 'format.microsoft-search-ad', 'format.meta-ad']) {
      expect(MESSAGE_FORMAT.repurposeTargets).toContain(id)
      expect(findFormat(id), id).toBeDefined()
    }
    for (const id of ['format.google-search-ad', 'format.microsoft-search-ad']) {
      const format = findFormat(id)!
      for (const slot of format.structureTemplate) {
        expect(slot.cap, `${id}/${slot.role} ships without a cap`).toBeDefined()
        expect(slot.cap!.limitSource.length, `${id}/${slot.role}`).toBeGreaterThan(24)
      }
    }
    // Meta declares NONE, and that is the point: no first-party Meta limit was reachable
    // on 2026-09-05, and a number we cannot cite is not a cap (`caps.ts`, rule 1).
    for (const slot of findFormat('format.meta-ad')!.structureTemplate) {
      expect(slot.cap, `meta/${slot.role} invented a cap`).toBeUndefined()
    }
    // The landing page is named now too (ADR 0211), and it declares no cap on any slot
    // for the reason that is the finding rather than a gap: a landing page is a page the
    // writer controls end to end, so no destination publishes a length for a headline, a
    // subhead, body copy or a button — and the two fields a search engine does touch have
    // no published length either (`research/landing-page-copy-conventions.md`). A number
    // we cannot cite is not a cap.
    expect(MESSAGE_FORMAT.repurposeTargets).toContain('format.landing-page')
    for (const slot of findFormat('format.landing-page')!.structureTemplate) {
      expect(slot.cap, `landing-page/${slot.role} invented a cap`).toBeUndefined()
    }
  })

  it('puts every campaign asset on the same canvas, so every instrument reaches it', () => {
    // The failure this pins is a real one that reached `main` and came back off it
    // (ADR 0200, reverted by ADR 0201): ad formats declared `editorSurface: 'grid'`, which
    // took them off the single ProseMirror canvas ADR 0014 makes law and took Findings,
    // the craft instruments, Names and terms and the Arabic checks with them.
    // The landing page is in this list rather than in one of its own: it is the same
    // kind of thing (ADR 0211), and the guard that would have caught the reverted work
    // is the guard that has to cover every asset added after it.
    for (const id of [
      'format.google-search-ad',
      'format.microsoft-search-ad',
      'format.meta-ad',
      'format.landing-page',
    ]) {
      const format = findFormat(id)!
      expect(format.editorSurface, id).toBe('prose')
      // And none of the three empties the fields that make a document part of the studio.
      expect(format.previewLenses.length, id).toBeGreaterThan(0)
      expect(format.methodTags.length, id).toBeGreaterThan(0)
      expect(format.deliverableSetIds, id).toEqual(['publish.campaign'])
      // Derive-only: an asset cut from nothing is not an asset of a campaign.
      expect(format.standaloneCreation, id).toBeUndefined()
    }
  })

  it('puts the landing page’s hero first, and the Message’s words where they belong', () => {
    const page = findFormat('format.landing-page')!
    // THE HERO. The one arrangement every source in the pass agrees on: the headline, the
    // subhead and the one action, together, before a visitor scrolls. It is the first
    // three slots and all three are seeded, so a new page opens on them.
    expect(page.structureTemplate.slice(0, 3).map((slot) => slot.role)).toEqual([
      'headline',
      'subhead',
      'cta',
    ])
    for (const slot of page.structureTemplate.slice(0, 3)) {
      expect(slot.seed, slot.role).not.toBe(false)
      expect(slot.max, slot.role).toBe(1)
    }
    // WHERE A MESSAGE'S WORDS LAND. `deriveDocumentFromSource` pours everything it cannot
    // match by role into the first slot with no maximum, so which slot that is decides
    // whether a proposition arrives as the page's body or inside its button. Giving the
    // call to action a maximum is what keeps it out of the way.
    const unbounded = page.structureTemplate.filter((slot) => slot.max === undefined)
    expect(unbounded[0]?.role, 'the body slot must be the first unbounded one').toBe('section')
    // AND BY ROLE. The Message's own Proof sections land in the page's Proof slot rather
    // than in its body, because both call the same thing by the same word (ADR 0039). A
    // seeded slot is the only kind derive can match into, so this one is seeded.
    const proof = page.structureTemplate.find((slot) => slot.role === 'proof')
    expect(proof?.seed).not.toBe(false)
    expect(MESSAGE_FORMAT.structureTemplate.some((slot) => slot.role === 'proof')).toBe(true)
  })

  it('names no asset kind that nothing registers', () => {
    // What this row has always been FOR: `formats.ts`'s header rule that an id here with
    // nothing behind it is a promise rendered as kept. `format.search-ads` is the id the
    // reverted work would have used and no Format has ever carried (ADR 0201).
    expect(MESSAGE_FORMAT.repurposeTargets).not.toContain('format.search-ads')
    // It USED to assert the landing page's absence too, and that assertion is gone rather
    // than moved: ADR 0211 ships `format.landing-page` the same day as its own Format in
    // this same `web` family, so the line would be false the moment that unit lands and
    // would have to be deleted by whoever merged second. A guard that has to be deleted on
    // schedule is not a guard. What remains true and is asserted above is the rule itself.
  })

  it('names the web page, whose stack needed no seam that does not exist (ADR 0210)', () => {
    // The archive's Web Page Section-Stack (§2A:81) as a Format: its five section types
    // are `structureTemplate` rows, which is the schema seam ADR 0026 has carried since
    // typed sections existed. That is why it lands where the ad set had to wait.
    expect(MESSAGE_FORMAT.repurposeTargets).toContain('format.web-page')
    const page = findFormat('format.web-page')
    expect(page).toBeDefined()
    expect(page!.structureTemplate.map((slot) => slot.role)).toEqual([
      'hero',
      'about',
      'feature',
      'pricing',
      'faq',
    ])
    // NOT ONE CAP, and it is the finding rather than an oversight: nobody publishes a
    // maximum for a hero headline, and a number whose source cannot be named is not a cap
    // (ADR 0208's rule 1). The title-tag and meta-description figures that do circulate
    // belong to the search result row, which is a destination profile nobody has built.
    for (const slot of page!.structureTemplate) {
      expect(slot.cap, `web-page/${slot.role} invented a cap`).toBeUndefined()
    }
  })

  it('puts the web page on the same canvas as every other document', () => {
    // The failure this pins reached `main` and came back off it (ADR 0200, reverted by
    // ADR 0201): a copy Format declared `editorSurface: 'grid'`, which took it off the
    // single ProseMirror canvas ADR 0014 makes law and took Findings, the craft
    // instruments, Names and terms and the Arabic checks with it.
    const page = findFormat('format.web-page')!
    expect(page.editorSurface).toBe('prose')
    expect(page.previewLenses.length).toBeGreaterThan(0)
    expect(page.methodTags.length).toBeGreaterThan(0)
    expect(page.deliverableSetIds).toEqual(['publish.campaign'])
    // Derive-only: a page cut from no message is a page with nothing to say.
    expect(page.standaloneCreation).toBeUndefined()
    // Nothing is cut FROM a page, so it names no source role either.
    expect(page.repurposeTargets).toEqual([])
    expect(page.sourceRoleLabel).toBeUndefined()
  })

  it('gives the Message the lanes a campaign really reads, and none of a script’s', () => {
    // Pillars are `threads` doing their real job: declared in the Message, named on the
    // sections of every asset that carries one. Promises cross documents (part 1 §2);
    // takes keep the options every line was chosen over (§6).
    expect(MESSAGE_FORMAT.timelineLanes).toEqual(['threads', 'promises', 'takes'])
    for (const scriptOnly of ['held-beats', 'curves', 'exposure', 'reels', 'sections']) {
      expect(MESSAGE_FORMAT.timelineLanes).not.toContain(scriptOnly)
    }
  })
})

describe('it hands off its own deck, not the video’s folder', () => {
  it('names its own recipe, and every Format in the job vouches for its set', () => {
    expect(CAMPAIGN_PROJECT_TYPE.publishRecipeId).toBe('publish.campaign')
    expect(findPublishRecipe('publish.campaign')).toBe(CAMPAIGN_PUBLISH_RECIPE)
    expect(MESSAGE_FORMAT.deliverableSetIds).toEqual(['publish.campaign'])
    // The three written Formats now declare BOTH sets — the first time a Format belongs
    // to two job kinds. The engine refuses a set a Format has not vouched for (ADR 0021),
    // so without this an asset ticked in a campaign hand off would refuse the folder.
    for (const id of ['format.newsletter', 'format.article', 'format.thread']) {
      const format = findFormat(id)!
      expect(format.deliverableSetIds, format.label).toEqual([
        'publish.long-video',
        'publish.campaign',
      ])
      expect(deliverableSetsForFormat(format).unknownIds, format.label).toEqual([])
    }
    // And the two spoken Formats did NOT join a campaign: a video script is not an asset.
    for (const id of ['format.long-video', 'format.short-video']) {
      expect(findFormat(id)!.deliverableSetIds).toEqual(['publish.long-video'])
    }
  })

  it('assembles the Message and every asset into one deck, and refuses nothing', async () => {
    const message = aMessage()
    const email = createDocument(findFormat('format.newsletter')!, {
      id: 'asset-1',
      title: 'Launch email',
      now: NOW,
    })
    email.sections[0]!.body = 'Bread worth the walk'
    const { paths } = await handOff([message, email])
    // One folder per document, each holding the recipe's `01-copy-deck` line, and the
    // filename carries the document's own title — which is what makes one recipe line a
    // deck rather than a single file (ADR 0037 §3).
    expect([...paths].sort()).toEqual([
      'acme-bakery-launch-2026-09-03/00-START-HERE.html',
      'acme-bakery-launch-2026-09-03/launch-email/01-copy-deck/acme-bakery-launch-launch-email-copy.md',
      // The same words in the form the person implementing them consumes (ADR 0195).
      'acme-bakery-launch-2026-09-03/launch-email/02-for-the-developer/acme-bakery-launch-launch-email-copy-strings.csv',
      'acme-bakery-launch-2026-09-03/launch-email/02-for-the-developer/acme-bakery-launch-launch-email-copy-strings.json',
      'acme-bakery-launch-2026-09-03/message/01-copy-deck/acme-bakery-launch-message-copy.md',
      'acme-bakery-launch-2026-09-03/message/02-for-the-developer/acme-bakery-launch-message-copy-strings.csv',
      'acme-bakery-launch-2026-09-03/message/02-for-the-developer/acme-bakery-launch-message-copy-strings.json',
    ])
    // The writer's own material is DECLARED and OFF — named on the index page, absent from
    // the folder. That is the recipe's two words doing their job.
    for (const held of ['brief.txt', 'research.txt', 'comments.csv']) {
      expect(paths.some((path) => path.endsWith(held)), held).toBe(false)
    }
  })

  it('carries none of the video’s files, whatever is written into the campaign', async () => {
    const { paths } = await handOff([aMessage()])
    for (const video of [
      'teleprompter.txt',
      'shot-list.csv',
      'on-screen-text.csv',
      'captions-untimed.txt',
      'shorts.csv',
      'pronunciation.csv',
      'title-options.txt',
      'chapters.txt',
      'teaser-post.txt',
      'editor-handoff.html',
    ]) {
      expect(paths.some((path) => path.endsWith(video)), video).toBe(false)
    }
  })

  it('offers three per-recipient packs, and no two of them are the same choice', () => {
    // This test used to assert the OPPOSITE — that a campaign offers no packs, "because
    // two of the three have nothing in them". That was true and is not any more: ADR 0195
    // built the artifact the developer's pack was missing (the keyed strings) and gave
    // the client's its own reason to differ (the lines set aside, to choose between). A preset
    // that ticks the same boxes as another preset is a choice that is not one, so the
    // rule the old test protected is kept here as the real assertion.
    const presets = CAMPAIGN_PUBLISH_RECIPE.turnoverPresets ?? []
    expect(presets.map((preset) => preset.id)).toEqual(['client', 'designer', 'developer'])
    const subsets = presets.map((preset) => [...preset.itemIds].sort().join('+'))
    expect(new Set(subsets).size).toBe(presets.length)
    // And every id a preset names is really an item of this recipe.
    for (const preset of presets) {
      for (const itemId of preset.itemIds) {
        expect(CAMPAIGN_PUBLISH_RECIPE.items.some((item) => item.id === itemId), itemId).toBe(true)
      }
    }
  })

  it('has an Arabic overlay that translates the words and never the machinery', () => {
    const arabic = publishRecipeFor(CAMPAIGN_PUBLISH_RECIPE, 'ar')
    expect(arabic).not.toBe(CAMPAIGN_PUBLISH_RECIPE)
    expect(arabic.folders.map((folder) => folder.name)).toEqual(
      CAMPAIGN_PUBLISH_RECIPE.folders.map((folder) => folder.name),
    )
    expect(arabic.items.map((item) => item.id)).toEqual(
      CAMPAIGN_PUBLISH_RECIPE.items.map((item) => item.id),
    )
    expect(arabic.items.flatMap((item) => item.files.map((file) => file.filename))).toEqual(
      CAMPAIGN_PUBLISH_RECIPE.items.flatMap((item) => item.files.map((file) => file.filename)),
    )
    // And it really is translated, not the English object handed back.
    expect(arabic.blurb).not.toBe(CAMPAIGN_PUBLISH_RECIPE.blurb)
    // English is untouched by reference, so an English delivery stays byte-identical.
    expect(publishRecipeFor(CAMPAIGN_PUBLISH_RECIPE, 'en')).toBe(CAMPAIGN_PUBLISH_RECIPE)
  })
})

describe('every video instrument stays away by its own rule', () => {
  it('is not a spoken surface, so nothing prompts, times or captions it', () => {
    expect(isSpokenSurface(MESSAGE_FORMAT)).toBe(false)
    expect(MESSAGE_FORMAT.editorSurface).toBe('prose')
    // No spoken clock to state: a Message is read, at the same cited reading pace the
    // Newsletter uses (ADR 0042 §1).
    expect(MESSAGE_FORMAT.lengthUnit).toBe('words')
    expect(MESSAGE_FORMAT.tempoSource).toBe(findFormat('format.newsletter')?.tempoSource)
  })

  it('cannot be marked as a Short, and declares no video frame', () => {
    // ADR 0149 phase 2b: "Mark as a Short" follows the Format's declared capability.
    expect(MESSAGE_FORMAT.reelCapable).toBeUndefined()
    expect(MESSAGE_FORMAT.aspectRatio).toBeUndefined()
    expect(MESSAGE_FORMAT.defaultFrameKind).toBeUndefined()
  })

  it('leaves as a Word file, because that is what the trade hands over', () => {
    expect(MESSAGE_FORMAT.shipPresets).toContain('export.docx')
    expect(MESSAGE_FORMAT.shipPresets).toContain('export.pdf')
    // And nothing spoken: the autocue preset is a teleprompter's, and captions need a
    // recording a campaign will never have.
    expect(MESSAGE_FORMAT.shipPresets).not.toContain('export.autocue')
    expect(MESSAGE_FORMAT.shipPresets).not.toContain('export.captions-srt')
  })

  /**
   * ADR 0193 — the campaign that knows itself. The three job-wide observations are pack
   * DATA, declared by the project type, and the two roles they read are declared by the
   * Message. Nothing in core, the studio or the Findings panel knows what a campaign is,
   * which is what makes a second project type a data change (CLAUDE.md's
   * feature-availability rule).
   */
  it('declares the three job-wide observations, and the video type declares none', () => {
    expect(CAMPAIGN_PROJECT_TYPE.jobObservations).toEqual(['pillar', 'payoff', 'proof'])
    expect(findProjectType('project.long-video')?.jobObservations).toBeUndefined()
  })

  it('names the Pillar as the job\u2019s lane and the Proof as what a claim rests on', () => {
    expect(MESSAGE_FORMAT.laneRole).toBe('pillar')
    expect(MESSAGE_FORMAT.proofRole).toBe('proof')
    // Both name real slots of this Format, so the findings can read their labels.
    const roles = MESSAGE_FORMAT.structureTemplate.map((slot) => slot.role)
    expect(roles).toContain(MESSAGE_FORMAT.laneRole)
    expect(roles).toContain(MESSAGE_FORMAT.proofRole)
    // And no other first-party Format claims either: a script's beats are not ideas its
    // newsletter must also carry.
    for (const format of listFormats().filter((f) => f.id !== 'format.message')) {
      expect(format.laneRole).toBeUndefined()
      expect(format.proofRole).toBeUndefined()
    }
  })

  it('is not something a writer adds into somebody else’s job', () => {
    // A Message can be born blank since ADR 0231, so the Format's own flag no longer
    // keeps it out of a video's File menu — the TYPE's list does, which is the second
    // half ADR 0207 built for exactly this: the Format says it CAN, the type says who
    // offers it. Strip the Format's flag and this assertion would still hold.
    expect(LONG_VIDEO_PROJECT_TYPE.standaloneFormatIds).not.toContain('format.message')
    expect(standaloneFormatsFor(LONG_VIDEO_PROJECT_TYPE, listFormats())).not.toContain(
      'format.message',
    )
    // And a video script never turns into one: a campaign is a client job, not a cut.
    expect(findFormat('format.long-video')?.repurposeTargets).not.toContain('format.message')
  })
})
