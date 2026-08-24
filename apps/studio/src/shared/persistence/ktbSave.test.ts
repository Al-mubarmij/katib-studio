/**
 * saveKtb's file-writing contract (ADR 0012 addendum, 2026-08-24): the Save dialog
 * creates the file on disk BEFORE the write, so a write that dies must not leave a
 * 0-byte `.ktb` husk behind — the husk looks exactly like a saved copy and fails a
 * later import as an empty file. On failure the handle is removed best-effort and
 * the copy still lands through the download fallback.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { serializeKtb, type KtbBundle } from '@katib/core'
import { saveKtb } from './ktbArchive'
import { downloadFile } from '@/shared/download'

vi.mock('@/shared/download', () => ({
  downloadFile: vi.fn(() => ({ filename: '', mime: '', content: '' })),
}))

function makeBundle(): KtbBundle {
  return {
    ktbFormatVersion: 1,
    app: 'katib-studio',
    appVersion: '0.0.0',
    project: {
      id: 'p',
      title: 'X',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      documentIds: ['a'],
      sharedMaterials: [],
    },
    documents: [
      {
        id: 'a',
        title: 'Doc',
        formatId: 'f',
        status: 'draft',
        sections: [{ id: 's1', title: 'S', body: 'words' }],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    materials: [],
    versions: {},
  }
}

type PickerWindow = Window & { showSaveFilePicker?: (opts: unknown) => Promise<unknown> }
const pickerWindow = window as PickerWindow

afterEach(() => {
  delete pickerWindow.showSaveFilePicker
  vi.clearAllMocks()
})

describe('saveKtb (never leave a 0-byte husk)', () => {
  it('writes the serialized bundle through the Save dialog when everything works', async () => {
    const written: string[] = []
    let removed = 0
    pickerWindow.showSaveFilePicker = () =>
      Promise.resolve({
        createWritable: () =>
          Promise.resolve({
            write: (data: string) => {
              written.push(data)
              return Promise.resolve()
            },
            close: () => Promise.resolve(),
          }),
        getFile: () => Promise.resolve(new File([], 'x')),
        remove: () => {
          removed += 1
          return Promise.resolve()
        },
      })

    const bundle = makeBundle()
    await saveKtb(bundle, 'x.ktb')

    expect(written).toEqual([serializeKtb(bundle)])
    expect(removed).toBe(0)
    expect(downloadFile).not.toHaveBeenCalled()
  })

  it('removes the created file and falls back to a download when the write dies', async () => {
    let removed = 0
    pickerWindow.showSaveFilePicker = () =>
      Promise.resolve({
        createWritable: () =>
          Promise.resolve({
            write: () => Promise.reject(new Error('disk said no')),
            close: () => Promise.resolve(),
          }),
        getFile: () => Promise.resolve(new File([], 'x')),
        remove: () => {
          removed += 1
          return Promise.resolve()
        },
      })

    const bundle = makeBundle()
    await saveKtb(bundle, 'x.ktb')

    // The husk is gone, and the copy still lands with its full contents.
    expect(removed).toBe(1)
    expect(downloadFile).toHaveBeenCalledWith({
      filename: 'x.ktb',
      mime: 'application/vnd.katib.project+json',
      content: serializeKtb(bundle),
    })
  })

  it('still falls back to a download when the handle has no remove(), or removal itself fails', async () => {
    pickerWindow.showSaveFilePicker = () =>
      Promise.resolve({
        createWritable: () => Promise.reject(new Error('no writable')),
        getFile: () => Promise.resolve(new File([], 'x')),
        // no remove() at all — older Chromium
      })

    await saveKtb(makeBundle(), 'x.ktb')
    expect(downloadFile).toHaveBeenCalledTimes(1)

    vi.clearAllMocks()
    pickerWindow.showSaveFilePicker = () =>
      Promise.resolve({
        createWritable: () => Promise.reject(new Error('no writable')),
        getFile: () => Promise.resolve(new File([], 'x')),
        remove: () => Promise.reject(new Error('removal blocked too')),
      })

    await saveKtb(makeBundle(), 'x.ktb')
    expect(downloadFile).toHaveBeenCalledTimes(1)
  })

  it('treats a dismissed Save dialog as a quiet no-op — no download is forced', async () => {
    pickerWindow.showSaveFilePicker = () =>
      Promise.reject(new DOMException('dismissed', 'AbortError'))

    await saveKtb(makeBundle(), 'x.ktb')
    expect(downloadFile).not.toHaveBeenCalled()
  })
})
