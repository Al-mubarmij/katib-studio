import { describe, expect, it } from 'vitest'
import { fieldsIn, fieldWordsOf, filledIn, senderOf, withFieldWords, withSender } from './mergeFields'

describe('what a mailer fills in (ADR 0259)', () => {
  it('finds each field once, however the program writes it', () => {
    expect(fieldsIn('أهلًا {الاسم}، يا {الاسم}. {{ first_name }} *|FNAME|*')).toEqual(['{الاسم}', '{{ first_name }}', '*|FNAME|*'])
    expect(fieldsIn('{} { \n } [name]')).toEqual([])
  })

  it('fills them, and says where each place was typed', () => {
    const filled = filledIn('أهلًا {الاسم}، فتحنا', () => 'ريم')
    expect(filled.text).toBe('أهلًا ريم، فتحنا')
    expect(filled.unknown).toEqual([])
    const typed = 'أهلًا {الاسم}، فتحنا'
    expect(filled.typedAt(0)).toBe(0)
    expect(filled.typedAt(filled.text.indexOf('،'))).toBe(typed.indexOf('،'))
    expect(filled.typedAt(filled.text.length)).toBe(typed.length)
    // In the middle of the words that stand for it: after the field.
    expect(filled.typedAt(filled.text.indexOf('يم'))).toBe(typed.indexOf('،'))
  })

  it('leaves out one nobody has said anything of, and names it', () => {
    const filled = filledIn('Hi {name}, {name}', () => null)
    expect(filled).toMatchObject({ text: 'Hi , ', unknown: ['{name}'] })
    expect(filled.typedAt(filled.text.indexOf(',') + 1)).toBe('Hi {name},'.length)
  })

  it('keeps what stands for each on the project, and takes it away when it is emptied', () => {
    const project = { metadata: { projectTypeId: 'project.campaign' } as Record<string, unknown> }
    const named = withFieldWords(withFieldWords(project, '{الاسم}', 'example', 'ريم'), '{الاسم}', 'missing', 'بك')
    expect(fieldWordsOf(named, '{الاسم}')).toEqual({ example: 'ريم', missing: 'بك' })
    expect(fieldWordsOf(named, '{name}')).toEqual({})
    expect(withFieldWords(named, '{الاسم}', 'missing', 'بك')).toBe(named)
    expect(withFieldWords(withFieldWords(named, '{الاسم}', 'example', ''), '{الاسم}', 'missing', '')).toEqual(project)
  })

  it('keeps who the emails and the messages come from, apart', () => {
    const project = withSender(withSender({}, 'email', 'Rawa Coffee'), 'sms', 'Rawa')
    expect([senderOf(project, 'email'), senderOf(project, 'sms')]).toEqual(['Rawa Coffee', 'Rawa'])
    expect(senderOf(withSender(project, 'email', ''), 'email')).toBe('')
    expect(senderOf({ metadata: { senders: 4 } }, 'email')).toBe('')
  })
})
