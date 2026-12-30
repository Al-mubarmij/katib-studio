import { describe, it, expect } from 'vitest'
import {
  findFiller,
  findEchoes,
  findWeakOpening,
  findNumbers,
  findCliches,
  findFilterWords,
  findCoverage,
  findArabicHygiene,
  findConstraintBreaks,
  findBidiHazards,
  findPackagingArabicHygiene,
  findPackagingBidiHazards,
  runChecks,
  findLinks,
  findTranslationPairs,
  type CheckFinding,
} from './checks'
import type { StudioDocument } from './document'
import { dismissFinding, partitionDismissedFindings } from './findingDismissals'
import { emptyPackaging, type Packaging } from './packaging'

const SID = 'sec-1'
const TITLE = 'Opening'

/** Build a minimal document from just its sections (the rest is boilerplate the checks ignore). */
function mkDoc(sections: StudioDocument['sections']): StudioDocument {
  return {
    id: 'doc',
    title: 'Piece',
    formatId: 'fmt',
    status: 'draft',
    sections,
    createdAt: '2026-08-12T00:00:00.000Z',
    updatedAt: '2026-08-12T00:00:00.000Z',
  }
}

/** All findings carry the section id/title they were handed. */
function assertContext(findings: CheckFinding[], sectionId = SID, sectionTitle = TITLE): void {
  for (const f of findings) {
    expect(f.sectionId).toBe(sectionId)
    expect(f.sectionTitle).toBe(sectionTitle)
    expect(f.snippet.length).toBeGreaterThan(0)
  }
}

describe('findFiller — crutch words (ADR 0004: an observation, not a grade)', () => {
  it('reports each filler occurrence', () => {
    const out = findFiller(SID, TITLE, 'I just really want this done.')
    expect(out.map((f) => f.check)).toEqual(['filler', 'filler'])
    expect(out[0]?.message).toContain('“just”')
    expect(out[1]?.message).toContain('“really”')
    expect(out[0]?.snippet).toContain('just')
    assertContext(out)
  })

  it('flags a mid-sentence removable "that" but skips a sentence-initial one', () => {
    const out = findFiller(SID, TITLE, 'That is fine. I know that already.')
    // Leading "That" is a demonstrative subject → skipped; the second "that" → flagged.
    expect(out).toHaveLength(1)
    expect(out[0]?.message).toContain('“that”')
  })

  it('returns nothing for clean prose', () => {
    expect(findFiller(SID, TITLE, 'The door swung open and rain came in.')).toEqual([])
  })
})

describe('findEchoes — a distinctive word repeated close together', () => {
  it('flags each too-close repeat and names the word', () => {
    const out = findEchoes(SID, TITLE, 'The garden was quiet. The garden smelled of rain in the garden.')
    // "garden" appears at word 2, 6, 12 — two repeats fall inside the window.
    expect(out).toHaveLength(2)
    for (const f of out) {
      expect(f.check).toBe('echo')
      expect(f.message).toContain('“garden”')
      expect(f.snippet).toContain('garden')
    }
    assertContext(out)
  })

  it('ignores repeated stopwords and short words', () => {
    expect(findEchoes(SID, TITLE, 'There was a house. There was a car.')).toEqual([])
  })
})

describe('findWeakOpening — throat-clearing at the start', () => {
  it('flags a "So," opener', () => {
    const out = findWeakOpening(SID, TITLE, 'So, I think we should begin.')
    expect(out).toHaveLength(1)
    expect(out[0]?.check).toBe('weak-opening')
    expect(out[0]?.message).toContain('So')
  })

  it('flags a multi-word "In this video" opener', () => {
    const out = findWeakOpening(SID, TITLE, 'In this video I show you three tricks.')
    expect(out).toHaveLength(1)
    expect(out[0]?.snippet.toLowerCase()).toContain('in this video')
  })

  it('leaves a strong opening alone', () => {
    expect(findWeakOpening(SID, TITLE, 'The rain had not stopped for days.')).toEqual([])
  })
})

describe('findNumbers — surface figures, never call them wrong', () => {
  it('lists each figure and flags two nearby figures that differ', () => {
    const out = findNumbers(SID, TITLE, 'Revenue was $3.2M last year, up from $3.5M.')
    // two surfacings + one "these differ" consistency nudge
    expect(out).toHaveLength(3)
    const surfaced = out.filter((f) => f.message.includes('double-check'))
    const differ = out.filter((f) => f.message.includes('differ'))
    expect(surfaced).toHaveLength(2)
    expect(differ).toHaveLength(1)
    expect(differ[0]?.message).toContain('$3.2M')
    expect(differ[0]?.message).toContain('$3.5M')
    assertContext(out)
  })

  it('nudges gently on a suspiciously round figure', () => {
    const out = findNumbers(SID, TITLE, 'We hit 100% adoption.')
    expect(out).toHaveLength(1)
    expect(out[0]?.message).toContain('round figure')
    expect(out[0]?.message).toContain('100%')
  })

  it('reads "40 percent" as a claim', () => {
    const out = findNumbers(SID, TITLE, 'Only 40 percent finished.')
    expect(out).toHaveLength(1)
    expect(out[0]?.snippet).toContain('40 percent')
  })

  it('sees a figure written in Arabic-Indic digits, which `\\d` never did (ADR 0163)', () => {
    const out = findNumbers(SID, TITLE, 'بلغت النسبة ٤٠٪ هذا العام.')
    expect(out).toHaveLength(1)
    expect(out[0]?.message).toContain('٤٠٪')
  })

  it('sees Extended Arabic-Indic digits too', () => {
    const out = findNumbers(SID, TITLE, 'في عام ۲۰۲۶ حدث ذلك.')
    expect(out).toHaveLength(1)
    expect(out[0]?.message).toContain('۲۰۲۶')
  })

  it('compares two nearby Arabic figures of the same kind, folded to one spelling', () => {
    const out = findNumbers(SID, TITLE, 'ارتفع من ٣٫٢٪ إلى ٣٫٥٪ خلال العام.')
    const differ = out.filter((f) => f.message.includes('differ'))
    expect(differ).toHaveLength(1)
    expect(differ[0]?.message).toContain('٣٫٢٪')
    expect(differ[0]?.message).toContain('٣٫٥٪')
  })

  it('reads a round Arabic figure as round', () => {
    const out = findNumbers(SID, TITLE, 'حضر ٥٠٠ شخص.')
    expect(out).toHaveLength(1)
    expect(out[0]?.message).toContain('round figure')
  })
})

