/** Which Arabic a passage is in, and "Do not check" (ADR 0257 VD-18): what a paragraph keeps, what the
 *  checks ask of it, and what each file says. */
import { describe, expect, it } from 'vitest'
import { stemLexicon } from './arabicSpelling'
import { runChecks, type CheckFinding } from './checks'
import type { DeliverableExportLabels } from './deliverableExports'
import { captionsText, editorHandoffHtml, translationCaptionsText } from './deliverableExports'
import { deriveDocumentFromSource } from './deriveDocument'
import { updateSection, type Section, type StudioDocument } from './document'
import { dubbingDapt, dubbingScript, type DubbingWords } from './dubbingScript'
import { findChangedQuotes, insertPassageIntoSection } from './exactQuotes'
import { manuscriptBlocks } from './export'
import { manuscriptPrintHtml } from './printHtml'
import { parseKtb, serializeKtb } from './ktb'
import type { KtbBundle } from './ktbFormat'
import { paragraphDirectionAt, paragraphSpanAt, readParagraphDirections, remapParagraphDirections, setParagraphDirection, type ParagraphDirectionSpan, type ParagraphSettings } from './paragraphDirection'
import { asEachPassageAsks } from './passageChecks'
import { dialectOf, dialectOfScript, inItsVariety } from './passageVariety'
import { createProject } from './project'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import { promoteShortToDocument } from './shortDocument'
import { spokenStretches } from './spokenText'
import { addTakeForSection, chooseTakeForSection } from './takes'
import { toEmailHtml, toPlainText } from './textExports'
import type { Translation } from './translations'
import type { Format } from './types'
import { formsOfName, readForNames, wordsInTwoForms } from './writtenForms'

const NOW = '2026-12-24T09:00:00.000Z'
/** A span on each paragraph named, by its first words. */
const on = (body: string, set: Record<string, ParagraphSettings>): ParagraphDirectionSpan[] =>
  readParagraphDirections(Object.entries(set).map(([words, settings]) => ({ start: body.indexOf(words), end: body.length, ...settings })), body)
const doc = (sections: (Partial<Section> & { body: string })[], more: Partial<StudioDocument> = {}): StudioDocument => ({
  id: 'd', title: 'النهر', formatId: 'format.long-video', status: 'draft', createdAt: NOW, updatedAt: NOW,
  sections: sections.map((section, index) => ({ id: `s${index}`, title: 'البداية', ...section })), ...more,
})

// The Egyptian has a word the list knows with other letters (قريه), which is right as it stands there.
const EGYPTIAN = 'روحنا قريه جنب النيل ومحدش قال لنا حاجة.'
const STANDARD = 'زرنا قريه في الجنوب ثم عدنا.'
const BODY = `${EGYPTIAN}\n\n${STANDARD}`
const STEMS = stemLexicon(['قرية', 'في', 'على', 'الجنوب', 'ثم'])
const FORMAT = { id: 'format.long-video', timelineLanes: [], editorSurface: 'teleprompter' } as unknown as Format

describe('a paragraph', () => {
  it('keeps its Arabic and "Do not check" beside its direction, and nothing it does not know', () => {
    const body = 'one\n\ntwo'
    expect(readParagraphDirections([{ start: 0, end: 3, dir: 'rtl', lang: 'arz', unchecked: true, other: 1 }, { start: 5, end: 8, lang: 'not a tag', unchecked: 'yes', dir: 'up' }], body))
      .toEqual([{ start: 0, end: 3, dir: 'rtl', lang: 'arz', unchecked: true }])
    const spans = readParagraphDirections([{ start: 5, end: 8, lang: 'apc' }], body)
    expect(paragraphSpanAt(spans, 6)).toEqual({ start: 5, end: 8, lang: 'apc' })
    expect(paragraphDirectionAt(spans, 6)).toBeNull()
  })
  it('reads the spans of an older file to the byte', () => {
    expect(JSON.stringify(readParagraphDirections([{ start: 0, end: 3, dir: 'rtl' }], 'one\n\ntwo'))).toBe('[{"start":0,"end":3,"dir":"rtl"}]')
  })
  it('keeps the rest when its direction is set and cleared, and moves with the words', () => {
    const body = 'one\n\ntwo'
    const spans = setParagraphDirection(body, [{ start: 0, end: 3, lang: 'arz', unchecked: true }], 1, 'ltr')
    expect(spans).toEqual([{ start: 0, end: 3, dir: 'ltr', lang: 'arz', unchecked: true }])
    expect(setParagraphDirection(body, spans, 1, null)).toEqual([{ start: 0, end: 3, lang: 'arz', unchecked: true }])
    expect(remapParagraphDirections(spans, body, 'zero\n\none\n\ntwo')).toEqual([{ start: 6, end: 9, dir: 'ltr', lang: 'arz', unchecked: true }])
  })
})

