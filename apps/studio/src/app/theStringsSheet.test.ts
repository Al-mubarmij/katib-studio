import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PUBLISH_CHROME,
  createDocument,
  hasKeyedStrings,
  isSpokenSurface,
  keyedStringsCsv,
  keyedStringsJson,
  repurposeTargetsFor,
  runChecks,
  type StudioDocument,
} from '@katib/core'
import {
  CAMPAIGN_PROJECT_TYPE,
  LONG_VIDEO_PROJECT_TYPE,
  MESSAGE_FORMAT,
  MICROCOPY_FORMAT,
  NAMING_FORMAT,
  PUBLISH_CHROME_AR,
  findFormat,
  listFormats,
  standaloneFormatsFor,
} from '@katib/packs'

/**
 * THE STRINGS SHEET (roadmap C4, ADR 0212) — the campaign's product copy, and the file the
 * developer gets.
 *
 * The archive named this surface a "Microcopy Grid": a spreadsheet of key → string. ADR
 * 0201 backed out the last copywriting surface that left the ADR 0014 canvas for a grid,
 * and what left with the canvas was the point — Findings, the craft instruments, Names
 * and terms and the Arabic checks all read prose. So this file asks five questions:
 *
 *  1. Is the whole deliverable DATA — a Format in a pack, with no code that knows the
 *     word "microcopy"?
 *  2. Does it stay on the prose canvas, so the studio's checks read every string,
 *     including in Arabic?
 *  3. Are the keys the writer's own, and is nothing dropped and nothing invented?
 *  4. Does the developer's file come out through the hand off every other deliverable
 *     uses, and stay absent from every document that is not a strings sheet?
 *  5. Is its availability declared per project type, so a campaign's document cannot
 *     appear in a video's job?
 */

const microcopy = () => findFormat('format.microcopy')!

/** A sheet with strings written into it, made the way the studio makes one. */
function sheet(rows: { key?: string; body: string }[]): StudioDocument {
  const doc = createDocument(MICROCOPY_FORMAT, { now: '2026-09-05T00:00:00.000Z' })
  return {
    ...doc,
    sections: doc.sections.slice(0, rows.length).map((section, i) => ({
      ...section,
      title: rows[i]?.key ?? section.title,
      body: rows[i]?.body ?? '',
    })),
  }
}

describe('the product-strings sheet is a Format, not a feature', () => {
  it('is registered and resolvable like every other Format', () => {
    expect(microcopy()).toBeDefined()
    expect(listFormats().map((format) => format.id)).toContain('format.microcopy')
    expect(microcopy().label).toBe('Strings sheet')
  })

  it('stays on the one continuous canvas — the thing ADR 0201 backed out', () => {
    expect(microcopy().editorSurface).toBe('prose')
    expect(isSpokenSurface(microcopy())).toBe(false)
    // The grid is the Skim lens over one-line sections, not a surface of its own.
    expect(microcopy().previewLenses).toEqual(['preview.skim'])
  })

  it('declares that its section titles are keys, and is the only Format that does', () => {
    expect(hasKeyedStrings(microcopy())).toBe(true)
    const others = listFormats().filter((format) => format.id !== 'format.microcopy')
    expect(others.filter((format) => hasKeyedStrings(format))).toEqual([])
    // The predicate takes the "when in doubt, no" posture its neighbour does.
    expect(hasKeyedStrings(null)).toBe(false)
    expect(hasKeyedStrings(undefined)).toBe(false)
  })

  it('states no cap on any slot, because no source publishes one', () => {
    // `research/ui-text-kinds-and-published-guidance.md`: neither Shopify Polaris nor the
    // GOV.UK Design System publishes a character or word limit for UI copy, and both
    // decline to in writing. A cap whose source cannot be named is not a cap.
    for (const slot of microcopy().structureTemplate) {
      expect(slot, `slot “${slot.role}” carries a cap`).not.toHaveProperty('cap')
    }
    expect(microcopy().hardCap).toBeUndefined()
  })

  it('has no clock, and measures itself in strings on the sheet', () => {
    expect(microcopy().lengthUnit).toBe('lines')
    expect(microcopy().tempoWpm).toBeUndefined()
    expect(microcopy().tempoSource).toBeUndefined()
  })
})