describe('findCliches — worn-out phrases from a short list', () => {
  it('flags clichés, including a hyphenated one', () => {
    const out = findCliches(SID, TITLE, 'At the end of the day, it is just low-hanging fruit.')
    expect(out).toHaveLength(2)
    const messages = out.map((f) => f.message)
    expect(messages.some((m) => m.includes('at the end of the day') || m.includes('At the end of the day'))).toBe(true)
    expect(messages.some((m) => m.toLowerCase().includes('low-hanging fruit'))).toBe(true)
    assertContext(out)
  })

  it('returns nothing when there are no clichés', () => {
    expect(findCliches(SID, TITLE, 'She closed the ledger and went home.')).toEqual([])
  })
})

describe('findFilterWords — perception filters that distance the reader', () => {
  it('reports each filter word', () => {
    const out = findFilterWords(SID, TITLE, 'She saw the door and felt afraid. He noticed nothing.')
    expect(out.map((f) => f.check)).toEqual(['filter-word', 'filter-word', 'filter-word'])
    const words = out.map((f) => f.message)
    expect(words[0]).toContain('“saw”')
    expect(words[1]).toContain('“felt”')
    expect(words[2]).toContain('“noticed”')
    assertContext(out)
  })

  it('returns nothing without filter words', () => {
    expect(findFilterWords(SID, TITLE, 'The kettle screamed on the stove.')).toEqual([])
  })
})

describe('findCoverage — structural gaps (empty sections + stubs), never a score (ADR 0004)', () => {
  const TEN = 'One two three four five six seven eight nine ten.' // 10 words

  it('flags a heading with no body yet (including whitespace-only)', () => {
    const out = findCoverage(
      mkDoc([
        { id: 'a', title: 'Intro', body: TEN },
        { id: 'b', title: 'Middle', body: '   ' }, // whitespace-only reads as empty
      ]),
    )
    expect(out).toHaveLength(1)
    expect(out[0]?.check).toBe('coverage')
    expect(out[0]?.sectionId).toBe('b')
    expect(out[0]?.sectionTitle).toBe('Middle')
    expect(out[0]?.message).toContain('no body yet')
    expect(out[0]?.snippet.length).toBeGreaterThan(0)
  })

  it('flags a section far shorter than the piece average as a stub', () => {
    const out = findCoverage(
      mkDoc([
        { id: 'a', title: 'One', body: TEN },
        { id: 'b', title: 'Two', body: TEN },
        { id: 'c', title: 'Three', body: TEN },
        { id: 'd', title: 'Aside', body: 'Draft.' }, // 1 word vs ~10 average
      ]),
    )
    expect(out).toHaveLength(1)
    expect(out[0]?.check).toBe('coverage')
    expect(out[0]?.sectionId).toBe('d')
    expect(out[0]?.message).toContain('very short')
    expect(out[0]?.message).not.toMatch(/\d/) // a plain label, never a number/score
    expect(out[0]?.snippet.length).toBeGreaterThan(0)
  })

  it('does not judge stubs until the piece has enough real sections', () => {
    // Only two non-empty bodies — an "average" is not yet meaningful, so no stub nag.
    const out = findCoverage(
      mkDoc([
        { id: 'a', title: 'One', body: TEN },
        { id: 'b', title: 'Two', body: 'Draft.' },
      ]),
    )
    expect(out).toEqual([])
  })

  it('leaves a well-filled, evenly-sized piece alone', () => {
    const out = findCoverage(
      mkDoc([
        { id: 'a', title: 'One', body: TEN },
        { id: 'b', title: 'Two', body: TEN },
        { id: 'c', title: 'Three', body: TEN },
      ]),
    )
    expect(out).toEqual([])
  })
})

