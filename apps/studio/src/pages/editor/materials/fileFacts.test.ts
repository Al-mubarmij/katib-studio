import { describe, expect, it } from 'vitest'
import { fileFacts, fileKind } from './fileFacts'

const file = (name: string, type: string, size = 245_760) => ({ name, type, size, key: 'k' })

describe("a kept file's line: its kind and size, never its name twice", () => {
  it('names the kind from the media type, as Files and Drive do', () => {
    expect(fileKind(file('map.png', 'image/png'))).toBe('PNG image')
    expect(fileKind(file('logo.svg', 'image/svg+xml'))).toBe('SVG image')
    expect(fileKind(file('INSAG-7.pdf', 'application/pdf'))).toBe('PDF document')
    expect(fileKind(file('notes.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'))).toBe('Word document')
    expect(fileKind(file('talk.m4a', 'audio/x-m4a'))).toBe('M4A audio')
  })

  it('falls back to the extension, and says nothing it cannot tell', () => {
    expect(fileKind(file('episode.ktb', ''))).toBe('KTB file')
    expect(fileKind(file('README', ''))).toBeNull()
  })

  it("gives the kind and size, and the file's own name only once the material is called something else", () => {
    expect(fileFacts(file('map.png', 'image/png'))).toEqual(['PNG image', '240 KB'])
    expect(fileFacts(file('map.png', 'image/png'), 'map.png')).toEqual(['PNG image', '240 KB'])
    expect(fileFacts(file('map.png', 'image/png'), 'The trade routes')).toEqual(['map.png', 'PNG image', '240 KB'])
    expect(fileFacts(file('README', '', 12))).toEqual(['12 bytes'])
  })
})
