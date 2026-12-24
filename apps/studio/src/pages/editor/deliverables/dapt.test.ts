// @vitest-environment jsdom
/**
 * THE DAPT FILE AGAINST THE STANDARD (ADR 0257 VD-14), requirement by requirement. The standard is
 * W3C's "Dubbing and Audio description Profiles of TTML2", Candidate Recommendation Draft, 17 December
 * 2026 (https://www.w3.org/TR/2026/CRD-dapt-20261217/); each check names its section. The working
 * group's own XML schema was run over the same files by hand when this was built. It does not see two
 * of the rules here: an event's `xml:id`, and a `ttm:agent` that names nobody.
 */
import { describe, expect, it } from 'vitest'
import { dubbingDapt, dubbingScript, wordsMark, type StudioDocument } from '@katib/core'
import { LONG_VIDEO_DELIVERABLES_PROFILE, LONG_VIDEO_FORMAT, publishLanguageFor } from '@katib/packs'
import { exportLabelsFor } from './exportLabels'

const TT = 'http://www.w3.org/ns/ttml'
const TTP = 'http://www.w3.org/ns/ttml#parameter'
const TTM = 'http://www.w3.org/ns/ttml#metadata'
const TTS = 'http://www.w3.org/ns/ttml#styling'
const DAPTM = 'http://www.w3.org/ns/ttml/profile/dapt#metadata'
const XML = 'http://www.w3.org/XML/1998/namespace'
const NOW = '2026-12-24T09:00:00.000Z'

const place = (body: string, quote: string) => ({ quote, start: body.indexOf(quote), end: body.indexOf(quote) + quote.length, prefix: '', suffix: '', state: 'attached' })
const shot = (sectionId: string, body: string, quote: string, speaker: string) => ({ id: quote, visual: '', footageType: '', source: '', notes: '', createdAt: NOW, speaker, delivery: 'to-camera', anchor: { id: `a-${quote}`, sectionId, ...place(body, quote) } })

/** Two people, two languages in one script, a quote with a draft alone, a kept read, a breath mark, a
 *  section whose paragraphs do not line up, and characters XML keeps for itself. */
function document(from: 'en' | 'ar'): StudioDocument {
  const en = ['Tom & "Mona" <said>\nnothing.', 'A line in English.', 'We heard nothing']
  const ar = ['قالت منى «لا شيء» & مضت.', 'سطر بالعربية.', 'لم نسمع شيئا']
  const [own, other, code] = from === 'en' ? [en, ar, 'ar'] : [ar, en, 'en']
  const body = own.join('\n\n')
  const last = 'One.\n\nTwo.'
  return {
    id: 'd', title: from === 'en' ? 'Tom & Mona' : 'منى', formatId: LONG_VIDEO_FORMAT.id, status: 'draft', createdAt: NOW, updatedAt: NOW, materials: [],
    sections: [
      { id: 's', title: 'A', body },
      // Written in English in both, so that a line can be in the target language already.
      { id: 't', title: 'B', body: last, read: { seconds: 40, words: 2, on: '2026-12-24', mark: wordsMark(last) } },
    ],
    breathMarks: [{ id: 'b', sectionId: 's', position: 4 }],
    passageLinks: [{ id: 'l', exact: true, createdAt: NOW, 'translation:ar': ar[2], 'translation:en': en[2], manuscript: { id: 'm', sectionId: 's', ...place(body, own[2]!) }, material: { id: 'x', materialId: 'y', ...place(own[2]!, own[2]!) } }],
    translations: [
      { id: 'one', language: 'One', code, sections: { s: other.join('\n\n'), t: 'x' }, ...(code === 'ar' ? { register: 'arz' } : {}) },
      { id: 'two', language: 'From before', sections: { s: 'Un\n\nDeux\n\nTrois' } },
    ],
    deliverables: { shots: [shot('s', body, own[0]!, 'منى & Co'), shot('s', body, own[1]!, 'Tom'), shot('t', last, 'One.', 'Tom'), shot('t', last, 'Two.', 'منى & Co')] },
  } as unknown as StudioDocument
}