describe('findBidiHazards — RTL/bidi hygiene (COMIC-010), read-only, never a fix (ADR 0004)', () => {
  it('returns nothing for a clean Arabic paragraph', () => {
    expect(
      findBidiHazards(SID, TITLE, 'مرحبا بكم في هذا النص العربي النظيف اليوم.'),
    ).toEqual([])
  })

  it('returns nothing for clean English prose', () => {
    expect(findBidiHazards(SID, TITLE, 'The door swung open and rain came in.')).toEqual([])
  })

  it('flags each invisible bidi control character, named and located — one per occurrence', () => {
    const text = 'Hello‏world and ‫more‬ text.'
    const out = findBidiHazards(SID, TITLE, text)
    expect(out).toHaveLength(3) // U+200F, U+202B, U+202C
    expect(out.every((f) => f.check === 'bidi')).toBe(true)
    expect(out[0]?.message).toContain('U+200F RIGHT-TO-LEFT MARK')
    expect(out[1]?.message).toContain('U+202B RIGHT-TO-LEFT EMBEDDING')
    expect(out[2]?.message).toContain('U+202C POP DIRECTIONAL FORMATTING')
    assertContext(out)
  })

  it('says nothing of a word or a number that keeps its place in an Arabic paragraph', () => {
    for (const text of [
      'هذا النص يحتوي على كلمتين English و Second بداخل فقرة عربية طويلة بما يكفي.',
      'والفقرة الثانية تحتوي أيضا على رقم 42 وعلى 3 مدن في 1946 بداخل نص عربي طويل.',
      'كتبها يوم 30/12/2026 الساعة 10:30 عن iPhone 14-15 وعن السعر 1,250.50 ريالا.',
    ])
      expect(findBidiHazards(SID, TITLE, text), text).toEqual([])
  })

  it('names a number written in parts that a reader sees turned round, as they will see it', () => {
    const seen = (numbers: string) => {
      const out = findBidiHazards(SID, TITLE, `اتصل بنا على الرقم ${numbers} في أي وقت من النهار`)
      assertContext(out)
      return out.map(({ message }) => message.replace(/[\u2066-\u2069]/g, ''))
    }
    expect(seen('+966 50 123 4567')).toEqual([`In “${TITLE}”, readers see “+966 50 123 4567” as “4567 123 50 966+”.`])
    expect(seen('٢٠٢٠-٢٠٢٤')[0]).toContain('“٢٠٢٠-٢٠٢٤” as “٢٠٢٤-٢٠٢٠”')
    expect(seen('+966501234567')[0]).toContain('as “966501234567+”')
    expect(seen('1 250 000')[0]).toContain('as “000 250 1”')
    // A dash alone holds Western digits together where nothing Arabic comes before them on the line.
    expect(findBidiHazards(SID, TITLE, '2020-2024 سنوات طويلة من العمل في المدينة')).toEqual([])
  })

  it('leaves a Latin/digit run alone when its paragraph is not Arabic-dominant', () => {
    // Mostly English with one Arabic word — the share stays well under the threshold.
    const out = findBidiHazards(SID, TITLE, 'This is mostly English text with a little عربي in it.')
    expect(out).toEqual([])
  })
})

describe('findPackagingBidiHazards — the SAME check, over Packaging text (ROOM-007, P6)', () => {
  const base: Packaging = emptyPackaging()

  it('is empty for a fresh, all-blank record', () => {
    expect(findPackagingBidiHazards(base)).toEqual([])
  })

  it('finds nothing in clean English packaging text', () => {
    const packaging: Packaging = {
      ...base,
      titles: [{ id: 't1', text: 'A clean English title' }],
      description: 'A clean English description.',
      tags: 'one, two, three',
    }
    expect(findPackagingBidiHazards(packaging)).toEqual([])
  })

  it('names WHICH field a hidden bidi control character was found in', () => {
    const packaging: Packaging = { ...base, description: 'Hello‏world.' } // U+200F
    const out = findPackagingBidiHazards(packaging)
    expect(out).toHaveLength(1)
    expect(out[0]?.sectionId).toBe('packaging:description')
    expect(out[0]?.sectionTitle).toBe('Description')
    expect(out[0]?.message).toContain('U+200F')
  })

  it('checks every title candidate and every thumbnail-text candidate, each under its own label', () => {
    const packaging: Packaging = {
      ...base,
      titles: [
        { id: 't1', text: 'Clean.' },
        { id: 't2', text: 'Hello‏world.' }, // U+200F
      ],
      thumbnailTexts: [{ id: 'h1', text: 'Also clean.' }],
    }
    const out = findPackagingBidiHazards(packaging)
    expect(out).toHaveLength(1)
    expect(out[0]?.sectionTitle).toBe('Title 2')
  })

  it('names a telephone number in an Arabic description, exactly like the manuscript check', () => {
    const packaging: Packaging = { ...base, description: 'للحجز والاستفسار اتصلوا بنا على 050 123 4567 في أي وقت' }
    const out = findPackagingBidiHazards(packaging)
    expect(out).toHaveLength(1)
    expect(out[0]?.sectionId).toBe('packaging:description')
    expect(out[0]?.message).toContain('4567 123 050')
  })
})

