import { describe, expect, it } from 'vitest'
import { counted, listComma } from './listWords'

const DOCUMENTS = { one: 'مستند واحد', two: 'مستندان', few: '{count} مستندات', many: '{count} مستندًا', other: '{count} مستند' }

describe('a list and a count in the language they are read in (ADR 0243)', () => {
  it('has the comma of its language', () => {
    expect([listComma('ar'), listComma('ar-SA'), listComma('en')]).toEqual(['، ', '، ', ', '])
  })
  it('gives an Arabic noun the form its number asks for', () => {
    expect([1, 2, 3, 10, 11, 99, 100, 103].map((count) => counted(count, 'ar', DOCUMENTS))).toEqual([
      'مستند واحد', 'مستندان', '٣ مستندات', '١٠ مستندات', '١١ مستندًا', '٩٩ مستندًا', '١٠٠ مستند', '١٠٣ مستندات',
    ])
  })
  it('writes a number as it is given', () => {
    expect(counted(5000, 'en', { one: '{count} character', other: '{count} characters' }, '5,000')).toBe('5,000 characters')
    expect(counted(5000, 'ar', { many: '{count} حرفًا', other: '{count} حرف' }, '5,000')).toBe('٥٬٠٠٠ حرف')
  })
})
