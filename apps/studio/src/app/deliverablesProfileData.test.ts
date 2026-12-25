/**
 * A PROFILE CARRIES THE DATA ITS OWN NODES NEED (ADR 0213) — the guard that makes the
 * video-shaped halves of `DeliverablesProfile` safe to leave undeclared.
 *
 * ADR 0025 made the deliverable set DATA per project type; every field of it was still
 * required, so a second production kind could only declare a profile by answering
 * questions about a shoot it never has — which is why the Campaign declared none at all
 * (ADR 0158) and had no Deliverables view. The fields a node needs are now optional and
 * PAIRED with the node that reads them (`NODE_DATA_NEEDS`), and this file is the other
 * half of that: the pairing is checked for every registered profile, so "optional" can
 * never become a node with nothing behind it.
 *
 * It also pins the video profile's own list, node for node. The claim this unit makes is
 * that a YouTube project's page did not move, and a list written down is how a later
 * reader checks it rather than trusts it.
 */
import { describe, expect, it } from 'vitest'
import {
  LONG_VIDEO_DELIVERABLES_PROFILE,
  LONG_VIDEO_PROJECT_TYPE,
  deliverableNodesFor,
  deliverablesProfileFor,
  dubbingWordsFor,
  formatFor,
  listDeliverablesProfiles,
  profileDataGaps,
  type DeliverablesProfile,
} from '@katib/packs'
import {
  CAMPAIGN_DELIVERABLES_PROFILE,
  CAMPAIGN_PROJECT_TYPE,
  MESSAGE_FORMAT,
} from '@katib/packs/campaign'
import { exportLabelsFor } from '@/pages/editor/deliverables/exportLabels'

describe('every shipped deliverables profile', () => {
  it('carries the data each node it declares reads', () => {
    for (const profile of listDeliverablesProfiles()) {
      expect({ id: profile.id, gaps: profileDataGaps(profile) }).toEqual({
        id: profile.id,
        gaps: [],
      })
    }
  })

  it('has the words of a dubbing script where it declares one, and only there', () => {
    for (const profile of listDeliverablesProfiles()) {
      const declared = profile.nodes.some(({ id }) => id === 'deliverable.dubbing-script')
      expect([profile.id, dubbingWordsFor(profile.id) !== null, dubbingWordsFor(profile.id, 'ar') !== null]).toEqual([profile.id, declared, declared])
    }
  })

  it('catches a profile that declares a node and leaves its data undeclared', () => {
    // The guard has to be able to fail, or it says nothing. A shot list with no columns
    // is exactly the mistake the optional fields make possible.
    const broken: DeliverablesProfile = {
      id: 'deliverables.broken',
      label: 'Broken',
      nodes: [{ id: 'deliverable.shot-list', label: 'Shot list', blurb: '' }],
      languages: [],
      arabicRegisters: [],
      numeralSystems: [],
      scriptNumerals: [],
      calendars: [],
    }
    expect(profileDataGaps(broken)).toEqual([
      'deliverable.shot-list needs shotColumns',
      'deliverable.shot-list needs shotListNote',
      'deliverable.shot-list needs footageTypes',
    ])
  })
})