describe('findArabicHygiene — the character-level Arabic facts (ADR 0163), never a fix', () => {
  it('finds nothing in clean Arabic prose', () => {
    expect(
      findArabicHygiene(SID, TITLE, 'مرحبا بكم في هذا النص العربي النظيف اليوم، وشكرا لكم.'),
    ).toEqual([])
  })

  it('finds nothing in English, however it is punctuated', () => {
    expect(findArabicHygiene(SID, TITLE, 'Hello, world; are you there?')).toEqual([])
  })

  it('names a tatweel once per paragraph, and never removes it', () => {
    const text = 'هذا هو الكـــتاب الذي قرأته في الصيف الماضي مع أصدقائي القدامى.'
    const out = findArabicHygiene(SID, TITLE, text)
    expect(out).toHaveLength(1)
    expect(out[0]?.check).toBe('arabic')
    expect(out[0]?.label).toBe('Arabic')
    expect(out[0]?.message).toContain('tatweel')
    expect(out[0]?.message).toContain('U+0640')
    expect(text).toContain('الكـــتاب')
  })

  it('names shaped presentation forms once per run', () => {
    const out = findArabicHygiene(
      SID,
      TITLE,
      'هذا النص فيه ﺍﻟﻜﺘﺎﺏ بشكل غريب جدا وقد جاء من ملف قديم للغاية.',
    )
    expect(out).toHaveLength(1)
    expect(out[0]?.message).toContain('U+FE70–U+FEFC')
  })

  it('names a Latin comma and a Latin question mark once each, and leaves the borrowed marks alone', () => {
    const out = findArabicHygiene(
      SID,
      TITLE,
      'ذهبت إلى السوق, ثم عدت إلى البيت, وبعدها نمت. هل رأيت الكتاب? نعم! ولكن: لم أقرأه.',
    )
    const messages = out.map((f) => f.message)
    expect(messages.filter((m) => m.includes('“,” '))).toHaveLength(1)
    expect(messages.filter((m) => m.includes('“?”'))).toHaveLength(1)
    expect(messages.some((m) => m.includes('“!”'))).toBe(false)
    expect(messages.some((m) => m.includes('“:”'))).toBe(false)
  })

  it('names a space before a closing mark', () => {
    const out = findArabicHygiene(SID, TITLE, 'هل قرأت الكتاب الجديد الذي أهديتك إياه ؟')
    expect(out.filter((f) => f.message.includes('space sits before'))).toHaveLength(1)
  })

  it('names a conjunction waw standing apart from its word', () => {
    const out = findArabicHygiene(
      SID,
      TITLE,
      'ذهبت إلى المكتبة و اشتريت كتابا جديدا ثم عدت إلى البيت مسرورا.',
    )
    expect(out.filter((f) => f.message.includes('conjunction'))).toHaveLength(1)
  })

  it('names two digit families in one paragraph, and says which two', () => {
    const out = findArabicHygiene(
      SID,
      TITLE,
      'صدر الكتاب في عام 2026 الموافق لسنة ١٤٤٧ في مدينة الرياض الجميلة.',
    )
    const mixed = out.filter((f) => f.message.includes('digit families'))
    expect(mixed).toHaveLength(1)
    expect(mixed[0]?.message).toContain('Western 0–9')
    expect(mixed[0]?.message).toContain('Arabic-Indic ٠–٩')
  })

  it('says nothing about one digit family used consistently', () => {
    expect(
      findArabicHygiene(SID, TITLE, 'صدر الكتاب في عام ١٤٤٧ في مدينة الرياض الجميلة.'),
    ).toEqual([])
  })

  it('judges each paragraph on its own script, like the bidi check does', () => {
    const text = 'This English paragraph has a comma, and a question mark?\n\nهل قرأت الكتاب ؟'
    const out = findArabicHygiene(SID, TITLE, text)
    expect(out).toHaveLength(1)
    expect(out[0]?.message).toContain('space sits before')
    // The offset lands in the SECOND paragraph, not the first.
    expect(out[0]?.snippet).toContain('الكتاب')
  })

  it('is empty for blank text', () => {
    expect(findArabicHygiene(SID, TITLE, '   ')).toEqual([])
  })
})

describe('findPackagingArabicHygiene — the SAME check, over Packaging text', () => {
  it('names WHICH field the tatweel was found in', () => {
    const packaging: Packaging = {
      ...emptyPackaging(),
      description: 'هذا هو الكـــتاب الذي قرأته في الصيف الماضي مع أصدقائي القدامى.',
    }
    const out = findPackagingArabicHygiene(packaging)
    expect(out).toHaveLength(1)
    expect(out[0]?.sectionId).toBe('packaging:description')
    expect(out[0]?.sectionTitle).toBe('Description')
  })

  it('is empty for a fresh, all-blank record', () => {
    expect(findPackagingArabicHygiene(emptyPackaging())).toEqual([])
  })
})

