import { describe, expect, it } from 'vitest'
import { stemLexicon } from './arabicSpelling'
import { captureDurableTextRange } from './textRange'
import type { Section, StudioDocument } from './document'
import { describeDismissal, dismissFinding, partitionDismissedFindings } from './findingDismissals'
import type { LexiconEntry } from './lexicon'
import {
  changeFormInDocuments,
  findNamesInTwoForms,
  formsInDocuments,
  formsOfName,
  placesToChange,
  readForNames,
  wordsInTwoForms,
  writeAsForm,
  type WrittenForm,
} from './writtenForms'

const doc = (...sections: Array<string | Partial<Section>>): StudioDocument => ({
  id: 'd',
  title: 'D',
  formatId: 'format.long-video',
  status: 'draft',
  sections: sections.map((section, index) => ({ id: `s${index + 1}`, title: '', body: '', ...(typeof section === 'string' ? { body: section } : section) })),
  createdAt: '2026-12-23T00:00:00.000Z',
  updatedAt: '2026-12-23T00:00:00.000Z',
})

/** Words the shipped list knows that open with a letter Arabic also attaches. */
const stems = stemLexicon(['وسام', 'باسم', 'لبنان', 'فعل', 'أعلام', 'إعلام'])

const counts = (forms: readonly WrittenForm[]) => Object.fromEntries(forms.map((form) => [form.text, form.places.length]))
const formsIn = (text: string | StudioDocument, ...spellings: string[]) =>
  counts(formsOfName(readForNames(typeof text === 'string' ? doc(text) : text), spellings, { stems }))
const entry = (word: string, ...aliases: string[]): LexiconEntry => ({ id: word, word, ...(aliases.length ? { aliases } : {}) })

describe('what is a form of a name', () => {
  it('counts two spellings that differ by a hamza on the alef, the listed one first', () => {
    expect(formsIn('جاء احمد ثم رحل أحمد وبقي احمد.', 'أحمد')).toEqual({ أحمد: 1, احمد: 2 })
    expect(formsIn('ذهب إلى ٱلبصرة ثم البصرة.', 'البصرة')).toEqual({ البصرة: 1, ٱلبصرة: 1 })
  })

  it('counts a spelling the writer listed, and a listed one no place writes is left out', () => {
    expect(formsIn('غوغل وجوجل وغوغل', 'غوغل', 'جوجل', 'قوقل')).toEqual({ غوغل: 2, جوجل: 1 })
  })

  it('keeps ى and ي, and ة and ه, apart', () => {
    expect(formsIn('هدى ثم هدي', 'هدى')).toEqual({ هدى: 1 })
    expect(formsIn('فاطمة ثم فاطمه', 'فاطمة')).toEqual({ فاطمة: 1 })
  })

  it('counts letter case', () => {
    expect(formsIn('We shipped Nimbus. Then nimbus grew, and NIMBUS won.', 'Nimbus')).toEqual({ Nimbus: 1, nimbus: 1, NIMBUS: 1 })
  })

  it('offers the listed word first even where it is not written', () => {
    expect(formsIn('احمد وآحمد', 'أحمد')).toEqual({ أحمد: 0, احمد: 1, آحمد: 1 })
  })
})

describe('what is not a second form', () => {
  it('diacritics, tatweel, bidi controls and digit style', () => {
    expect(formsIn('مُحَمَّد ثم محمد ثم محمـــد ثم م\u200Fحمد', 'محمد')).toEqual({ محمد: 4 })
    expect(formsIn('أبولو 11 ثم أبولو ١١', 'أبولو 11')).toEqual({ 'أبولو 11': 2 })
  })

  it("a sentence's first letter", () => {
    expect(formsIn('Machine learning is old. We use machine learning.\nMachine learning won.', 'machine learning')).toEqual({ 'machine learning': 3 })
    expect(formsIn('We use Machine learning here.', 'machine learning')).toEqual({ 'machine learning': 0, 'Machine learning': 1 })
  })

  it('a title in capitals, and a line in capitals', () => {
    expect(formsIn(doc({ title: 'THE NIMBUS STORY', body: 'Nimbus began.\nWHY NIMBUS WON' }), 'Nimbus')).toEqual({ Nimbus: 3 })
    expect(formsIn(doc({ title: 'The Cloud Engine', body: 'A cloud engine.' }), 'cloud engine')).toEqual({ 'cloud engine': 2 })
    // A small letter in a title is not a capital the title asked for.
    expect(formsIn(doc({ title: 'The nimbus story', body: 'We like Nimbus.' }), 'Nimbus')).toEqual({ Nimbus: 1, nimbus: 1 })
  })
})