describe('where a paragraph’s words go', () => {
  const told = doc([{ id: 'a', role: 'body', body: BODY, paragraphDirections: on(BODY, { روحنا: { lang: 'arz', unchecked: true } }) }])
  const spans = told.sections[0]!.paragraphDirections!
  let n = 0
  const mintId = () => `new-${(n += 1)}`

  it('goes with them through the .ktb, and a file from before it reads as it did', () => {
    const file = (given: StudioDocument): KtbBundle => ({
      ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0.0.0',
      project: { ...createProject({ id: 'p', now: NOW, title: 'P' }), documentIds: [given.id] },
      documents: [given], materials: [], versions: {}, cuts: {}, takes: {}, savedLines: [], projects: [],
    })
    expect(parseKtb(serializeKtb(file(told))).documents[0]!.sections[0]!.paragraphDirections).toEqual(spans)
    const older = doc([{ body: BODY, paragraphDirections: [{ start: 0, end: EGYPTIAN.length, dir: 'rtl' }] }])
    const text = serializeKtb(file(older))
    expect(text).not.toContain('unchecked')
    expect(serializeKtb(parseKtb(text))).toBe(text)
  })

  it('goes with them into a document made from the script, and into a Short', () => {
    const made = deriveDocumentFromSource({ source: told, target: { ...FORMAT, id: 'format.newsletter', label: 'Newsletter', structureTemplate: [{ role: 'body', label: 'Body' }] }, now: NOW, mintId })
    const copy = made.sections.find((section) => section.body === BODY)!
    expect(copy.paragraphDirections).toEqual(spans)
    expect(copy.paragraphDirections).not.toBe(spans)
    const short = promoteShortToDocument({ source: told, section: told.sections[0]!, plan: { hook: '', title: '', caption: '', coverLine: '' } as never, format: { ...FORMAT, label: 'Short', structureTemplate: [] }, now: NOW, mintId })
    expect(short.sections.at(-1)!.paragraphDirections).toEqual(spans)
  })

  it('goes with them when the section is split in two and joined again', () => {
    const split = splitSectionAt(told, 'a', EGYPTIAN.length + 2, { mintId })
    expect(split.sections.map((section) => section.paragraphDirections)).toEqual([spans, undefined])
    expect(joinSectionWithNext(split, 'a').sections[0]!.paragraphDirections).toEqual(spans)
  })

  it('stays on the paragraph in its place when another take is used, and is there when the first comes back', () => {
    const filed = addTakeForSection({ anchors: [], takes: [] }, told.sections[0]!, { mint: mintId, now: NOW })
    const other = updateSection(told, 'a', { body: `رحنا قرية تانية.\n\n${STANDARD}` })
    expect(other.sections[0]!.paragraphDirections).toEqual([{ start: 0, end: 16, lang: 'arz', unchecked: true }])
    const back = chooseTakeForSection(filed, filed.takes[0]!.id, other.sections[0]!, { mint: mintId, now: NOW })!
    expect(updateSection(other, 'a', { body: back.body }).sections[0]).toEqual(told.sections[0])
  })

  it('is read out in the voice of that Arabic', () => {
    expect(spokenStretches(told).map(({ text, variety }) => [text.slice(0, 5), variety])).toEqual([['روحنا', 'arz'], ['زرنا ', undefined]])
  })
})