describe('runChecks — every check over every section, in document order', () => {
  const doc: StudioDocument = {
    id: 'doc-1',
    title: 'Test piece',
    formatId: 'fmt-x',
    status: 'draft',
    createdAt: '2026-08-12T00:00:00.000Z',
    updatedAt: '2026-08-12T00:00:00.000Z',
    sections: [
      { id: 's1', title: 'Intro', body: 'So, I just really wanted to say this.' },
      { id: 's2', title: 'Body', body: 'She saw the light. It was a game changer at $3.2M versus $3.5M.' },
    ],
  }

  it('collects findings from both sections, tagged by section, section 1 before section 2', () => {
    const out = runChecks(doc)
    expect(out.length).toBeGreaterThan(0)

    const s1 = out.filter((f) => f.sectionId === 's1')
    const s2 = out.filter((f) => f.sectionId === 's2')
    expect(s1.length).toBeGreaterThan(0)
    expect(s2.length).toBeGreaterThan(0)

    // document order: all of section 1's findings come before section 2's
    const firstS2Index = out.findIndex((f) => f.sectionId === 's2')
    const lastS1Index = out.map((f) => f.sectionId).lastIndexOf('s1')
    expect(lastS1Index).toBeLessThan(firstS2Index)

    // section titles are propagated onto findings
    expect(s1.every((f) => f.sectionTitle === 'Intro')).toBe(true)
    expect(s2.every((f) => f.sectionTitle === 'Body')).toBe(true)

    // the kinds we expect actually show up
    const kinds = new Set(out.map((f) => f.check))
    expect(kinds.has('filler')).toBe(true) // "just", "really" in Intro
    expect(kinds.has('weak-opening')).toBe(true) // "So," in Intro
    expect(kinds.has('filter-word')).toBe(true) // "saw" in Body
    expect(kinds.has('cliche')).toBe(true) // "game changer" in Body
    expect(kinds.has('number')).toBe(true) // the two figures in Body
  })

  it('is deterministic — identical input yields identical output', () => {
    expect(runChecks(doc)).toEqual(runChecks(doc))
  })

  it('folds coverage findings into their own section block, in document order', () => {
    const withGap = mkDoc([
      { id: 's1', title: 'Intro', body: 'The rain had just not stopped for days.' }, // a filler ("just")
      { id: 's2', title: 'Empty', body: '' }, // a coverage gap
    ])
    const out = runChecks(withGap)
    const coverage = out.filter((f) => f.check === 'coverage')
    expect(coverage).toHaveLength(1)
    expect(coverage[0]?.sectionId).toBe('s2')

    // the s2 coverage finding stays grouped after all of s1's findings
    const firstS2Index = out.findIndex((f) => f.sectionId === 's2')
    const lastS1Index = out.map((f) => f.sectionId).lastIndexOf('s1')
    expect(lastS1Index).toBeLessThan(firstS2Index)
  })
})

/**
 * ADR 0171 — the five list-driven checks read Arabic. Before it, `normalize` turned every
 * Arabic character into a space, so these checks did not fail on Arabic, they were blind
 * to it. Every string below is real Arabic prose, not transliteration.
 */
describe('the list-driven checks on Arabic', () => {
  describe('findEchoes', () => {
    it('names a content word repeated close together', () => {
      const out = findEchoes(SID, TITLE, 'المدينة كبيرة. تحتاج المدينة إلى خطة، وتبقى المدينة بلا حل.')
      expect(out.length).toBe(2)
      expect(out[0]?.message).toContain('المدينة')
      expect(out[0]?.message).toContain('repeats close together')
    })

    it('folds diacritics and tatweel, so one word spelled three ways is one word', () => {
      const out = findEchoes(SID, TITLE, 'الكِتَاب مفيد، والكتاب على الطاولة، الكـ__TATWEEL__تاب هنا.'.replace('__TATWEEL__', ''))
      expect(out.length).toBe(1)
    })

    it('does not apply the four-letter floor, which is an English rule', () => {
      // بيت is three letters and is a content word; the English floor would hide it.
      const out = findEchoes(SID, TITLE, 'زرع بيت ثم بيت آخر خلف السور.')
      expect(out.length).toBe(1)
      expect(out[0]?.message).toContain('بيت')
    })

    it('says nothing about repeated function words', () => {
      expect(findEchoes(SID, TITLE, 'في البيت وفي الحديقة، في المدرسة وفي السوق.')).toEqual([])
    })
  })

  describe('findFiller', () => {
    it('names a pleonasm as حشو, not as a crutch word', () => {
      const out = findFiller(SID, TITLE, 'حضرنا ورشة العمل أمس.')
      expect(out.length).toBe(1)
      expect(out[0]?.message).toContain('ورشة العمل')
      expect(out[0]?.message).toContain('حشو')
    })

    it('reads through a proclitic on the first word', () => {
      const out = findFiller(SID, TITLE, 'اهتم الفريق بالضروريات الأساسية للمشروع.')
      expect(out.length).toBe(1)
      expect(out[0]?.message).toContain('بالضروريات الأساسية')
    })

    it('reads through diacritics written inside the word', () => {
      expect(findFiller(SID, TITLE, 'حضرنا وَرْشَة العمل أمس.').length).toBe(1)
    })

    it('says nothing about ordinary Arabic prose', () => {
      expect(findFiller(SID, TITLE, 'لم يتوقف المطر منذ أيام، وظل الشارع فارغًا.')).toEqual([])
    })
  })

  describe('findWeakOpening', () => {
    it('carries the authority that names the fault, not the English word for it', () => {
      const out = findWeakOpening(SID, TITLE, 'هناك خطأ في الجملة.')
      expect(out.length).toBe(1)
      expect(out[0]?.message).toContain('هناك')
      expect(out[0]?.message).toContain('displaces the real subject')
      expect(out[0]?.message).not.toContain('throat-clearing')
    })

    it('reads the intensifying إن at the head of a sentence', () => {
      expect(findWeakOpening(SID, TITLE, 'إن الأمر جلل.').length).toBe(1)
    })

    it('stops at a word boundary, so إنسان is not إن', () => {
      expect(findWeakOpening(SID, TITLE, 'إنسان يكتب كل يوم.')).toEqual([])
    })

    it('says nothing about a sentence that opens on its subject', () => {
      expect(findWeakOpening(SID, TITLE, 'المطر لم يتوقف منذ أيام.')).toEqual([])
    })
  })

  describe('the two lists that are empty on purpose', () => {
    it('finds no Arabic cliché, because no Arabic authority publishes the list', () => {
      expect(findCliches(SID, TITLE, 'في نهاية المطاف، الأمر يستحق العناء.')).toEqual([])
    })

    it('finds no Arabic filter word, because those words are أفعال القلوب', () => {
      expect(findFilterWords(SID, TITLE, 'رأيت أن الطريق طويل، وظننت أنه أقصر.')).toEqual([])
    })
  })
})