describe('whole words only', () => {
  it('is never found inside a longer word', () => {
    expect(formsIn('Ali spoke of Alignment, Bali and alibis.', 'Ali')).toEqual({ Ali: 1 })
    expect(formsIn('أحمد والأحمدي وأحمدان', 'أحمد')).toEqual({ أحمد: 1 })
  })

  it('takes a name with what Arabic attaches to it', () => {
    expect(formsIn('وأحمد فأحمد بأحمد كأحمد لأحمد وبأحمد واحمد', 'أحمد')).toEqual({ أحمد: 6, احمد: 1 })
    expect(formsIn('الأنصار والأنصار بالانصار للأنصار وللانصار', 'الأنصار')).toEqual({ الأنصار: 3, الانصار: 2 })
    expect(formsIn('والخرطوم للخرطوم', 'خرطوم')).toEqual({ خرطوم: 2 })
  })

  it('refuses a word the list knows, another name of the project, and the س of a verb', () => {
    // The word list does not know «كريم» (ADR 0257), so a name this short takes no letter alone.
    expect(formsIn('كريم وريم ريم والريم', 'ريم')).toEqual({ ريم: 2 })
    expect(formsIn('وليام ودنقلا', 'دنقلا')).toEqual({ دنقلا: 1 })
    expect(formsIn('وسام ثم سام', 'سام')).toEqual({ سام: 1 })
    expect(formsIn('سعيد ثم عيد', 'عيد')).toEqual({ عيد: 1 })
    expect(formsIn('إلهام ثم هام', 'هام')).toEqual({ هام: 1 })
    expect(counts(formsOfName(readForNames(doc('وديع وديع ديع')), ['ديع'], { stems, otherNames: new Set(['وديع']) }))).toEqual({ ديع: 1 })
  })

  it('reads no single letter as attached when there is no word list', () => {
    expect(counts(formsOfName(readForNames(doc('وأحمد وللأنصار الأنصار أحمد')), ['أحمد']))).toEqual({ أحمد: 1 })
  })

  it('takes the longer of two spellings that meet', () => {
    expect(formsIn('Al-Khurtum and Khurtum', 'Khurtum', 'Al-Khurtum')).toEqual({ Khurtum: 1, 'Al-Khurtum': 1 })
  })
})

describe('the finding', () => {
  const written = doc('جاء احمد ثم أحمد.', 'رحل احمد وهدى.')
  const [finding] = findNamesInTwoForms(written, [entry('هدى'), entry('أحمد')], stems)

  it('is one for a name written in two forms, and none for a name written in one', () => {
    expect(findNamesInTwoForms(written, [entry('هدى'), entry('أحمد')], stems)).toHaveLength(1)
    expect(finding).toMatchObject({ check: 'consistency', message: '«\u2068أحمد\u2069» appears in two different forms.', name: { entryId: 'أحمد' } })
    expect(counts(finding!.name!.forms)).toEqual({ أحمد: 1, احمد: 2 })
    expect(findNamesInTwoForms(doc('احمد واحمد'), [entry('أحمد')], stems)).toEqual([])
  })

  it('compares the spellings of one script: the Latin name in brackets is not a second form', () => {
    const names = [entry('محفوظ', 'Mahfouz', 'Mahfuz')]
    expect(findNamesInTwoForms(doc('محفوظ (Mahfouz)'), names, stems)).toEqual([])
    const [latin] = findNamesInTwoForms(doc('محفوظ (Mahfouz). Mahfuz'), names, stems)
    expect(latin).toMatchObject({ message: '“Mahfouz” appears in two different forms.' })
  })

  it('is set aside for exactly these forms, and a new form brings it back', () => {
    const aside = dismissFinding(written, finding!, 'instance')
    expect(describeDismissal(written, finding!, 'instance')).toEqual({ grain: 'class', check: 'consistency', text: 'أحمد · احمد' })
    const again = (at: StudioDocument) => partitionDismissedFindings(at, findNamesInTwoForms(at, [entry('أحمد')], stems)).kept
    expect(again(aside)).toEqual([])
    expect(again({ ...aside, sections: [{ id: 's1', title: '', body: 'احمد ثم احمد ثم أحمد' }] })).toEqual([])
    expect(again({ ...aside, sections: [...aside.sections, { id: 's3', title: '', body: 'آحمد' }] })).toHaveLength(1)
  })
})

