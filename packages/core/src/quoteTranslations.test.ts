/** A quote's translations, a draft or attested (ADR 0257 VD-6), and the captions that read them. */
import { describe, expect, it } from 'vitest'
import { derivedCaptions } from './captions'
import { addDoNotTranslate, deliverablesOf, makeDoNotTranslate } from './documentDeliverables'
import { editorHandoffHtml, quoteCardsHtml, quoteCardsText, translationCaptionsText, type DeliverableExportLabels } from './deliverableExports'
import { duplicateDocument, updateSection, type MaterialPassageLink, type StudioDocument } from './document'
import { insertPassageIntoSection, markQuoteEdited, restoreQuote, setExactQuote } from './exactQuotes'
import { parseKtb, serializeKtb } from './ktb'
import { attestedWords, attestQuoteTranslation, quotesToPutIn, removeQuoteTranslation, scriptCaptionBodies, setQuoteTranslation, translationCaptionBodies, translationsOfQuote } from './quoteTranslations'
import { collectionsView, documentChanges, nextRecordState, readDocument, type RecordState } from './sharedProject'
import { projectRecords } from './sharedProject/seed'
import { captureDurableTextRange } from './textRange'
import { DEFAULT_PUBLISH_CHROME } from './publishChrome'
import type { Translation } from './translations'

const NOW = '2026-10-17T09:00:00.000Z'
const ARABIC = 'النهر ارتفع مقدار الثلث'
const ENGLISH = 'The river rose by a third'

const PROJECT = { id: 'p', title: 'P', createdAt: NOW, updatedAt: NOW, documentIds: ['d'], sharedMaterials: [] }
const doc = (body: string, source: string): StudioDocument => ({
  id: 'd', title: 'D', formatId: 'format.article', status: 'draft', createdAt: NOW, updatedAt: NOW,
  sections: [{ id: 's', title: 'Opening', body }],
  materials: [{ id: 'm', title: 'Report', sources: [], body: source }],
})
function quoted(before: string, after: string, words = ARABIC, id = 'link', from?: StudioDocument): StudioDocument {
  const base = from ?? doc(before + after, `${words}.`)
  const landed = insertPassageIntoSection(
    { ...base, materials: [...(from ? base.materials! : []), { id: `m-${id}`, title: 'Report', sources: [], body: `${words}.` }] },
    { materialId: `m-${id}`, materialStart: 0, materialEnd: words.length, sectionId: 's', at: before.length },
    { linkId: id, materialAnchorId: `${id}-m`, manuscriptAnchorId: `${id}-s`, now: NOW },
  )
  if (!landed) throw new Error('not put in')
  return landed.doc
}
const link = (d: StudioDocument, id = 'link') => d.passageLinks!.find((one) => one.id === id)!
const one = (d: StudioDocument, code: string) => translationsOfQuote(link(d)).find((translation) => translation.code === code)!
const attest = (d: StudioDocument, code: string, by: string | null = 'Sara', seen = one(d, code)) => attestQuoteTranslation(d, 'link', code, seen, by, NOW)
const translated = (d: StudioDocument, code: string, text: string, id = 'link') => {
  const written = setQuoteTranslation(d, id, code, text)
  return attestQuoteTranslation(written, id, code, translationsOfQuote(link(written, id)).find((translation) => translation.code === code)!, 'Sara', NOW)
}
const edit = (d: StudioDocument, from: string, to: string) => updateSection(d, 's', { body: d.sections[0]!.body.replace(from, () => to) })