describe('constraints — the check the WRITER declares (ADR 0187)', () => {
  it('says nothing at all until a constraint is pulled on', () => {
    expect(findConstraintBreaks(SID, TITLE, 'A long sentence that would cross any cap.', [])).toEqual([])
  })

  describe('a cap on the sentence, counted the same way in both scripts', () => {
    const cap = [{ id: 'sentence-cap' as const, number: 5 }]

    it('names an English sentence that runs past it, and leaves one that does not', () => {
      const found = findConstraintBreaks(
        SID,
        TITLE,
        'Short enough here. This one runs on and on well past the cap you set.',
        cap,
      )
      expect(found).toHaveLength(1)
      expect(found[0]!.check).toBe('constraint')
      expect(found[0]!.label).toBe('Constraints')
      expect(found[0]!.message).toContain('past the 5 you set')
    })

    it('reads Arabic sentences, including the Arabic full stop and question mark', () => {
      const found = findConstraintBreaks(
        SID,
        TITLE,
        'جملة قصيرة۔ هذه الجملة الطويلة تتجاوز الحد الذي وضعته لنفسك بكثير؟',
        cap,
      )
      expect(found).toHaveLength(1)
      expect(found[0]!.message).toContain('past the 5 you set')
    })

    it('ignores a cap of zero rather than flagging every sentence', () => {
      expect(findConstraintBreaks(SID, TITLE, 'Anything at all.', [{ id: 'sentence-cap', number: 0 }])).toEqual([])
    })
  })

  describe('the words the writer is avoiding', () => {
    it('names an English word wherever it appears', () => {
      const found = findConstraintBreaks(SID, TITLE, 'A journey, and then another journey.', [
        { id: 'avoid', words: ['journey'] },
      ])
      expect(found).toHaveLength(2)
      expect(found[0]!.message).toContain('journey')
    })

    it('finds an Arabic word bare, with the article, and through an attached prefix', () => {
      const found = findConstraintBreaks(
        SID,
        TITLE,
        'رحلة طويلة. بدأت الرحلة ثم انتهت، وبالرحلة تعلمنا، وللرحلة ثمن.',
        [{ id: 'avoid', words: ['رحلة'] }],
      )
      expect(found).toHaveLength(4)
      expect(found[0]!.message).toContain('avoiding')
    })

    it('does not inflect further — a plural the writer did not name is not banned', () => {
      expect(
        findConstraintBreaks(SID, TITLE, 'الرحلات كثيرة.', [{ id: 'avoid', words: ['رحلة'] }]),
      ).toEqual([])
    })

    it('says nothing for an empty list', () => {
      expect(findConstraintBreaks(SID, TITLE, 'Anything.', [{ id: 'avoid', words: [] }])).toEqual([])
    })
  })

  describe('every sentence a question', () => {
    const rule = [{ id: 'every-sentence-a-question' as const }]

    it('leaves a question and names a statement, in English', () => {
      const found = findConstraintBreaks(SID, TITLE, 'Is this a question? This is not.', rule)
      expect(found).toHaveLength(1)
      expect(found[0]!.snippet).toBe('This is not.')
    })

    it('accepts the Arabic question mark, and names the Arabic statement', () => {
      const found = findConstraintBreaks(SID, TITLE, 'هل هذا سؤال؟ هذا ليس سؤالًا.', rule)
      expect(found).toHaveLength(1)
      expect(found[0]!.snippet).toBe('هذا ليس سؤالًا.')
    })
  })

  it('reaches the writer through runChecks, and only when the document declares one', () => {
    const base: StudioDocument = {
      id: 'd1',
      title: 'A piece',
      formatId: 'essay',
      status: 'draft',
      sections: [{ id: SID, title: TITLE, body: 'A sentence that is far too long for the cap.' }],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    expect(runChecks(base).some((f) => f.check === 'constraint')).toBe(false)
    const declared = { ...base, constraints: [{ id: 'sentence-cap' as const, number: 4 }] }
    expect(runChecks(declared).some((f) => f.check === 'constraint')).toBe(true)
  })

  /**
   * THE WORDING RULES (ADR 0227) — the writer's own rule, read back in their own words.
   *
   * The sentence a hit lands with is the thing worth pinning: every noun in it came from
   * the rule, so a studio that started paraphrasing the reason would fail here.
   */
  describe('the words this job says instead', () => {
    const rule = [
      {
        id: 'say-instead' as const,
        rules: [
          { avoid: ['cheap'], instead: 'affordable', reason: 'The price is the proof.' },
          { avoid: ['مضمون'], reason: 'كل كلمة يقين تحتاج دليلا بجانبها.' },
        ],
      },
    ]

    it('names the word, the word to say instead, and the writer’s own reason', () => {
      const found = findConstraintBreaks(SID, TITLE, 'It is cheap and it is good.', rule)
      expect(found).toHaveLength(1)
      expect(found[0]!.check).toBe('constraint')
      expect(found[0]!.label).toBe('Constraints')
      expect(found[0]!.message).toBe('“cheap” is here. You say “affordable”. The price is the proof.')
    })

    it('reads Arabic through the article and the attached prefixes', () => {
      const found = findConstraintBreaks(SID, TITLE, 'نتيجة مضمونة والمضمون هنا.', rule)
      expect(found).toHaveLength(1)
      expect(found[0]!.message).toContain('كل كلمة يقين')
    })

    it('says only what it can see when the rule names no replacement', () => {
      const found = findConstraintBreaks(SID, TITLE, 'A guaranteed result.', [
        { id: 'say-instead', rules: [{ avoid: ['guaranteed'], reason: 'It needs a proof.' }] },
      ])
      expect(found[0]!.message).toBe('“guaranteed” is here. It needs a proof.')
    })

    it('fires on a document that declares no constraint of its own', () => {
      const doc: StudioDocument = {
        id: 'd2',
        title: 'An asset',
        formatId: 'essay',
        status: 'draft',
        sections: [{ id: SID, title: TITLE, body: 'It is cheap.' }],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      }
      expect(runChecks(doc).some((f) => f.check === 'constraint')).toBe(false)
      const found = runChecks(doc, { jobConstraints: rule }).filter((f) => f.check === 'constraint')
      expect(found).toHaveLength(1)
      expect(found[0]!.message).toContain('affordable')
    })
  })
})

/** The words to check (ADR 0257 VD-17): where each is, the writer's reason, and nothing to say instead. */
describe('the job’s words to check', () => {
  const list = (...rules: { avoid: string[]; reason?: string }[]) => [{ id: 'review-list' as const, rules }]
  const found = (body: string, rules: ReturnType<typeof list>) =>
    runChecks(mkDoc([{ id: SID, title: TITLE, body }]), { jobConstraints: rules }).filter((f) => f.check === 'review-list')

  it('are found with what Arabic attaches to them, in the order the piece says them', () => {
    const body = 'التعويض دُفع. تعويض آخر، وبالتعويض انتهت، ولتعويضه وقت، وللتعويض أيضًا.'
    const at = found(body, list({ avoid: ['تعويض'], reason: 'اسأل المحامي أولًا' }))
    expect(at.map((f) => body.slice(f.at!.start, f.at!.end))).toEqual(['التعويض', 'تعويض', 'وبالتعويض', 'وللتعويض'])
    expect(at.every((f) => f.message === 'اسأل المحامي أولًا' && f.fix === undefined)).toBe(true)
  })

  it('say the word is here where the writer gave no reason, and are silent with no list', () => {
    expect(found('The Compensation was paid.', list({ avoid: ['compensation'] })).map((f) => f.message)).toEqual(['“Compensation” is here.'])
    expect(found('The compensation was paid.', [])).toEqual([])
  })

  it('are no constraint, and a Format that does not declare them does not run them', () => {
    const doc = mkDoc([{ id: SID, title: TITLE, body: 'The compensation was paid.' }])
    const jobConstraints = list({ avoid: ['compensation'] })
    expect(runChecks(doc, { jobConstraints }).some((f) => f.check === 'constraint')).toBe(false)
    expect(runChecks(doc, { jobConstraints, format: { checkIds: ['constraint'] } as never })).toEqual([])
  })

  it('are set aside one place at a time, and come back when their words change', () => {
    const doc = mkDoc([{ id: SID, title: TITLE, body: 'She said the compensation never came. The compensation, he said, was paid in June to them all.' }])
    const jobConstraints = list({ avoid: ['compensation'] })
    const all = runChecks(doc, { jobConstraints }).filter((f) => f.check === 'review-list')
    expect(all).toHaveLength(2)
    const judged = dismissFinding(doc, all[0]!, 'instance')
    const left = (from: StudioDocument) => partitionDismissedFindings(from, runChecks(from, { jobConstraints })).kept.filter((f) => f.check === 'review-list').length
    expect(left(judged)).toBe(1)
    expect(left({ ...judged, sections: judged.sections.map((s) => ({ ...s, body: s.body.replace('She said the', 'She wrote that the') })) })).toBe(2)
  })
})


/* ------------------------------------------------------------------------- *
 * The language pair (ADR 0203) — what one language carries and the other lacks.
 * ------------------------------------------------------------------------- */

const pairDoc = (
  source: string,
  arabic: string,
  extra: Partial<StudioDocument> = {},
): StudioDocument => ({
  ...mkDoc([{ id: SID, title: TITLE, body: source }]),
  translations: [{ id: 't1', code: 'ar', language: 'Arabic', sections: arabic ? { [SID]: arabic } : {} }],
  ...extra,
})

const pairMessages = (doc: StudioDocument): string[] =>
  findTranslationPairs(doc).map((finding) => finding.message)

describe('findLinks — the studio’s one link matcher', () => {
  it('reads http, https and a bare www host', () => {
    expect(findLinks('See https://a.test/x, http://b.test and www.c.test now.').map((hit) => hit.raw)).toEqual([
      'https://a.test/x',
      'http://b.test',
      'www.c.test',
    ])
  })

  it('drops the punctuation a writer types after a link, in either script', () => {
    expect(findLinks('اشترك من https://katib.test/ar، الآن.').map((hit) => hit.raw)).toEqual([
      'https://katib.test/ar',
    ])
    expect(findLinks('Read https://katib.test/en.').map((hit) => hit.raw)).toEqual(['https://katib.test/en'])
  })

  it('finds nothing in prose that only mentions a domain-less word', () => {
    expect(findLinks('Visit the site today.')).toEqual([])
  })
})

describe('findTranslationPairs — figures', () => {
  it('says nothing when the same figure is written in each script’s own digits', () => {
    expect(pairMessages(pairDoc('Save 30% today.', 'وفّر ٣٠٪ اليوم.'))).toEqual([])
  })

  it('reports a figure the script has and the other language does not', () => {
    const out = pairMessages(pairDoc('Save 30% before 5 June.', 'وفّر ٣٠٪ اليوم.'))
    expect(out).toEqual(['The figure “5” is in the script of “Opening” but not in its Arabic.'])
  })

  it('reports a figure the other language has and the script does not — the same drift, found from the other end', () => {
    const out = pairMessages(pairDoc('Save today.', 'وفّر ٤٠٪ اليوم.'))
    expect(out).toEqual(['The figure “\u2068٤٠٪\u2069” is in the Arabic of “Opening” but not in the script.'])
  })

  it('reports one figure once, however many times it is written', () => {
    expect(pairMessages(pairDoc('30% off, yes 30% off.', 'خصم اليوم.'))).toHaveLength(1)
  })
})

describe('findTranslationPairs — links', () => {
  it('says nothing when the same address stands in both, however it is cased or slashed', () => {
    expect(pairMessages(pairDoc('Go to https://Katib.test/Ar/', 'اذهب إلى https://katib.test/Ar'))).toEqual([])
  })

  it('reports an address that never made it across', () => {
    const out = pairMessages(pairDoc('Book at https://katib.test/book now.', 'احجز الآن.'))
    expect(out).toEqual(['The link https://katib.test/book is in the script of “Opening” but not in its Arabic.'])
  })
})

describe('findTranslationPairs — keep-as-is', () => {
  const withMark = (source: string, arabic: string, quote: string): StudioDocument =>
    pairDoc(source, arabic, {
      deliverables: {
        doNotTranslate: [
          {
            id: 'dnt1',
            anchor: {
              id: 'a1',
              sectionId: SID,
              state: 'attached',
              quote,
              start: source.indexOf(quote),
              end: source.indexOf(quote) + quote.length,
              prefix: '',
              suffix: source.slice(source.indexOf(quote) + quote.length),
            },
            createdAt: '2026-09-05T00:00:00.000Z',
          },
        ],
      },
    } as Partial<StudioDocument>)

  it('says nothing when the marked phrase survived verbatim', () => {
    expect(pairMessages(withMark('Katib Studio is here.', 'Katib Studio وصل.', 'Katib Studio'))).toEqual([])
  })

  it('reports a marked phrase that did not survive', () => {
    const out = pairMessages(withMark('Katib Studio is here.', 'استوديو كاتب وصل.', 'Katib Studio'))
    expect(out).toEqual(['“Katib Studio” is marked keep-as-is and does not appear in the Arabic of “Opening”.'])
  })

  it('ignores a mark whose passage was rewritten (detached)', () => {
    const doc = pairDoc('Rewritten entirely.', 'أُعيدت كتابته.', {
      deliverables: {
        doNotTranslate: [
          {
            id: 'dnt1',
            anchor: {
              id: 'a1',
              sectionId: SID,
              state: 'detached',
              quote: 'Katib Studio',
              start: 0,
              end: 12,
              prefix: '',
              suffix: '',
            },
            createdAt: '2026-09-05T00:00:00.000Z',
          },
        ],
      },
    } as Partial<StudioDocument>)
    expect(pairMessages(doc)).toEqual([])
  })
})

describe('findTranslationPairs — when it runs at all', () => {
  it('produces nothing for a document with no languages', () => {
    expect(findTranslationPairs(mkDoc([{ id: SID, title: TITLE, body: 'Save 30% today.' }]))).toEqual([])
  })

  it('never nags a section this language has no words for — that is coverage’s fact, not this one', () => {
    expect(pairMessages(pairDoc('Save 30% today.', ''))).toEqual([])
  })

  it('reaches Findings through runChecks, carrying its section', () => {
    const out = runChecks(pairDoc('Book at https://katib.test/book now.', 'احجز الآن.'))
    const pairs = out.filter((finding) => finding.check === 'translation')
    expect(pairs).toHaveLength(1)
    expect(pairs[0]?.label).toBe('Both languages')
    assertContext(pairs)
  })

  it('is deterministic', () => {
    const doc = pairDoc('Save 30% at https://katib.test now.', 'وفّر اليوم.')
    expect(findTranslationPairs(doc)).toEqual(findTranslationPairs(doc))
  })
})

it('finds a word of the writer’s own list that has a stop, a slash or a capital in it', () => {
  const found = (word: string, text: string) => findConstraintBreaks('s', 'Hero', text, [{ id: 'say-instead', rules: [{ avoid: [word] }] }]).length
  for (const [word, text] of [
    ['ر.س', 'الصندوق 89 ر.س في الشهر'],
    ['ر.س.', 'بـ89 ر.س، شاملة التوصيل'],
    ['24/7', 'Open 24/7 in Riyadh'],
    ['SAR', 'It is 89 SAR a month'],
  ] as const)
    expect(found(word, text), word).toBe(1)
  expect(found('ر.س', 'رسالة')).toBe(0)
  expect(found('…', 'Wait… for it')).toBe(0)
})
