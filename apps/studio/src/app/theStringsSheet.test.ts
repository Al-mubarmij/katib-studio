import { describe, expect, it } from 'vitest'
import {
  createDocument,
  DEFAULT_PUBLISH_LANGUAGE,
  hasKeyedStrings,
  isSpokenSurface,
  repurposeTargetsFor,
  runChecks,
  type StudioDocument,
} from '@katib/core'
import {
  LONG_VIDEO_PROJECT_TYPE,
  findFormat,
  formatFor,
  listFormats,
  publishLanguageFor,
  standaloneFormatsFor,
} from '@katib/packs'
import {
  CAMPAIGN_PROJECT_TYPE,
  MESSAGE_FORMAT,
  MICROCOPY_FORMAT,
  NAMING_FORMAT,
} from '@katib/packs/campaign'
import { stringsCsv, stringsJson } from '@katib/core/outFiles'
import { outGroups } from '@katib/core/outPages'

/** The developer's files, made the way Hand off makes them (`jobFiles.ts`). The JSON's is one language of it. */
function stringsFile(document: StudioDocument, which: 'csv' | 'json' = 'csv', languageCode: string | null = null): string {
  const groups = outGroups(null, [{ typed: document, shown: document, format: formatFor(document.formatId) }], 'en')
  if (which === 'csv') return stringsCsv(groups, publishLanguageFor(languageCode) ?? DEFAULT_PUBLISH_LANGUAGE)
  const all = stringsJson(groups)
  return all && JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(all) as Record<string, Record<string, string>>).map(([key, said]) => [key, said.en ?? said.ar])))
}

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
    // The grid is the Outline over one-line sections, not a surface of its own.
    expect(microcopy().previewLenses).toEqual(['preview.outline'])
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
    // The point is not which finding fires — it is that the checks reach the text at all,
    // which is precisely what a grid surface would have taken away.
    expect(Array.isArray(runChecks(doc))).toBe(true)
  })

  it('declares the checks that suit a string, and omits Echo and Coverage', () => {
    // Both omissions answer a published source rather than taste, and the reasons are
    // written where the list is (`formats.ts`): Carbon ships one approved verb per
    // action, so the same word on two buttons is the convention rather than an echo; and
    // a sheet whose sections run from a one-word button to a sentence-long error message
    // has no average section length for Coverage to call anything a stub against.
    expect(MICROCOPY_FORMAT.checkIds).not.toContain('echo')
    expect(MICROCOPY_FORMAT.checkIds).not.toContain('coverage')
    expect(MICROCOPY_FORMAT.checkIds).toContain('must-not-say')
    expect(MICROCOPY_FORMAT.checkIds).toContain('superlative')
  })

  it('carries Arabic strings through to the developer’s file', () => {
    const doc = sheet([{ key: 'cart.empty', body: 'سلة التسوق فارغة.' }])
    const csv = stringsFile(doc)
    expect(csv).toContain('سلة التسوق فارغة.')
    // The BOM `csv.ts` leads every file with is what makes that open as Arabic rather
    // than as symbols in a spreadsheet.
    expect(csv.startsWith('\ufeff')).toBe(true)
  })

  it('gives an Arabic delivery Arabic column headers', () => {
    const doc = sheet([{ key: 'cart.empty', body: 'Your cart is empty.' }])
    expect(stringsFile(doc, 'csv', 'ar')).not.toBe(stringsFile(doc, 'csv'))
  })
})

