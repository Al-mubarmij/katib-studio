/**
 * A microphone for the recorded read's checks (VD-9, ADR 0257): a tone of Web Audio's behind the
 * browser's own call. Playwright's WebKit has no microphone, and the ones Chromium and Firefox make
 * up still open the Mac's own input first, where macOS holds them for good. What is recorded, kept
 * and played is each browser's own.
 *
 * Every microphone the page takes is counted, and how far its sounds play, so a check can ask whether
 * one is still held and whether the other really played. Not a `.spec` file.
 */
import { expect, type Locator, type Page } from '@playwright/test'

interface Heard {
  __mics: MediaStreamTrack[]
  /** The furthest any sound has played, in seconds. */
  __played: number
  /** Held, or a browser may collect one while it sounds. */
  __tones: AudioContext[]
  /** The error the next asks get, or none. */
  __refuse?: string
}

export async function withMicrophone(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const heard = window as unknown as Heard
    heard.__mics = []
    heard.__played = 0
    heard.__tones = []
    const tone = () => {
      const audio = new AudioContext()
      const note = audio.createOscillator()
      const out = audio.createMediaStreamDestination()
      note.connect(out)
      note.start()
      void audio.resume()
      heard.__tones.push(audio)
      return Promise.resolve(out.stream)
    }
    // On the prototype: WebKit lets go of `navigator.mediaDevices` and what was put on it.
    MediaDevices.prototype.getUserMedia = async () => {
      if (heard.__refuse) throw new DOMException('', heard.__refuse)
      const stream = await tone()
      heard.__mics.push(...stream.getTracks())
      return stream
    }
    const RealAudio = window.Audio
    window.Audio = function () {
      const audio = new RealAudio()
      // Heard as it goes: at its end a sound is wound back.
      audio.addEventListener('timeupdate', () => {
        heard.__played = Math.max(heard.__played, audio.currentTime)
      })
      return audio
    } as unknown as typeof Audio
  })
}

/** From now on the browser answers a request for the microphone with this error, or gives it. */
export const refuseMicrophone = (page: Page, error: string | null) =>
  page.evaluate((name) => {
    ;(window as unknown as Heard).__refuse = name ?? undefined
  }, error)

/** How many microphones the page still holds: its light in the browser. */
export const microphonesHeld = (page: Page) =>
  page.evaluate(() => (window as unknown as Heard).__mics.filter((track) => track.readyState === 'live').length)

export const expectMicrophoneLetGo = (page: Page) => expect.poll(() => microphonesHeld(page), 'the microphone is let go').toBe(0)

/** The dot and the word that says the same stand side by side, on one line. */
export async function expectDotBesideWord(controls: Locator): Promise<void> {
  const [dot, word] = await Promise.all([controls.locator('[data-recording]').boundingBox(), controls.getByRole('status').boundingBox()])
  expect(dot!.y, 'on the word’s line').toBeGreaterThan(word!.y)
  expect(dot!.y + dot!.height).toBeLessThan(word!.y + word!.height)
  expect(word!.x - (dot!.x + dot!.width), 'just before it').toBeGreaterThan(0)
  expect(word!.x - (dot!.x + dot!.width)).toBeLessThan(12)
}

/** From the next load on, a kept sound takes a second to come. */
export const slowSounds = (page: Page) =>
  page.addInitScript(() => {
    const stores = IDBObjectStore.prototype
    const get = Object.getOwnPropertyDescriptor(stores, 'get')!.value as (this: IDBObjectStore, key: IDBValidKey | IDBKeyRange) => IDBRequest
    stores.get = function (key) {
      const request = get.call(this, key)
      if (this.name !== 'sounds') return request
      const add = request.addEventListener.bind(request) as EventTarget['addEventListener']
      request.addEventListener = (type: string, listener: EventListener) => add(type, (event) => setTimeout(() => listener(event), 1000))
      return request
    }
  })

/** The microphone goes away by itself, as one unplugged does. */
export const unplug = (page: Page) =>
  page.evaluate(() => {
    const track = (window as unknown as Heard).__mics.at(-1)!
    track.stop()
    track.dispatchEvent(new Event('ended'))
  })

/** The furthest any sound of the page has played, in seconds. */
export const played = (page: Page) => page.evaluate(() => (window as unknown as Heard).__played)

export interface KeptSound {
  documentId: string
  section: string
  type: string
  bytes: number
  /** Measured by decoding it; where the browser plays its own recording but does not decode it
   *  (WebKit), by loading it to play. */
  seconds: number
  /** The loudest it gets, 0 to 1; null where it was not decoded. */
  peak: number | null
}

/** Every sound this browser keeps, measured. */
export function keptSounds(page: Page): Promise<KeptSound[]> {
  return page.evaluate(async () => {
    const known = await indexedDB.databases()
    if (!known.some(({ name }) => name === 'katib-recordings')) return []
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-recordings')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('it did not open'))
    })
    const all = <T>(ask: IDBRequest<T>) =>
      new Promise<T>((resolve, reject) => {
        ask.onsuccess = () => resolve(ask.result)
        ask.onerror = () => reject(ask.error ?? new Error('it was not read'))
      })
    if (!db.objectStoreNames.contains('sounds')) return []
    // Read together, as the recording may be on its way out.
    const store = db.transaction('sounds').objectStore('sounds')
    const [keys, values] = (await Promise.all([all(store.getAllKeys()), all(store.getAll())])) as [[string, string][], ArrayBuffer[][]]
    const rows = (await all(db.transaction('recordings').objectStore('recordings').getAll())) as { documentId: string; sections: Record<string, { type: string }> }[]
    db.close()
    const context = new OfflineAudioContext(1, 48000, 48000)
    const measure = async (piece: ArrayBuffer, type: string): Promise<{ seconds: number; peak: number | null }> => {
      try {
        const sound = await context.decodeAudioData(piece.slice(0))
        return { seconds: sound.duration, peak: sound.getChannelData(0).reduce((most, value) => Math.max(most, Math.abs(value)), 0) }
      } catch {
        const audio = document.createElement('audio')
        const loaded = new Promise((resolve, reject) => {
          audio.onloadedmetadata = resolve
          audio.onerror = () => reject(new Error(`it does not load: ${audio.error?.message}, ${piece.byteLength} bytes of ${type}`))
        })
        audio.src = URL.createObjectURL(new Blob([piece], { type }))
        await loaded
        return { seconds: audio.duration, peak: null }
      }
    }
    return Promise.all(
      keys.map(async ([documentId, section], index) => {
        const pieces = values[index]!
        const bytes = pieces.reduce((sum, piece) => sum + piece.byteLength, 0)
        const type = rows.find((row) => row.documentId === documentId)?.sections[section]?.type ?? ''
        const measured = await Promise.all(pieces.map((piece) => measure(piece, type)))
        return {
          documentId,
          section,
          bytes,
          type,
          seconds: measured.reduce((sum, { seconds }) => sum + seconds, 0),
          peak: measured.some(({ peak }) => peak === null) ? null : Math.max(...measured.map(({ peak }) => peak!)),
        }
      }),
    )
  })
}