describe('writing a form as another', () => {
  const change = (text: string, kept: string, ...spellings: string[]) => {
    const before = doc(text)
    const places = formsOfName(readForNames(before), spellings, { stems }).filter((form) => form.text !== kept).flatMap((form) => form.places)
    return writeAsForm(before, places, kept).sections[0]!.body
  }

  it('changes every place, or one', () => {
    expect(change('احمد ثم أحمد ثم احمد', 'أحمد', 'أحمد')).toBe('أحمد ثم أحمد ثم أحمد')
    const before = doc('احمد ثم احمد')
    const [, second] = formsOfName(readForNames(before), ['أحمد'], { stems })[1]!.places
    expect(writeAsForm(before, [second!], 'أحمد').sections[0]!.body).toBe('احمد ثم أحمد')
  })

  it('leaves what is attached to a name', () => {
    expect(change('واحمد وباحمد لاحمد', 'أحمد', 'أحمد')).toBe('وأحمد وبأحمد لأحمد')
    expect(change('بالانصار للانصار وللانصار', 'الأنصار', 'الأنصار')).toBe('بالأنصار للأنصار وللأنصار')
  })

  it('joins ل and the article, and parts them', () => {
    expect(change('لكرتوم وبكرتوم', 'الخرطوم', 'الخرطوم', 'كرتوم')).toBe('للخرطوم وبالخرطوم')
    expect(change('للخرطوم والخرطوم', 'كرتوم', 'الخرطوم', 'كرتوم')).toBe('لكرتوم وكرتوم')
    expect(change('الكرتوم', 'الخرطوم', 'كرتوم', 'الخرطوم')).toBe('الخرطوم')
  })

  it('keeps the capitals a place asked for', () => {
    expect(change('E-mail is old. An e-mail came.\nMY E-MAIL IS FULL', 'email', 'email', 'e-mail')).toBe('Email is old. An email came.\nMY EMAIL IS FULL')
    expect(change('Iphone sells. The Iphone.', 'iPhone', 'iPhone')).toBe('iPhone sells. The iPhone.')
  })

  it("leaves a sentence's own capital, and the name is then in one form", () => {
    const before = doc('Nimbus opened. We like Nimbus and nimbus.')
    const forms = formsOfName(readForNames(before), ['Nimbus'])
    const places = placesToChange(before, forms, 'nimbus')
    expect(places.map((place) => place.start)).toEqual([23])
    const after = writeAsForm(before, places, 'nimbus')
    expect(after.sections[0]!.body).toBe('Nimbus opened. We like nimbus and nimbus.')
    expect(findNamesInTwoForms(after, [entry('Nimbus')])).toEqual([])
    expect(placesToChange(before, forms, 'Nimbus').map((place) => place.was)).toEqual(['nimbus'])
  })

  it('changes a title, and refuses a document that has moved on', () => {
    const before = doc({ title: 'احمد', body: 'قال احمد كلمة.' })
    const places = formsOfName(readForNames(before), ['أحمد'], { stems })[1]!.places
    expect(writeAsForm(before, places, 'أحمد').sections[0]).toMatchObject({ title: 'أحمد', body: 'قال أحمد كلمة.' })
    const moved = { ...before, sections: [{ ...before.sections[0]!, body: 'و قال احمد كلمة.' }] }
    expect(writeAsForm(moved, places, 'أحمد')).toBe(moved)
  })

  it.each(['أحمد', 'جوجل', 'أحمد الكبير', 'مد'])('holds the bold, the comment and the italics when the name becomes %s', (kept) => {
    const body = 'قال احمد كلمة هنا، ثم احمد.'
    const before: StudioDocument = {
      ...doc({ body, marks: [{ kind: 'bold', start: 4, end: 8 }, { kind: 'italic', start: 9, end: 13 }] }),
      comments: ['احمد', 'كلمة'].map((quote) => ({
        id: quote,
        kind: 'inline' as const,
        body: '؟',
        createdAt: '',
        updatedAt: '',
        anchor: { ...captureDurableTextRange(body, body.indexOf(quote), body.indexOf(quote) + 4, quote)!, sectionId: 's1' },
      })) as unknown as StudioDocument['comments'],
    }
    const places = formsOfName(readForNames(before), [kept, 'احمد'], { stems }).find((form) => form.text === 'احمد')!.places
    const after = writeAsForm(before, places, kept)
    const text = after.sections[0]!.body
    expect(text).toBe(`قال ${kept} كلمة هنا، ثم ${kept}.`)
    expect(after.sections[0]!.marks?.map((mark) => [mark.kind, text.slice(mark.start, mark.end)])).toEqual([['bold', kept], ['italic', 'كلمة']])
    expect(after.comments?.map((comment) => [comment.anchor.state, comment.anchor.quote])).toEqual([['attached', kept], ['attached', 'كلمة']])
  })
})