describe('which Arabic', () => {
  it('is the paragraph’s own, else the script’s, and a dialect only where one was said', () => {
    expect(dialectOf(undefined, undefined)).toBeUndefined()
    expect(dialectOf(undefined, 'ar')).toBeUndefined()
    expect(dialectOf(undefined, 'arz')).toBe('arz')
    expect(dialectOf({ lang: 'ar' }, 'arz')).toBeUndefined()
    expect(dialectOf({ lang: 'apc' }, 'arz')).toBe('apc')
  })
  it('leaves a document with no dialect the very one it was', () => {
    const plain = doc([{ body: BODY }, { body: BODY, paragraphDirections: on(BODY, { [STANDARD]: { dir: 'rtl', unchecked: true } }) }])
    expect(inItsVariety(plain, undefined)).toBe(plain)
    expect(inItsVariety(plain, 'ar')).toBe(plain)
  })
  it('says it on each Arabic paragraph of a script in a dialect, and on no English one', () => {
    const body = `${EGYPTIAN}\n\nMeanwhile, in London.\n\n${STANDARD}`
    const resolved = inItsVariety(doc([{ body, paragraphDirections: on(body, { [STANDARD]: { lang: 'ar' }, Meanwhile: { lang: 'arz', dir: 'ltr' } }) }]), 'arz')
    expect(resolved.sections[0]!.paragraphDirections).toEqual(on(body, { [EGYPTIAN]: { lang: 'arz' }, Meanwhile: { dir: 'ltr' } }))
    expect(dialectOfScript(resolved)).toBeUndefined()
    expect(dialectOfScript(inItsVariety(doc([{ body: BODY }]), 'arz'))).toBe('arz')
    expect(dialectOfScript(inItsVariety(doc([{ body: `${EGYPTIAN}\n\nA long English paragraph, and more of it than the Arabic has. ${'More. '.repeat(20)}` }]), 'arz'))).toBeUndefined()
  })
})

const run = (inputs: Parameters<typeof runChecks>[1] = {}) => (d: StudioDocument) => runChecks(d, { arabicStems: STEMS, ...inputs })
const asked = (d: StudioDocument, script?: string, inputs: Parameters<typeof runChecks>[1] = {}): CheckFinding[] => asEachPassageAsks(d, run(inputs)(d), script, run(inputs))
const unknown = (found: readonly CheckFinding[]) => found.filter(({ unknownWord }) => unknownWord).map(({ at }) => at!.start)

describe('the checks that assume the standard', () => {
  it('ask nothing of an Egyptian passage, and still ask the standard one beside it', () => {
    const bare = doc([{ body: BODY }])
    const inEgyptian = BODY.indexOf('قريه')
    const inStandard = BODY.lastIndexOf('قريه')
    expect(unknown(asked(bare))).toEqual([inEgyptian, inStandard])
    expect(unknown(asked(doc([{ body: BODY, paragraphDirections: on(BODY, { [EGYPTIAN]: { lang: 'arz' } }) }])))).toEqual([inStandard])
  })
  it('ask nothing of a script in a dialect, but for a passage the writer says is standard', () => {
    expect(unknown(asked(doc([{ body: BODY }]), 'arz'))).toEqual([])
    expect(unknown(asked(doc([{ body: BODY, paragraphDirections: on(BODY, { [STANDARD]: { lang: 'ar' } }) }]), 'arz'))).toEqual([BODY.lastIndexOf('قريه')])
  })
  it('leave an unstated script and a standard one exactly as they were', () => {
    const d = doc([{ body: BODY }])
    expect(asked(d)).toEqual(run()(d))
    expect(asked(d, 'ar')).toEqual(run()(d))
  })
  it('are the only ones: what is the same in every Arabic is still asked, and English beside it', () => {
    const body = 'روحنا قريــه  جنب النيل.\n\nIn order to  see it, we basically went very early.'
    const kinds = (script?: string) => asked(doc([{ title: 'x', body }]), script).filter(({ unknownWord }) => !unknownWord)
    expect(kinds('arz')).toEqual(kinds())
    expect(kinds('arz').some(({ check, at }) => check === 'arabic' && at!.start < 20)).toBe(true)
    expect(kinds('arz').some(({ check }) => check === 'filler')).toBe(true)
  })
})