describe('a draft, attested, and a draft again', () => {
  const base = setQuoteTranslation(quoted('He said ', '.'), 'link', 'en', ENGLISH)
  it('starts as a draft; attested, it has the name and the day', () => {
    expect(one(base, 'en')).toEqual({ code: 'en', text: ENGLISH, attested: null })
    expect(one(attest(base, 'en'), 'en').attested).toEqual({ by: 'Sara', on: NOW })
    expect(attestedWords(link(attest(base, 'en')), 'en')).toBe(ENGLISH)
    expect(attestedWords(link(base), 'en')).toBeNull()
  })
  it('is a draft once its words change, and the same words are the ones that were attested', () => {
    const changed = setQuoteTranslation(attest(base, 'en'), 'link', 'en', `${ENGLISH}!`)
    expect(one(changed, 'en').attested).toBeNull()
    expect(attestedWords(link(changed), 'en')).toBeNull()
    expect(one(setQuoteTranslation(changed, 'link', 'en', ENGLISH), 'en').attested?.by).toBe('Sara')
  })
  it('is taken back, and is not attested without a name, without words, or on words the person did not see', () => {
    expect(one(attest(attest(base, 'en'), 'en', null), 'en').attested).toBeNull()
    expect(one(attest(base, 'en', '  '), 'en').attested).toBeNull()
    expect(one(attest(setQuoteTranslation(base, 'link', 'en', ' '), 'en'), 'en').attested).toBeNull()
    const seen = one(base, 'en')
    expect(one(attest(setQuoteTranslation(base, 'link', 'en', 'Other'), 'en', 'Sara', seen), 'en').attested).toBeNull()
  })
  it('holds a language apart from another, and lets go of one whole', () => {
    const two = setQuoteTranslation(attest(base, 'en'), 'link', 'fr', 'Le fleuve')
    expect(translationsOfQuote(link(two)).map(({ code, attested }) => [code, attested !== null])).toEqual([['en', true], ['fr', false]])
    const gone = removeQuoteTranslation(two, 'link', 'en')
    expect(Object.keys(link(gone)).filter((key) => key.includes(':'))).toEqual(['translation:fr'])
  })
})

describe('the original', () => {
  const base = translated(quoted('He said ', '.'), 'en', ENGLISH)
  it('drifting on the page changes nothing; marked as edited it is a new original; restored it is the old one', () => {
    const drifted = edit(base, 'الثلث', 'النصف')
    expect(one(drifted, 'en').attested).not.toBeNull()
    const meant = markQuoteEdited(drifted, 'link')
    expect(link(meant).edited).toContain('النصف')
    expect(one(meant, 'en')).toEqual({ code: 'en', text: ENGLISH, attested: null })
    expect(one(restoreQuote(meant, 'link'), 'en').attested?.by).toBe('Sara')
  })
  it('no longer an exact quote: nothing reads its translation, and it is there when it is one again', () => {
    const off = setExactQuote(base, 'link', false)
    expect(translationsOfQuote(link(off))).toEqual([])
    expect(attestedWords(link(off), 'en')).toBeNull()
    expect(setQuoteTranslation(off, 'link', 'en', 'x')).toBe(off)
    expect(one(setExactQuote(off, 'link', true), 'en')).toEqual(one(base, 'en'))
  })
})

