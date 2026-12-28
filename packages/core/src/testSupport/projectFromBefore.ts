/**
 * A PROJECT FROM BEFORE ITS MATERIALS WERE THE PROJECT'S (C9-2, ADR 0259 point 2): each material on
 * the page that was open when it came in, and every link reaching only its own page's. For the core's
 * tests and for the walk through old data (`apps/studio/e2e/oldMaterials.spec.ts`).
 *
 * The first page has the call with Hala (a file kept on this device, a kind) and a report, a version
 * from before the report came in, and a part that was cut with its own links; the second has the
 * client's letter, marked, and a second row of the same call; the third has none; one material is the
 * project's own already.
 */
import type { MarkedPassage, MaterialItem, MaterialPassageLink, StudioDocument } from '../document'
import type { Lineage } from '../lineage'
import type { Project } from '../project'
import type { DocumentVersion } from '../version'

export const BEFORE = {
  en: {
    project: 'Sahab launch', pages: ['First email', 'Second email', 'Fourth email'], sections: ['Opening', 'The proof', 'Cut from here'],
    call: 'Hala, call of 4 March', callKind: 'interview', report: 'Sleep report', letter: 'The letter from Rayan', shared: 'Tone of voice',
    callBody: 'I keep the chair by the cupboard. My back stopped hurting after a week. I told my sister to buy one.',
    reportBody: 'Four in ten people sleep badly.',
    letterBody: 'Please keep it short. We never say cheap.',
    sharedBody: 'Plain, warm, no exclamation marks.',
    quote: 'My back stopped hurting after a week', cutQuote: 'I told my sister to buy one', letterQuote: 'We never say cheap', keyword: 'price',
    lead: 'Hala said it best: ', tail: '. We hear it often.', before: 'Before all that: ', cutLead: 'And then: ', second: 'They were clear: ', secondTail: '.',
    proof: 'Four in ten of us know the feeling.', last: 'Nothing here yet but a line.', version: 'First draft',
  },
  ar: {
    project: 'إطلاق سحاب', pages: ['الرسالة الأولى', 'الرسالة الثانية', 'الرسالة الرابعة'], sections: ['الافتتاحية', 'الدليل', 'ما حُذف'],
    call: 'هالة، مكالمة ٤ مارس', callKind: 'interview', report: 'تقرير النوم Sleep', letter: 'رسالة ريان', shared: 'نبرة الكتابة',
    callBody: 'أضع الكرسي بجانب الخزانة. توقف ألم ظهري بعد أسبوع. قلت لأختي أن تشتري واحدًا.',
    reportBody: 'أربعة من كل عشرة ينامون نومًا سيئًا.',
    letterBody: 'اختصروا رجاءً. لا نقول رخيص أبدًا.',
    sharedBody: 'بسيطة ودافئة، بلا علامات تعجب.',
    quote: 'توقف ألم ظهري بعد أسبوع', cutQuote: 'قلت لأختي أن تشتري واحدًا', letterQuote: 'لا نقول رخيص أبدًا', keyword: 'السعر',
    lead: 'قالتها هالة: ', tail: '. نسمعها كثيرًا.', before: 'قبل كل هذا: ', cutLead: 'ثم: ', second: 'كانوا واضحين: ', secondTail: '.',
    proof: 'أربعة من كل عشرة منا يعرفون هذا.', last: 'لا شيء هنا بعد إلا سطر.', version: 'المسودة الأولى',
  },
} as const
export type BeforeLanguage = keyof typeof BEFORE

export const BEFORE_NOW = '2026-12-01T09:00:00.000Z'
/** The bytes of the call's recording, and their key. */
export const CALL_BYTES = 'THE-VOICE-OF-HALA'
export const CALL_KEY = 'file-of-hala'

/** One end's place in its text, as `addMaterialPassageLink` writes it. */
const place = <Owner extends object>(id: string, text: string, quote: string, owner: Owner) => {
  const start = text.indexOf(quote)
  if (start < 0) throw new Error(`“${quote}” is not in “${text}”`)
  const end = start + quote.length
  return { id, start, end, quote, prefix: text.slice(Math.max(0, start - 32), start), suffix: text.slice(end, end + 32), state: 'attached' as const, ...owner }
}
export const passageLink = (id: string, material: MaterialItem, sectionId: string, body: string, quote: string): MaterialPassageLink => ({
  id, material: place(`${id}-m`, material.body, quote, { materialId: material.id }), manuscript: place(`${id}-s`, body, quote, { sectionId }), createdAt: BEFORE_NOW,
})
export const mark = (id: string, material: MaterialItem, quote: string, keywords: string[]): MarkedPassage => ({
  id, material: place(`${id}-m`, material.body, quote, { materialId: material.id }), keywords, createdAt: BEFORE_NOW,
})
const link = (id: string, materialId: string, sectionId: string): Lineage => ({ id, materialId, sectionId, createdAt: BEFORE_NOW })