describe('the YouTube video profile, unchanged', () => {
  it('offers its ten nodes in order', () => {
    expect(LONG_VIDEO_DELIVERABLES_PROFILE.nodes.map((node) => node.id)).toEqual([
      'deliverable.shot-list',
      'deliverable.on-screen-text',
      'deliverable.quote-cards',
      'deliverable.captions',
      'deliverable.translations',
      'deliverable.dubbing-script',
      'deliverable.pronunciation',
      'deliverable.shorts',
      'deliverable.teaser',
      'deliverable.handoff',
    ])
    expect(LONG_VIDEO_PROJECT_TYPE.deliverablesProfileId).toBe('deliverables.long-video')
  })

  it('still declares every field the shoot paperwork reads', () => {
    const profile = LONG_VIDEO_DELIVERABLES_PROFILE
    expect(profile.shotColumns?.footageType).toBe('Footage type')
    expect(profile.shotListNote).toContain('one row')
    expect(profile.footageTypes?.length).toBe(10)
    expect(profile.deliveryMarks?.length).toBe(7)
    expect(profile.screenNotes?.map((spec) => spec.kind)).toEqual(['lower-third', 'quote-card'])
    expect(profile.defaultGraphicHoldSeconds).toBe(5)
    expect(profile.captions?.charactersPerLine.value).toBe(42)
    expect(profile.shortColumns?.coverLine).toBe('Cover line')
    expect(profile.shortFrame).toEqual({ label: 'Short', aspectWidth: 9, aspectHeight: 16 })
  })

  it('hands the same words to the serializers as it always did', () => {
    const labels = exportLabelsFor(LONG_VIDEO_DELIVERABLES_PROFILE)
    expect(labels.shotColumns).toEqual(LONG_VIDEO_DELIVERABLES_PROFILE.shotColumns)
    expect(labels.shortColumns).toEqual(LONG_VIDEO_DELIVERABLES_PROFILE.shortColumns)
    expect(labels.hasDeliveryMarks).toBe(true)
    expect(labels.captions.charactersPerLine).toBe(42)
    expect(labels.footageTypeLabel('footage.stock')).toBe('Stock')
  })
})

describe('the Campaign profile', () => {
  it('is what the type declares, and it hands over one thing', () => {
    expect(CAMPAIGN_PROJECT_TYPE.deliverablesProfileId).toBe('deliverables.campaign')
    expect(deliverablesProfileFor('deliverables.campaign')).toBe(CAMPAIGN_DELIVERABLES_PROFILE)
    expect(CAMPAIGN_DELIVERABLES_PROFILE.nodes.map((node) => node.id)).toEqual([
      'deliverable.translations',
    ])
  })

  it('declines every field that belongs to a shoot', () => {
    const profile: DeliverablesProfile = CAMPAIGN_DELIVERABLES_PROFILE
    expect(profile.shotColumns).toBeUndefined()
    expect(profile.shotListNote).toBeUndefined()
    expect(profile.shortColumns).toBeUndefined()
    expect(profile.shortFrame).toBeUndefined()
    expect(profile.teaserFrame).toBeUndefined()
    expect(profile.footageTypes).toBeUndefined()
    expect(profile.deliveryMarks).toBeUndefined()
    expect(profile.screenNotes).toBeUndefined()
    expect(profile.captions).toBeUndefined()
    expect(profile.defaultGraphicHoldSeconds).toBeUndefined()
  })

  it('writes in the same languages, with the same Arabic choices, as any other kind', () => {
    // The list is BCP 47 and shared (`WRITTEN_LANGUAGES`), not copied — which language a
    // campaign runs in is not a fact about video, and two copies would drift.
    expect(CAMPAIGN_DELIVERABLES_PROFILE.languages).toBe(LONG_VIDEO_DELIVERABLES_PROFILE.languages)
    expect(CAMPAIGN_DELIVERABLES_PROFILE.arabicRegisters).toBe(
      LONG_VIDEO_DELIVERABLES_PROFILE.arabicRegisters,
    )
    expect(CAMPAIGN_DELIVERABLES_PROFILE.numeralSystems).toBe(
      LONG_VIDEO_DELIVERABLES_PROFILE.numeralSystems,
    )
  })

  it('offers its node to the Message and to every asset cut from it', () => {
    const ids = (formatId: string) =>
      deliverableNodesFor(CAMPAIGN_DELIVERABLES_PROFILE, formatFor(formatId)).map((n) => n.id)
    expect(ids(MESSAGE_FORMAT.id)).toEqual(['deliverable.translations'])
    // A Newsletter written as a campaign asset carries it too — the node requires nothing
    // of the surface, because every asset is handed over in the languages it runs in.
    expect(ids('format.newsletter')).toEqual(['deliverable.translations'])
  })

  it('names no shoot vocabulary to the serializers, and prints no borrowed heading', () => {
    const labels = exportLabelsFor(CAMPAIGN_DELIVERABLES_PROFILE)
    expect(labels.shotColumns.footageType).toBe('')
    expect(labels.hasDeliveryMarks).toBe(false)
    expect(labels.captions.charactersPerLine).toBe(0)
    // An unknown id still prints itself rather than disappearing.
    expect(labels.footageTypeLabel('footage.stock')).toBe('footage.stock')
  })
})