describe('kept, and shared', () => {
  const base = setQuoteTranslation(translated(quoted('He said ', '.'), 'en', ENGLISH), 'link', 'fr', 'Le fleuve')
  it('goes out in a project file and comes back, and a damaged one is left out', () => {
    const back = (d: StudioDocument) => parseKtb(serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0', materials: [], versions: {}, project: { id: 'p', title: 'P', createdAt: NOW, updatedAt: NOW, documentIds: [d.id], sharedMaterials: [], metadata: {} }, documents: [d] })).documents[0]!
    expect(link(back(base))).toEqual(link(base))
    const broken = { ...base, passageLinks: [{ ...link(base), 'attested:en': { words: 1 }, 'translation:fr': 2 } as unknown as MaterialPassageLink] }
    expect(translationsOfQuote(link(back(broken)))).toEqual([{ code: 'en', text: ENGLISH, attested: null }])
  })
  it('stays in a duplicate', () => {
    const copy = duplicateDocument(base, { now: NOW, id: 'e', sectionId: () => 'e-s', ownedId: () => 'o', passageLinkId: () => 'pl', passageMaterialAnchorId: () => 'pa', passageManuscriptAnchorId: () => 'pb' })
    expect(translationsOfQuote(copy.passageLinks![0]!)).toEqual(translationsOfQuote(link(base)))
  })

  /** Two people's changes to one document, each made from what they both began with, as the server
   *  takes them: one after the other, a property at a time. */
  function merged(start: StudioDocument, ...changes: ((d: StudioDocument) => StudioDocument)[]): StudioDocument {
    const collections = projectRecords({ project: PROJECT, documents: [start], takes: {}, cuts: {}, savedLines: [] })
    const view = collectionsView(collections)
    const all = changes.flatMap((change) => documentChanges(view, change(start), () => 'k', start))
    const states = new Map<string, RecordState>()
    for (const op of all) {
      const key = `${op.collection}/${op.id}`
      const next = nextRecordState(states.get(key) ?? { deleted: false, properties: collections[op.collection]![op.id]! } as RecordState, op)
      if (next) states.set(key, next)
    }
    const after = collectionsView(Object.fromEntries(Object.entries(collections).map(([collection, records]) => [collection, Object.fromEntries(Object.entries(records).map(([id, properties]) => [id, (states.get(`${collection}/${id}`) as { properties?: typeof properties } | undefined)?.properties ?? properties]))])))
    return readDocument(after, 'd', { title: start.title, sections: start.sections })!
  }
  const draft = setQuoteTranslation(quoted('He said ', '.'), 'link', 'en', ENGLISH)
  it('two languages written at once are both kept', () => {
    const both = merged(draft, (d) => setQuoteTranslation(d, 'link', 'fr', 'Le fleuve'), (d) => setQuoteTranslation(d, 'link', 'es', 'El río'))
    expect(translationsOfQuote(link(both)).map(({ code }) => code)).toEqual(['en', 'es', 'fr'])
  })
  it('an edit and an attestation at once: neither is lost, and the name is not under words it did not see', () => {
    const editing = (d: StudioDocument) => setQuoteTranslation(d, 'link', 'en', 'The river rose')
    for (const both of [merged(draft, editing, (d) => attest(d, 'en')), merged(draft, (d) => attest(d, 'en'), editing)]) {
      expect(translationsOfQuote(link(both))).toEqual([{ code: 'en', text: 'The river rose', attested: null }])
      expect(link(both)['attested:en']?.words).toBe(ENGLISH)
    }
  })
  it('the original marked as edited by one while another attests: a draft', () => {
    const drifted = edit(draft, 'الثلث', 'النصف')
    const both = merged(drifted, (d) => markQuoteEdited(d, 'link'), (d) => attest(d, 'en'))
    expect(one(both, 'en').attested).toBeNull()
  })
  it('one language let go of leaves the shared record too', () => {
    expect(translationsOfQuote(link(merged(base, (d) => removeQuoteTranslation(d, 'link', 'en')))).map(({ code }) => code)).toEqual(['fr'])
  })
})

const RULES = { charactersPerLine: 200, linesPerCaption: 2 }
const language = (code: string, text: string): Translation => ({ id: 't', language: code, code, sections: text ? { s: text } : {} })

describe('the captions', () => {
  it('of the writing itself: a quote in another language is captioned by its attested words, not by a draft', () => {
    const base = quoted('The report has one line on it. ', ' We asked again, twice, in the same week.')
    expect(derivedCaptions(base, RULES).map((cue) => cue.lines.join(' ')).join(' ')).toContain(ARABIC)
    const draft = setQuoteTranslation(base, 'link', 'en', `${ENGLISH}.`)
    expect(scriptCaptionBodies(draft)[0]!.body).toBe(draft.sections[0]!.body)
    expect(derivedCaptions(attest(draft, 'en'), RULES).map((cue) => cue.lines.join(' '))).toEqual(['The report has one line on it.', `${ENGLISH}.`, 'We asked again, twice, in the same week.'])
    expect(scriptCaptionBodies(translated(base, 'fr', 'Le fleuve'))[0]!.body).toContain(ARABIC)
  })
  it('of Arabic writing with an English quote longer than the writing', () => {
    const words = 'The river rose by a third and nobody in the office was told about it for ten years'
    const d = translated(quoted('كتبوا: ', ' ثم سكتوا.', words), 'ar', 'ارتفع النهر الثلث')
    expect(scriptCaptionBodies(d)[0]!.body).toBe('كتبوا: ارتفع النهر الثلث ثم سكتوا.')
  })
  it('take the whole word with a letter joined to the quote', () => {
    const d = translated(quoted('كتبوا: ', ' ثم سكتوا، ولم يسألهم أحد.', 'tide'), 'ar', 'المد')
    expect(scriptCaptionBodies(edit(d, 'tide', 'tides'))[0]!.body).toBe('كتبوا: المد ثم سكتوا، ولم يسألهم أحد.')
  })

  const inline = translated(quoted('He said ', '. Then he left.', ENGLISH), 'ar', ARABIC)
  const bodyIn = (d: StudioDocument, text: string, code = 'ar') => translationCaptionBodies(d, language(code, text))[0]!.body
  const left = (d: StudioDocument, text: string) => quotesToPutIn(d, d.sections[0]!, language('ar', text)).map(({ words }) => words)
  it('of a translation not written yet: the attested words, with the phrases kept as they are, in order', () => {
    expect(bodyIn(inline, '')).toBe(ARABIC)
    const mark = makeDoNotTranslate('s', { markId: 'k', anchorId: 'ka', now: NOW }, captureDurableTextRange(inline.sections[0]!.body, 0, 7, 'ka')!)
    const marked = { ...inline, deliverables: addDoNotTranslate(deliverablesOf(inline), mark) }
    expect(bodyIn(marked, '')).toBe(`He said\n\n${ARABIC}`)
    expect(bodyIn(setQuoteTranslation(inline, 'link', 'ar', 'غيره'), '')).toBe('')
  })
  it('of a translation that has the words, or kept the original’s', () => {
    expect(bodyIn(inline, `قال ${ARABIC} ثم خرج.`)).toBe(`قال ${ARABIC} ثم خرج.`)
    expect(bodyIn(inline, `قال ${ENGLISH} ثم خرج.`)).toBe(`قال ${ARABIC} ثم خرج.`)
    expect(left(inline, `قال ${ENGLISH} ثم خرج.`)).toEqual([])
  })
  it('of a translation in the writer’s own sentence: that sentence stays, and the words are offered', () => {
    expect(bodyIn(inline, 'قال إن النهر ارتفع ثم خرج.')).toBe('قال إن النهر ارتفع ثم خرج.')
    expect(left(inline, 'قال إن النهر ارتفع ثم خرج.')).toEqual([ARABIC])
    expect(left(setQuoteTranslation(inline, 'link', 'ar', 'غيره'), 'قال إن النهر ارتفع ثم خرج.')).toEqual([])
    expect(left(inline, '')).toEqual([])
  })
  it('a quote that is a paragraph takes that paragraph, and one whose paragraph is blank fills it', () => {
    const whole = translated(quoted('One.\n\n“', '”\n\nThree.', ENGLISH), 'ar', ARABIC)
    expect(bodyIn(whole, 'واحد.\n\nترجمة أخرى\n\nثلاثة.')).toBe(`واحد.\n\n${ARABIC}\n\nثلاثة.`)
    expect(bodyIn(whole, 'واحد.')).toBe(`واحد.\n\n${ARABIC}`)
    const second = translated(quoted('One.\n\nHe said ', '.', ENGLISH), 'ar', ARABIC)
    expect(bodyIn(second, 'واحد.')).toBe(`واحد.\n\n${ARABIC}`)
  })
  it('a word is not found inside a longer one', () => {
    const d = translated(quoted('He said ', '.', 'Yes'), 'ar', 'لا')
    expect(bodyIn(d, 'قال Yesterday ولاحقًا.')).toBe('قال Yesterday ولاحقًا.')
    expect(left(d, 'قال Yesterday ولاحقًا.')).toEqual(['لا'])
  })
  it('a variety of Arabic is Arabic, and another language is not', () => {
    expect(bodyIn(inline, '', 'arz')).toBe(ARABIC)
    expect(bodyIn(inline, '', 'fr')).toBe('')
  })
})

describe('the hand-off', () => {
  const LABELS: DeliverableExportLabels = {
    shotColumns: { ordinal: '#', section: 'Section', passage: 'Passage', start: 'Start', end: 'End', visual: 'Visual', footageType: 'Type', source: 'Source', notes: 'Notes', delivery: 'Delivery' },
    footageTypeLabel: (id) => id, deliveryMarkLabel: (id) => id, hasDeliveryMarks: false,
    screenNoteLabels: (kind) => ({ label: kind, primaryLabel: 'Speaker', secondaryLabel: 'Source', scriptCue: 'FULLSCREEN' }),
    captions: { ...RULES, untimedNote: 'untimed', handoffNote: 'by hand' },
    shortColumns: { ordinal: '#', section: '', title: '', hook: '', coverLine: '', caption: '', duration: '', position: '', end: '', script: '' },
    languageDir: (code) => (code === 'ar' ? 'rtl' : 'ltr'),
  }
  const ARABIC_PAGE = { code: 'ar', dir: 'rtl' } as const
  const ON = '2026-10-17T12:00:00.000Z'
  const carded = (d: StudioDocument): StudioDocument => {
    const { start, end, quote } = link(d).manuscript
    const anchor = captureDurableTextRange(d.sections[0]!.body, start, end, 'n-a')!
    return { ...d, deliverables: { ...deliverablesOf(d), screenNotes: [{ id: 'n', kind: 'quote-card', anchor: { ...anchor, sectionId: 's' }, primary: '', secondary: '', quoteText: quote, createdAt: NOW }] } } as unknown as StudioDocument
  }
  const signed = (d: StudioDocument, code: string, text: string) => {
    const written = setQuoteTranslation(d, 'link', code, text)
    return attestQuoteTranslation(written, 'link', code, one(written, code), 'سارة Adel', ON)
  }
  const both = signed(setQuoteTranslation(quoted('He said ', '.'), 'link', 'fr', 'Le <fleuve>'), 'en', ENGLISH)

  it('a page of the cards has a column for them, each in its own language, with who and when', () => {
    const page = quoteCardsHtml(carded(both), LABELS).content
    expect(page).toContain('<th scope="col">Translation</th>')
    expect(page).toContain(`<td><div dir="ltr" lang="en">${ENGLISH}</div><div class="by" dir="ltr" lang="en">Translation: <bdi`)
    expect(page).toContain('سارة Adel</bdi>, 17 October 2026</div>')
    expect(page).toContain('<div dir="ltr" lang="fr">Le &lt;fleuve&gt;</div><div class="by" dir="ltr" lang="en">Translation: Draft</div>')
    expect(quoteCardsHtml(carded(quoted('He said ', '.')), LABELS).content).not.toContain('Translation')
  })
  it('an Arabic page of them, right to left, with Arabic’s own days', () => {
    const d = carded(signed(quoted('كتبوا: ', '.', ENGLISH), 'ar', ARABIC))
    const page = quoteCardsHtml(d, LABELS, ARABIC_PAGE, { ...DEFAULT_PUBLISH_CHROME, quoteCards: { ...DEFAULT_PUBLISH_CHROME.quoteCards, translationByTemplate: 'الترجمة: {name}، {date}' } }).content
    expect(page).toContain(`<div dir="rtl" lang="ar">${ARABIC}</div><div class="by" dir="rtl" lang="ar">الترجمة: <bdi`)
    expect(page).toContain('، ١٧ أكتوبر ٢٠٢٦</div>')
  })
  it('the text list has them under the quote', () => {
    const list = quoteCardsText(carded(both), LABELS).content.replace(/[\u2066-\u2069]/g, '')
    expect(list).toContain(`1. “${ARABIC}”\n   “${ENGLISH}”\n   Translation: سارة Adel, 17 October 2026\n   “Le <fleuve>”\n   Translation: Draft`)
  })
  it('the hand-off page has them on the card, and in the section where the quote is on none', () => {
    const card = editorHandoffHtml(carded(both), LABELS).content
    expect(card).toContain(`${ARABIC}<div dir="ltr" lang="en">${ENGLISH}</div>`)
    expect(card.split(ENGLISH)).toHaveLength(2)
    const none = editorHandoffHtml(both, LABELS).content
    expect(none).toContain(`“${ARABIC}”</bdi> <bdi dir="ltr" lang="en">“${ENGLISH}”</bdi> Translation: <bdi`)
    expect(editorHandoffHtml(setExactQuote(both, 'link', false), LABELS).content).not.toContain(ENGLISH)
  })
  it('a language’s caption file has the attested words, and not a draft’s', () => {
    const captions = (code: string) => translationCaptionsText(both, language(code, ''), LABELS).content
    expect(captions('en')).toContain(ENGLISH)
    expect(captions('fr')).not.toContain('fleuve')
  })
})
