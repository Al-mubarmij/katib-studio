/** A picture put in from a file (ADR 0258 point 4). The browser's half is `e2e/postPictures.spec.ts`. */
import { blankMaterial, type StudioDocument } from '@katib/core'
import { pictureIn, picturesAmong } from '@katib/core/pictures'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { putFile, putMaterial } from './putPicture'

const { openPicture, keepFile } = vi.hoisted(() => ({ openPicture: vi.fn(), keepFile: vi.fn() }))
vi.mock('@/shared/pictureCopy', () => ({ openPicture }))
vi.mock('@/features/session/materialFileActs', () => ({ keepFile }))

const page = () => ({ id: 'post', title: 'Post', formatId: 'format.instagram-post', sections: [] }) as unknown as StudioDocument
const said: string[] = []
const studio = { materialSeam: {}, showNotice: ({ text }: { text: string }) => said.push(text) } as unknown as Parameters<typeof putFile>[0]
beforeEach(() => {
  said.length = 0
  openPicture.mockReset().mockResolvedValue({ close: () => {} })
  keepFile.mockReset().mockImplementation((_seam: unknown, _page: unknown, file: File) => Promise.resolve({ name: file.name, type: file.type, size: file.size, key: file.name }))
})

describe('a picture put in from a file', () => {
  it('is a material of the page and its picture, in one change', async () => {
    const change = vi.fn()
    const doc = page()
    expect(await putFile(studio, doc, change, '', new File(['x'], 'bag.jpg', { type: 'image/jpeg' }))).toBe(true)
    expect(change).toHaveBeenCalledTimes(1)
    const next = (change.mock.calls[0]![0] as (one: typeof doc) => typeof doc)(doc)
    expect(pictureIn(next, '')?.title).toBe('bag.jpg')
  })

  it('has a type where the computer gave none and the browser could open it', async () => {
    expect(await putFile(studio, page(), vi.fn(), '', new File(['x'], 'IMG_4031.HEIC'))).toBe(true)
    expect((keepFile.mock.calls[0]![2] as File).type).toBe('image/heic')
  })

  it('is said and not kept where the browser cannot open it', async () => {
    openPicture.mockResolvedValue(null)
    for (const file of [new File(['x'], 'a.heic'), new File(['x'], 'a.txt', { type: 'text/plain' })]) expect(await putFile(studio, page(), vi.fn(), '', file)).toBe(false)
    expect(said).toEqual(['This browser cannot open a HEIC picture. Save it as a JPEG first.', 'This file is not a picture this browser can open.'])
    expect(keepFile).not.toHaveBeenCalled()
  })

  it('from another page comes with the same file, once', () => {
    const material = { ...blankMaterial(), title: 'bag', file: { name: 'bag.jpg', type: 'image/jpeg', size: 1, key: 'k' } }
    let doc = page()
    const change = (edit: (one: typeof doc) => typeof doc) => void (doc = edit(doc))
    putMaterial(change, '', material)
    putMaterial(change, '', material)
    expect(picturesAmong(doc)).toHaveLength(1)
    expect(pictureIn(doc, '')?.file?.key).toBe('k')
  })
})