describe('across the job', () => {
  const job = [
    { document: { ...doc('احمد وأحمد وAhmad'), id: 'one' }, title: 'One' },
    { document: { ...doc('احمد. احمدي'), id: 'two' }, title: 'Two' },
    { document: { ...doc('لا أحد'), id: 'three' }, title: 'Three' },
  ]

  it('counts each form, and changes one of them only where it is written', () => {
    expect(formsInDocuments(job, ['أحمد', 'Ahmad'], { stems })).toEqual([
      { text: 'أحمد', places: 1, documents: 1 },
      // A name in Latin letters takes the و too.
      { text: 'Ahmad', places: 1, documents: 1 },
      { text: 'احمد', places: 2, documents: 2 },
    ])
    const changed = changeFormInDocuments(job, ['أحمد'], 'احمد', 'أحمد', { stems })
    expect(changed.map(({ id, count, document }) => [id, count, document.sections[0]!.body])).toEqual([
      ['one', 1, 'أحمد وأحمد وAhmad'],
      ['two', 1, 'أحمد. احمدي'],
    ])
  })
})

describe('every word, when the writer asks', () => {
  const said = (text: string, entries: LexiconEntry[] = []) => wordsInTwoForms(doc(text), entries, stems).map((word) => counts(word.forms))

  it('finds the words the fold joins, a letter attached to one aside', () => {
    expect(said('إفريقيا ثم أفريقيا وإفريقيا.')).toEqual([{ إفريقيا: 2, أفريقيا: 1 }])
    expect(said('مدرسة ومدرسه')).toEqual([])
  })

  it('says nothing of two words the list knows, nor of a name already on the list', () => {
    expect(said('أعلام ثم إعلام')).toEqual([])
    expect(said('إفريقيا وأفريقيا بإفريقيا وبأفريقيا', [entry('إفريقيا')])).toEqual([])
  })

  it('compares capitals in a phrase, and not in a word', () => {
    expect(said('The Prime Minister met the prime minister. The state is the State.')).toEqual([{ 'Prime Minister': 1, 'prime minister': 1 }])
    expect(said('The Red Sea. We crossed the Red Sea.')).toEqual([])
  })
})
