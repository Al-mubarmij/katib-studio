/**
 * ADR 0219 — a delivery's section headings follow the delivery's language, and only
 * where the words are still the studio's own.
 *
 * The mechanism is one rule with four conditions, so the tests are that rule read from
 * both sides: what a packet in another language prints, and what it must never touch.
 */
import { describe, expect, it } from 'vitest'
import { createDocument } from './document'
import { deliverySectionTitle, DEFAULT_PUBLISH_LANGUAGE, type PublishLanguage } from './publishChrome'
import type { Format, SectionSlot } from './types'

const AR: PublishLanguage = { code: 'ar', dir: 'rtl' }

const SLOTS: SectionSlot[] = [
  { role: 'proposition', label: 'Proposition', labels: { ar: 'الوعد' } },
  { role: 'pillar', label: 'Pillar' },
]

const FORMAT = {
  id: 'format.test',
  family: 'test',
  label: 'Test',
  structureTemplate: SLOTS,
} as unknown as Format

/** `role: undefined` means a section carrying no role at all, not "leave the seeded one". */
function sectionWith(role: string | undefined, title: string) {
  const doc = createDocument(FORMAT, { title: 'Test' })
  const section = doc.sections[0]
  if (!section) throw new Error('the test Format seeds at least one section')
  const { role: _seeded, ...rest } = section
  return { ...rest, ...(role === undefined ? {} : { role }), title }
}

describe('deliverySectionTitle (ADR 0219)', () => {
  it('reads the slot’s own translation when the title is still the seeded label', () => {
    expect(deliverySectionTitle(sectionWith('proposition', 'Proposition'), FORMAT, AR)).toBe('الوعد')
  })

  it('leaves a title the writer typed alone, in any language', () => {
    expect(deliverySectionTitle(sectionWith('proposition', 'وعدنا'), FORMAT, AR)).toBe('وعدنا')
    expect(deliverySectionTitle(sectionWith('proposition', 'The promise'), FORMAT, AR)).toBe('The promise')
  })

  it('leaves the label alone when the slot declares no form for that language', () => {
    // The honest case: a role word this pass found no attested Arabic for keeps its
    // English label rather than being given an invented one (ADR 0219 §4).
    expect(deliverySectionTitle(sectionWith('pillar', 'Pillar'), FORMAT, AR)).toBe('Pillar')
  })

  it('never touches an English delivery, which is every packet before this existed', () => {
    expect(deliverySectionTitle(sectionWith('proposition', 'Proposition'), FORMAT)).toBe('Proposition')
    expect(deliverySectionTitle(sectionWith('proposition', 'Proposition'), FORMAT, DEFAULT_PUBLISH_LANGUAGE)).toBe(
      'Proposition',
    )
  })

  it('needs a role and a Format, and falls back to the writer’s own title without them', () => {
    expect(deliverySectionTitle(sectionWith(undefined, 'Proposition'), FORMAT, AR)).toBe('Proposition')
    expect(deliverySectionTitle(sectionWith('proposition', 'Proposition'), null, AR)).toBe('Proposition')
    expect(deliverySectionTitle(sectionWith('nothing-declares-this', 'Proposition'), FORMAT, AR)).toBe('Proposition')
  })

  it('matches the label exactly, so a writer’s edit of one word keeps their words', () => {
    expect(deliverySectionTitle(sectionWith('proposition', 'Proposition 2'), FORMAT, AR)).toBe('Proposition 2')
    expect(deliverySectionTitle(sectionWith('proposition', 'proposition'), FORMAT, AR)).toBe('proposition')
    // Surrounding whitespace is not an edit — every delivery writer trims already.
    expect(deliverySectionTitle(sectionWith('proposition', '  Proposition  '), FORMAT, AR)).toBe('الوعد')
  })
})
