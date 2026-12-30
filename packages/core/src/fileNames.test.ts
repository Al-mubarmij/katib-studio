import { describe, expect, it } from 'vitest'
import { fileNameStem } from './exportPresets'
import { cutName, eachItsOwn, fileNamed, NAME_BYTES, PATH_LENGTH } from './fileNames'
import { publishArchiveFilename, publishDocumentFolderNames, publishFolderName, type PublishRecipe } from './publish'
import { publishArchive } from './publishArchive'

const bytes = (text: string) => new TextEncoder().encode(text).length
const LONG = 'النص الكامل للحلقة الأولى عن فيضان النيل وما تركه وراءه في المدينة وفي كل بيت من بيوتها القديمة على الضفتين'

describe('a name that opens everywhere (ADR 0243 §5)', () => {
  it('stops at 120 bytes, between two words', () => {
    const cut = cutName(fileNameStem(LONG))
    expect(bytes(cut)).toBeLessThanOrEqual(NAME_BYTES)
    expect(`${fileNameStem(LONG)}-`.startsWith(`${cut}-`)).toBe(true)
    expect(cutName('short-name')).toBe('short-name')
  })
  it('keeps the number it ends in, and the ending of the file', () => {
    expect(cutName('one-two-three-four-12', 12)).toBe('one-two-12')
    const name = fileNamed(`${LONG} ٧`, '-shot-list.csv')
    expect(name).toMatch(/-٧-shot-list\.csv$/)
    expect(bytes(name)).toBeLessThanOrEqual(NAME_BYTES)
  })
  it('cuts one word that is longer than the room, and never half a letter', () => {
    expect(cutName('م'.repeat(90), 21)).toBe('م'.repeat(10))
  })
  it('never makes two the same', () => {
    expect(eachItsOwn(['a', 'a', 'a-2', 'b'])).toEqual(['a-1', 'a-2', 'a-2-4', 'b'])
    const [one, two] = publishDocumentFolderNames([`${LONG} أ`, `${LONG} ب`])
    expect(one).not.toBe(two)
  })
  it('holds for the folder, its archive and a file by itself', () => {
    for (const title of [LONG, 'word '.repeat(60)]) {
      expect(bytes(publishFolderName(title, 'project', '2026-12-30T00:00:00Z', true))).toBeLessThanOrEqual(NAME_BYTES)
      expect(bytes(publishArchiveFilename(title, '2026-12-30T00:00:00Z', true))).toBeLessThanOrEqual(NAME_BYTES)
      expect(bytes(fileNamed(title, '.docx'))).toBeLessThanOrEqual(NAME_BYTES)
    }
  })

  describe('every path of a hand-off', () => {
    const files = [
      { artifactId: 'csv', filename: 'on-screen-text.csv', subfolder: 'on-screen-text', arabicName: 'نص-الشاشة', subfolderArabicName: 'نص-الشاشة' },
      { artifactId: 'html', filename: 'on-screen-text.html', subfolder: 'on-screen-text', arabicName: 'نص-الشاشة', subfolderArabicName: 'نص-الشاشة' },
    ]
    const item = { id: 'text', label: 'Text', note: '', folder: '03-deliverables', nature: 'out' as const, files }
    const recipe = { id: 'r', label: 'R', blurb: '', folders: [{ name: '03-deliverables', label: 'D', arabicName: 'التسليمات' }], items: [item], neverIncluded: [] } as unknown as PublishRecipe
    const pathsOf = async (projectTitle: string, titles: string[], code: 'ar' | 'en') =>
      (
        await publishArchive({
          recipe,
          projectTitle,
          generatedAt: '2026-12-30T00:00:00Z',
          language: { code, dir: code === 'ar' ? 'rtl' : 'ltr' },
          sha256: () => Promise.resolve('0'),
          parts: titles.map((documentTitle) => ({ documentTitle, items: [item], packet: { artifacts: files.map(({ artifactId, filename }) => ({ id: artifactId, filename, mime: '', content: 'x' })) } })),
        } as unknown as Parameters<typeof publishArchive>[0])
      ).paths

    it.each([
      ['ar', LONG],
      ['en', 'The whole script of the first episode about the flood of the Nile and what it left behind it in the city and in each of its houses'],
    ] as const)('fits, with every ending whole and the project’s long name once: %s', async (code, title) => {
      for (const titles of [['النص'], Array.from({ length: 12 }, (_, at) => `${title} ${at + 1}`), [title, title]]) {
        const paths = await pathsOf(title, titles, code)
        expect(new Set(paths).size).toBe(titles.length * 2 + 1)
        for (const path of paths) {
          expect(path.length, path).toBeLessThanOrEqual(PATH_LENGTH)
          for (const name of path.split('/')) expect(bytes(name), name).toBeLessThanOrEqual(NAME_BYTES)
          expect(path).toMatch(/\/(start\.html|.*on-screen-text\.(csv|html))$/)
          expect(path.split('/').slice(1).join('/')).not.toContain(fileNameStem(title).slice(0, 50))
        }
      }
    })
    it('leaves a short name as it was', async () => {
      expect(await pathsOf('Nile', ['Script', 'Short'], 'en')).toContain('nile-2026-12-30/script/03-deliverables/on-screen-text/nile-script-on-screen-text.csv')
    })
  })
})