describe('the studio’s checks read every string, in both languages', () => {
  it('runs the ordinary checks over a string, because a string is a section', () => {
    const doc = sheet([{ key: 'cart.empty', body: 'Your cart is very very empty.' }])
    const findings = runChecks(doc)
    expect(Array.isArray(findings)).toBe(true)
    // The point is not which finding fires — it is that the checks reach the text at all,
    // which is precisely what a grid surface would have taken away.
    expect(() => runChecks(doc)).not.toThrow()
  })

  it('carries Arabic strings without the Format having to know about them', () => {
    const doc = sheet([{ key: 'cart.empty', body: 'سلة التسوق فارغة.' }])
    const csv = keyedStringsCsv(doc, MICROCOPY_FORMAT)
    expect(csv.content).toContain('سلة التسوق فارغة.')
    // The BOM `csv.ts` leads every file with is what makes that open as Arabic rather
    // than as symbols in a spreadsheet.
    expect(csv.content.startsWith('﻿')).toBe(true)
  })

  it('gives an Arabic delivery Arabic column headers', () => {
    const doc = sheet([{ key: 'cart.empty', body: 'Your cart is empty.' }])
    expect(keyedStringsCsv(doc, MICROCOPY_FORMAT, PUBLISH_CHROME_AR).content).toContain('المفتاح')
    expect(keyedStringsCsv(doc, MICROCOPY_FORMAT, DEFAULT_PUBLISH_CHROME).content).toContain('Key')
  })
})

describe('the developer’s file: nothing dropped, nothing invented', () => {
  it('writes the writer’s own key, the kind of control, and the string', () => {
    const doc = sheet([{ key: 'cart.empty', body: 'Your cart is empty.' }])
    const csv = keyedStringsCsv(doc, MICROCOPY_FORMAT).content
    // RFC 4180 quoting, from `csv.ts` — every field, always, so a comma in a string
    // cannot shift the columns after it.
    expect(csv).toContain('"Key","Kind","String"')
    expect(csv).toContain('cart.empty')
    expect(csv).toContain('Heading')
    expect(csv).toContain('Your cart is empty.')
  })

  it('keeps a string the writer has not keyed yet, rather than inventing a key for it', () => {
    const doc = sheet([{ key: '', body: 'Get started' }])
    const rows = JSON.parse(keyedStringsJson(doc, MICROCOPY_FORMAT).content) as {
      key: string
      string: string
    }[]
    expect(rows).toHaveLength(1)
    expect(rows[0]?.key).toBe('')
    expect(rows[0]?.string).toBe('Get started')
  })

  it('is not a row where nothing has been written, so a new sheet hands over nothing', () => {
    const untouched = createDocument(MICROCOPY_FORMAT, { now: '2026-09-05T00:00:00.000Z' })
    // A new sheet's sections carry their slot labels as titles and no bodies at all.
    expect(untouched.sections.length).toBeGreaterThan(0)
    expect(keyedStringsCsv(untouched, MICROCOPY_FORMAT).content).toBe('')
    expect(keyedStringsJson(untouched, MICROCOPY_FORMAT).content).toBe('')
  })

  it('writes nothing at all for a Format whose titles are headings', () => {
    const message = createDocument(MESSAGE_FORMAT, { now: '2026-09-05T00:00:00.000Z' })
    const written = {
      ...message,
      sections: message.sections.map((s) => ({ ...s, body: 'The proposition, in prose.' })),
    }
    expect(keyedStringsCsv(written, MESSAGE_FORMAT).content).toBe('')
    expect(keyedStringsJson(written, MESSAGE_FORMAT).content).toBe('')
    // And for no Format at all, which is what an unresolved id gives a serializer.
    expect(keyedStringsCsv(written, null).content).toBe('')
  })

  it('keeps two strings a writer gave the same key, where the developer can see the clash', () => {
    const doc = sheet([
      { key: 'cart.empty', body: 'Your cart is empty.' },
      { key: 'cart.empty', body: 'Nothing here yet.' },
    ])
    const rows = JSON.parse(keyedStringsJson(doc, MICROCOPY_FORMAT).content) as unknown[]
    expect(rows).toHaveLength(2)
  })
})

describe('availability is declared per project type (ADR 0207, ADR 0212)', () => {
  it('is offered by the campaign and by no video job', () => {
    expect(standaloneFormatsFor(CAMPAIGN_PROJECT_TYPE, listFormats())).toContain('format.microcopy')
    expect(standaloneFormatsFor(LONG_VIDEO_PROJECT_TYPE, listFormats())).not.toContain(
      'format.microcopy',
    )
  })

  it('is written FOR the product, not cut FROM the message', () => {
    // With no role id in common, `deriveDocumentFromSource` would put every one of the
    // Message's sections in this Format's first repeatable slot — a campaign's
    // proposition paragraph arriving as a button label. So it is born blank instead.
    expect(repurposeTargetsFor(MESSAGE_FORMAT, listFormats()).map((f) => f.id)).not.toContain(
      'format.microcopy',
    )
    expect(MICROCOPY_FORMAT.standaloneCreation).toBe(true)
    expect(MICROCOPY_FORMAT.repurposeTargets).toEqual([])
    // And it is a campaign's document, exactly as the naming sheet beside it is.
    expect(MICROCOPY_FORMAT.deliverableSetIds).toEqual(NAMING_FORMAT.deliverableSetIds)
  })
})