export interface ProjectFromBefore {
  project: Project
  documents: StudioDocument[]
  versions: Record<string, DocumentVersion[]>
  cuts: Record<string, Record<string, unknown>[]>
}

/** `at` begins every id, so that two of them can stand in one library. */
export function projectFromBefore(language: BeforeLanguage, projectTypeId: string, formats: readonly [string, string, string], at = 'old'): ProjectFromBefore {
  const words = BEFORE[language]
  const id = (name: string) => `${at}-${name}`
  const call = (which: string): MaterialItem => ({
    id: id(which), title: words.call, sources: [{ id: id(`${which}-from`), text: 'Zoom' }], body: words.callBody, kind: words.callKind,
    file: { name: 'hala.m4a', type: 'audio/mp4', size: CALL_BYTES.length, key: CALL_KEY },
  })
  const report: MaterialItem = { id: id('report'), title: words.report, sources: [], body: words.reportBody, address: 'https://example.org/sleep' }
  const letter: MaterialItem = { id: id('letter'), title: words.letter, sources: [], body: words.letterBody }
  const shared: MaterialItem = { id: id('shared'), title: words.shared, sources: [], body: words.sharedBody }

  const opening = words.lead + words.quote + words.tail
  const page = (index: number, sections: StudioDocument['sections'], more: Partial<StudioDocument>): StudioDocument => ({
    id: id(`page-${index + 1}`), projectId: id('project'), title: words.pages[index]!, formatId: formats[index]!, status: 'draft',
    sections, notes: '', createdAt: BEFORE_NOW, updatedAt: BEFORE_NOW, ...more,
  })
  const first = page(0, [
    { id: id('s1'), title: words.sections[0], body: opening },
    { id: id('s2'), title: words.sections[1], body: words.proof },
  ], {
    materials: [call('call'), report],
    links: [link(id('rests'), report.id, id('s2'))],
    passageLinks: [passageLink(id('quoted'), call('call'), id('s1'), opening, words.quote)],
  })
  const spoken = words.second + words.letterQuote + words.secondTail
  const second = page(1, [{ id: id('s3'), title: words.sections[0], body: spoken }], {
    materials: [letter, call('call-again')],
    passageLinks: [passageLink(id('told'), letter, id('s3'), spoken, words.letterQuote)],
    markedPassages: [mark(id('marked'), letter, words.letterQuote, [words.keyword])],
  })
  const third = page(2, [{ id: id('s4'), title: words.sections[0], body: words.last }], { materials: [] })

  const earlier = words.before + words.quote + words.tail
  const version: DocumentVersion = {
    id: id('version'), docId: first.id, label: words.version, createdAt: BEFORE_NOW, wordCount: 9, note: '',
    snapshot: {
      ...structuredClone(first),
      sections: [{ id: id('s1'), title: words.sections[0], body: earlier }],
      materials: [call('call')],
      links: [],
      passageLinks: [passageLink(id('quoted'), call('call'), id('s1'), earlier, words.quote)],
    },
  }
  const cutBody = words.cutLead + words.cutQuote
  const cut = {
    id: id('cut'), docId: first.id, section: { id: id('s-cut'), title: words.sections[2], body: cutBody }, title: words.sections[2], preview: cutBody, cutAt: BEFORE_NOW, atIndex: 2,
    links: [link(id('cut-rests'), report.id, id('s-cut'))],
    passageLinks: [passageLink(id('cut-quoted'), call('call'), id('s-cut'), cutBody, words.cutQuote)],
  }
  return {
    project: {
      id: id('project'), title: words.project, createdAt: BEFORE_NOW, updatedAt: BEFORE_NOW,
      documentIds: [first.id, second.id, third.id], sharedMaterials: [shared],
      metadata: { projectTypeId, language: [language] },
    },
    documents: [first, second, third],
    versions: { [first.id]: [version] },
    cuts: { [first.id]: [cut] },
  }
}