const files = (['en', 'ar'] as const).flatMap((from) =>
  (['en', 'ar'] as const).flatMap((told) => {
    const doc = document(from)
    const language = publishLanguageFor(told)
    const script = dubbingScript(doc, LONG_VIDEO_FORMAT)
    return script.languages.map((into) => ({
      name: `${from} into ${into.tag}, told in ${told}`,
      tag: into.tag,
      from,
      events: script.events,
      content: dubbingDapt(doc, script, into, { words: exportLabelsFor(LONG_VIDEO_DELIVERABLES_PROFILE, language).dubbing!, format: LONG_VIDEO_FORMAT, language }).content,
    }))
  }),
)

describe.each(files)('the DAPT file, $name', ({ content, tag, from, events }) => {
  const parsed = new DOMParser().parseFromString(content, 'application/xml')
  const tt = parsed.documentElement
  const all = (space: string, name: string, within: Element = tt) => [...within.getElementsByTagNameNS(space, name)]
  const divs = all(TT, 'div')
  const agents = all(TTM, 'agent')
  const ps = all(TT, 'p')

  it('5.1: well-formed XML 1.0 in UTF-8, with no document type, no declared entity and no other reference', () => {
    expect(parsed.getElementsByTagName('parsererror')).toHaveLength(0)
    expect(content.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<tt ')).toBe(true)
    expect(content).not.toMatch(/<!DOCTYPE|<!ENTITY/)
    expect([...content.matchAll(/&([^;]*);/g)].map(([, name]) => name).filter((name) => !['amp', 'lt', 'gt', 'quot', 'apos', '#39'].includes(name!))).toEqual([])
    expect(tt.namespaceURI).toBe(TT)
  })

  it('5.6.2 and 5.6.3: names the DAPT content profile, and no ttp:profile', () => {
    expect(tt.getAttributeNS(TTP, 'contentProfiles')).toBe('http://www.w3.org/ns/ttml/profile/dapt1.0/content')
    expect(tt.getAttributeNS(TTP, 'profile')).toBeNull()
  })

  it('4.1.1, 4.1.2 and 4.1.3: what it represents, its language, which is the target, and its type', () => {
    expect(tt.getAttributeNS(DAPTM, 'scriptRepresents')).toBe('audio.dialogue')
    expect(tt.getAttributeNS(XML, 'lang')).toBe(tag)
    expect(tag).not.toBe('')
    expect(tt.getAttributeNS(DAPTM, 'scriptType')).toBe('preRecording')
  })

  it('4.1.4 and 4.1.5: the events are in one body, the characters in the metadata of one head', () => {
    expect([...tt.children].map((child) => child.localName)).toEqual(['head', 'body'])
    expect(tt.children[0]!.children[0]!.namespaceURI).toBe(TT)
    expect(tt.children[0]!.children[0]!.localName).toBe('metadata')
    expect(agents.every((agent) => agent.parentElement === tt.children[0]!.children[0])).toBe(true)
  })

  it('4.1.6.3: every identifier is there once', () => {
    const ids = [...tt.querySelectorAll('*')].flatMap((element) => element.getAttributeNS(XML, 'id') ?? [])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('4.2: a character is an agent with its id and its name', () => {
    expect(agents).toHaveLength(2)
    for (const agent of agents) {
      expect(agent.getAttribute('type')).toBe('character')
      expect(agent.getAttributeNS(XML, 'id')).toMatch(/^character-\d+$/)
      expect(all(TTM, 'name', agent).map((name) => name.getAttribute('type'))).toEqual(['alias'])
    }
    expect(agents.map((agent) => agent.textContent.trim())).toEqual(['منى & Co', 'Tom'])
  })

  it('4.3: an event is one div with its id, nothing nested, its speaker a character that is there', () => {
    expect(divs).toHaveLength(events.length)
    const known = agents.map((agent) => agent.getAttributeNS(XML, 'id'))
    for (const [index, div] of divs.entries()) {
      expect(div.parentElement!.localName).toBe('body')
      expect(div.getAttributeNS(XML, 'id')).toBe(`event-${index + 1}`)
      expect(all(TT, 'div', div)).toHaveLength(0)
      const speaker = div.getAttributeNS(TTM, 'agent')
      expect(speaker === null).toBe(events[index]!.speaker === null)
      if (speaker !== null) expect(agents[known.indexOf(speaker)]?.textContent?.trim()).toBe(events[index]!.speaker)
    }
  })

  it('4.7: what each event represents is one of the things the script does', () => {
    for (const div of divs) expect(div.getAttributeNS(DAPTM, 'represents')).toBe('audio.dialogue')
    for (const p of ps) expect(p.hasAttributeNS(DAPTM, 'represents')).toBe(false)
  })

  it('4.4 and 4.5: each text says its language and its source, none is empty, and an original in the target language is not beside its translation', () => {
    const primary = (one: string) => one.split('-')[0]
    for (const div of divs) {
      const said = all(TT, 'p', div).map((p) => ({ in: p.getAttributeNS(XML, 'lang')!, from: p.getAttributeNS(DAPTM, 'langSrc')!, text: p.textContent }))
      for (const one of said) {
        expect(one.in).toMatch(/^[a-z]{2,3}$/)
        expect(one.from).toMatch(/^[a-z]{2}$/)
        expect(one.text.trim()).not.toBe('')
      }
      const original = said.filter((one) => one.in === one.from && one.in !== tag)
      expect(original.every((one) => primary(one.in) !== primary(tag))).toBe(true)
      expect(original.length).toBeLessThanOrEqual(1)
    }
    expect(tt.getAttributeNS(DAPTM, 'langSrc')).toBe(from)
  })

  it('4.8: every description says something, and its type is the writer’s own', () => {
    for (const div of divs) {
      const told = all(TTM, 'desc', div)
      expect(told.length).toBeGreaterThanOrEqual(1)
      for (const desc of told) {
        expect(desc.textContent.trim()).not.toBe('')
        expect(desc.getAttributeNS(DAPTM, 'descType')).toMatch(/^x-/)
      }
    }
  })

  it('4.1.3 and 5.7: no audio, no time, no time container, and so no frame or tick rate', () => {
    expect(all(TT, 'audio')).toHaveLength(0)
    for (const element of [tt, ...tt.querySelectorAll('*')]) for (const name of ['begin', 'end', 'dur', 'timeContainer']) expect(element.hasAttribute(name)).toBe(false)
    for (const name of ['frameRate', 'tickRate']) expect(tt.hasAttributeNS(TTP, name)).toBe(false)
  })

  it('5.9: a line of Arabic runs from the right', () => {
    for (const p of ps) if (/^[\u0600-\u06FF]/.test(p.textContent)) expect(p.getAttributeNS(TTS, 'direction')).toBe('rtl')
  })

  it('says its times are estimates and why it has none, and has no breath mark and no delivery', () => {
    const head = tt.children[0]!.textContent
    expect(head).toMatch(/no event has a timecode|فلا رمز زمنيًا/)
    expect(head).toMatch(/Every time is an estimate|كل وقت هنا تقدير/)
    expect(content).not.toMatch(/to-camera|breath|\|/i)
  })
})

/** Written out for the schema, which is not kept here: `VD14_DAPT=<folder>` and this file. */
it.runIf(process.env.VD14_DAPT)('writes the files', async () => {
  const { mkdirSync, writeFileSync } = await import('node:fs')
  mkdirSync(process.env.VD14_DAPT!, { recursive: true })
  for (const { name, content } of files) writeFileSync(`${process.env.VD14_DAPT}/${name.replace(/[^a-z]+/g, '-')}.ttml`, content)
})