describe('the developer’s file: one exporter, and the writer’s own key', () => {
  it('takes the key the writer typed, verbatim and unprefixed', () => {
    const doc = sheet([{ key: 'cart.empty', body: 'Your cart is empty.' }])
    const csv = stringsFile(doc)
    expect(csv).toContain('"cart.empty"')
    // NOT slugified into `cart-empty`, and NOT prefixed with the document's own slug —
    // both would rewrite a name the developer is already using (ADR 0212 on ADR 0195).
    expect(csv).not.toContain('cart-empty')
    expect(csv).not.toContain('cart-and-upload.')
  })

  it('names the kind of control in the column the derived form uses for the title', () => {
    const doc = sheet([{ key: 'cart.empty', body: 'Your cart is empty.' }])
    // The seeded first slot is Heading; repeating the key in this column would say
    // nothing, so it carries the slot's own label instead.
    expect(stringsFile(doc)).toContain('"Heading"')
  })

  it('is a flat key-to-string map in JSON, keyed by what the writer typed', () => {
    const doc = sheet([{ key: 'cart.empty', body: 'Your cart is empty.' }])
    const map = JSON.parse(stringsFile(doc, 'json')) as Record<string, string>
    expect(map['cart.empty']).toBe('Your cart is empty.')
  })

  it('keeps BOTH strings when a writer gives two of them one key', () => {
    const doc = sheet([
      { key: 'cart.empty', body: 'Your cart is empty.' },
      { key: 'cart.empty', body: 'Nothing here yet.' },
    ])
    const map = JSON.parse(stringsFile(doc, 'json')) as Record<string, string>
    // The second takes the same suffix a derived key would (ADR 0195's clash rule), so
    // the flat map cannot swallow one of two written strings, and the CSV shows the
    // writer the pair.
    expect(Object.keys(map)).toEqual(['cart.empty', 'cart.empty-2'])
  })

  it('is not a row where nothing has been written, so a new sheet hands over nothing', () => {
    const untouched = createDocument(MICROCOPY_FORMAT, { now: '2026-09-05T00:00:00.000Z' })
    // A new sheet's sections carry their slot labels as titles and no bodies at all.
    expect(untouched.sections.length).toBeGreaterThan(0)
    expect(stringsFile(untouched)).toBe('')
    expect(stringsFile(untouched, 'json')).toBe('')
  })

  it('leaves every other Format on the derived key it already had', () => {
    const message = createDocument(MESSAGE_FORMAT, { now: '2026-09-05T00:00:00.000Z' })
    const written = {
      ...message,
      title: 'Cart and upload',
      sections: message.sections.map((s) => ({ ...s, body: 'The proposition, in prose.' })),
    }
    // ADR 0195's own derivation, byte for byte: the document slug, a dot, the section
    // slug. This unit changes nothing for a Format whose titles are headings.
    expect(stringsFile(written)).toContain('"cart-and-upload.')
  })
})

describe('the room a string has (ADR 0259)', () => {
  const button = (): StudioDocument => {
    const doc = sheet([{ key: 'skip_week', body: 'تخطَّ هذا الأسبوع' }, { key: 'greeting', body: 'أهلًا {name}' }, { key: 'empty', body: '' }])
    const [skip, greeting, empty] = doc.sections
    return { ...doc, sections: [{ ...skip!, room: 18 }, greeting!, { ...empty!, room: 5 }], translations: [{ id: 't', language: 'English', code: 'en', sections: { [skip!.id]: 'Skip this week, and only this one', [greeting!.id]: 'Hello {name}' } }] }
  }

  it('goes out with it beside its words, and by how much each language is over', () => {
    const [head, skip, greeting] = stringsFile(button()).trim().split('\r\n')
    expect(head).toContain('"English","Arabic","Room","Over, English","Over, Arabic",')
    expect(skip).toContain('Skip this week, and only this one","تخطَّ هذا الأسبوع","18","15","",')
    expect(greeting).toMatch(/"Hello \{name\}","[^"]*","","","",/)
    // A placeholder reaches the developer as she wrote it, in both languages.
    expect(greeting).toContain('أهلًا {name}')
  })

  it('adds no column to a sheet that gives none, and nothing to the file a program loads', () => {
    const doc = button()
    const none = { ...doc, sections: doc.sections.map(({ room: _room, ...section }) => section) }
    expect(stringsFile(none)).not.toContain('Room')
    expect(stringsFile(doc, 'json')).toBe(stringsFile(none, 'json'))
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