describe('"Do not check"', () => {
  const english = 'In order to win, we basically need to basically win very very  soon .'
  const arabic = 'زرنا قريــه  في الجنوب، زرنا قريه في الجنوب , ثم عدنا.'
  it('stops every check there, in either language, and nowhere else', () => {
    for (const words of [english, arabic]) {
      const other = 'The river is quiet tonight and the boats are gone.'
      const body = `${other}\n\n${words}`
      const before = asked(doc([{ body }]))
      expect(before.filter(({ at }) => at && at.start >= body.indexOf(words)).length).toBeGreaterThan(2)
      const after = asked(doc([{ body, paragraphDirections: on(body, { [words]: { unchecked: true } }) }]))
      expect(after).toEqual(asked(doc([{ body: `${other}\n\n${' '.repeat(words.length)}` }])))
    }
  })
  it('takes no word of it into an echo elsewhere, and does not make the next paragraph the opening', () => {
    const body = 'Granite holds the harbour wall.\n\nGranite was brought by boat. There are many reasons the harbour matters to them.'
    const [first] = body.split('\n\n')
    const before = asked(doc([{ body }]))
    expect(before.some(({ check, message }) => check === 'echo' && /granite/i.test(message))).toBe(true)
    const after = asked(doc([{ body, paragraphDirections: on(body, { [first!]: { unchecked: true } }) }]))
    expect(after.some(({ check, message }) => check === 'echo' && /granite/i.test(message))).toBe(false)
    expect(after.every((finding) => before.some((was) => was.message === finding.message && was.at?.start === finding.at?.start))).toBe(true)
  })
  it('leaves a must-say line written only there said, and one written nowhere missing', () => {
    const body = `${EGYPTIAN}\n\nCall us on Sunday.`
    const spans = on(body, { Call: { unchecked: true } })
    const missing = (mustSay: string[]) => asked(doc([{ body, paragraphDirections: spans }]), undefined, { mustSay }).filter(({ check }) => check === 'must-say')
    expect(missing(['Call us'])).toEqual([])
    expect(missing(['Write to us'])).toHaveLength(1)
  })
  it('reads no name there, and Change all changes none', () => {
    const body = 'Dana met Danah.\n\nDanah left.'
    const spans = on(body, { 'Danah left': { unchecked: true } })
    const places = (paragraphDirections?: ParagraphDirectionSpan[]) =>
      readForNames(doc([{ body, ...(paragraphDirections && { paragraphDirections }) }])).fields.find(({ field }) => field === 'body')!.quotes
    expect(places(spans)).toEqual([{ start: body.indexOf('Danah left'), end: body.length, unchecked: true }])
    expect(places()).toEqual([])
    const forms = 'جاء احمد.\n\nثم رحل أحمد.'
    const count = (paragraphDirections?: ParagraphDirectionSpan[]) => wordsInTwoForms(doc([{ body: forms, ...(paragraphDirections && { paragraphDirections }) }]), []).length
    expect(count()).toBe(1)
    expect(count(on(forms, { ثم: { unchecked: true } }))).toBe(0)
    const named = (paragraphDirections?: ParagraphDirectionSpan[]) =>
      formsOfName(readForNames(doc([{ title: '', body: forms, ...(paragraphDirections && { paragraphDirections }) }])), ['أحمد'], {}).map(({ text, places }) => [text, places.length])
    expect(named()).toEqual([['أحمد', 1], ['احمد', 1]])
    expect(named(on(forms, { ثم: { unchecked: true } }))).toEqual([['أحمد', 0], ['احمد', 1]])
  })
  it('says nothing of a quote changed there', () => {
    const base: StudioDocument = { ...doc([{ body: 'He said  and left.\n\nThen.' }]), materials: [{ id: 'm', title: 'Report', sources: [], body: 'the river rose by a third' }] }
    const put = insertPassageIntoSection(base, { materialId: 'm', materialStart: 0, materialEnd: 25, sectionId: 's0', at: 8 }, { linkId: 'l', materialAnchorId: 'a', manuscriptAnchorId: 'b', now: NOW })!.doc
    const changed = updateSection(put, 's0', { body: put.sections[0]!.body.replace('river', 'rivers') })
    const both = (d: StudioDocument) => asEachPassageAsks(d, [...run()(d), ...findChangedQuotes(d)], undefined, run()).filter(({ check }) => check === 'quote')
    expect(both(changed)).toHaveLength(1)
    const { body } = changed.sections[0]!
    expect(both(updateSection(changed, 's0', { paragraphDirections: on(body, { 'He said': { unchecked: true } }) }))).toEqual([])
  })
})

const LABELS: DeliverableExportLabels = {
  shotColumns: { ordinal: '#', section: 'Section', passage: 'Passage', start: 'Start', end: 'End', visual: 'Visual', footageType: 'Type', source: 'Source', notes: 'Notes', delivery: 'Delivery' },
  footageTypeLabel: (id) => id, deliveryMarkLabel: (id) => id, hasDeliveryMarks: false,
  screenNoteLabels: (kind) => ({ label: kind, primaryLabel: '', secondaryLabel: '', scriptCue: '' }),
  captions: { charactersPerLine: 42, linesPerCaption: 2, untimedNote: 'Untimed.', handoffNote: 'Hand off.' },
  shortColumns: {} as DeliverableExportLabels['shortColumns'],
  variety: (tag) => ({ arz: 'Arabic (Egyptian)', apc: 'Arabic (Levantine)' })[tag],
}
const WORDS = {
  name: 'Dubbing', ordinal: '#', section: 'Section', start: 'Start', end: 'End', speaker: 'Speaker', original: 'Original', notes: 'Notes',
  estimate: { other: '{count}' }, englishPace: '', read: '', untimed: '', span: '{start} {end}',
  counts: { events: '', noSpeaker: '', several: '', part: '', without: '', quotes: '', sections: '' },
  row: { several: '', comma: ', ', part: '', noTranslation: '', attested: '', wholeSection: '' },
} as DubbingWords

const ENGLISH = { id: 'en', language: 'English', code: 'en', sections: { s0: 'We went to a village by the Nile and nobody told us anything.\n\nWe visited a village in the south, then came back.' } } as Translation

/** Every file the writing goes out in as `lang`. */
const files = (d: StudioDocument) => ({
  handoff: editorHandoffHtml(d, LABELS, FORMAT).content,
  captions: captionsText(d, LABELS).content,
  dapt: dubbingDapt(d, dubbingScript({ ...d, translations: [ENGLISH] }, FORMAT, {}), { ...ENGLISH, tag: 'en', name: 'English', without: 0, quotes: 0 }, { words: WORDS, captions: LABELS.captions } as Parameters<typeof dubbingDapt>[3]).content,
  email: toEmailHtml(d),
  print: manuscriptPrintHtml(d),
  text: toPlainText(d),
})
const count = (text: string, part: string) => text.split(part).length - 1

describe('the files', () => {
  it('of a script nobody said anything of are what they were, whatever is not to be checked', () => {
    const d = doc([{ body: BODY }])
    expect(files(inItsVariety(d, undefined))).toEqual(files(d))
    expect(files(inItsVariety(d, 'ar'))).toEqual(files(d))
    expect(files(inItsVariety(doc([{ body: BODY, paragraphDirections: on(BODY, { [STANDARD]: { unchecked: true, lang: 'ar' } }) }]), undefined))).toEqual(files(d))
    expect(Object.values(files(d)).join('')).not.toMatch(/arz|apc/)
  })
  it('of a script in Egyptian say so once for each place that can', () => {
    const out = files(inItsVariety(doc([{ body: BODY }]), 'arz'))
    expect(count(out.handoff, '<pre class="script" dir="auto" lang="arz">')).toBe(2)
    expect(out.captions.split('\n')[0]).toContain('(Arabic (Egyptian))')
    expect(out.dapt).toContain('daptm:langSrc="arz"')
    expect(count(out.dapt, 'xml:lang="arz"')).toBe(2)
    expect(count(out.email, 'lang="arz"')).toBe(2)
    expect(count(out.print, 'lang="arz"')).toBe(2)
    expect(out.text).toBe(toPlainText(doc([{ body: BODY }])))
  })
  it('say it on the one passage it is said of', () => {
    const d = inItsVariety(doc([{ body: BODY, paragraphDirections: on(BODY, { [EGYPTIAN]: { lang: 'arz' }, [STANDARD]: { dir: 'rtl' } }) }]), undefined)
    const out = files(d)
    expect(out.handoff).toContain(`lang="arz">${EGYPTIAN}`)
    expect(out.handoff).toContain(`dir="rtl" lang="ar">${STANDARD}`)
    expect(out.captions).toBe(files(doc([{ body: BODY }])).captions)
    expect(out.dapt).toContain('daptm:langSrc="ar"')
    expect(count(out.dapt, 'xml:lang="arz"')).toBe(1)
    expect(manuscriptBlocks(d).filter(({ lang }) => lang).map(({ text }) => text)).toEqual([EGYPTIAN])
  })
  it('of a translation into a dialect name it on its captions', () => {
    const translation = { id: 't', language: 'Arabic', code: 'ar', sections: { s0: STANDARD }, register: 'apc' } as Translation
    expect(translationCaptionsText(doc([{ body: 'One.' }]), translation, LABELS).content.split('\n')[0]).toContain('(Arabic (Levantine))')
    expect(translationCaptionsText(doc([{ body: 'One.' }]), { ...translation, register: 'ar' }, LABELS).content.split('\n')[0]).toContain('(Arabic)')
  })
})

it('a paragraph with nothing in it says nothing', () => {
  expect(inItsVariety(doc([{ body: '' }]), 'arz').sections[0]).not.toHaveProperty('paragraphDirections')
})
