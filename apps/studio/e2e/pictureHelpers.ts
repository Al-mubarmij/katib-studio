/**
 * Pictures for a campaign's posts (C10-10, ADR 0258 point 4), drawn here: no photograph of anybody. Each is a
 * scene of soft shapes and grain, as heavy as a photograph is, with a letter at its top left corner, so a
 * picture that is turned, cropped or not itself is seen to be. Not a `.spec` file.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'

interface Drawing {
  width: number
  height: number
  type?: 'image/jpeg' | 'image/png' | 'image/webp'
  mark?: string
  hue?: number
}

/** Drawn in a page of its own, so no clock or change of the studio's is in it. */
export async function draw(page: Page, { width, height, type = 'image/jpeg', mark = 'A', hue = 30 }: Drawing): Promise<Buffer> {
  const own = await page.context().newPage()
  const text = await own.evaluate(
    async ({ width, height, type, mark, hue }) => {
      const canvas = document.createElement('canvas')
      ;[canvas.width, canvas.height] = [width, height]
      const on = canvas.getContext('2d')!
      const ground = on.createLinearGradient(0, 0, width, height)
      ground.addColorStop(0, `hsl(${hue} 45% 82%)`)
      ground.addColorStop(1, `hsl(${hue + 30} 40% 38%)`)
      on.fillStyle = ground
      on.fillRect(0, 0, width, height)
      let seed = 7
      const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let at = 0; at < 90; at += 1) {
        const [x, y, r] = [next() * width, next() * height, (0.03 + next() * 0.12) * Math.min(width, height)]
        const light = on.createRadialGradient(x - r / 3, y - r / 3, r / 8, x, y, r)
        light.addColorStop(0, `hsl(${hue + next() * 50} 55% ${60 + next() * 30}% / 0.7)`)
        light.addColorStop(1, `hsl(${hue} 50% 25% / 0)`)
        on.fillStyle = light
        on.beginPath()
        on.arc(x, y, r, 0, 7)
        on.fill()
      }
      // Grain, which is most of what a photograph weighs.
      const tile = document.createElement('canvas')
      tile.width = tile.height = 512
      const grain = tile.getContext('2d')!
      const dots = grain.createImageData(512, 512)
      for (let at = 0; at < dots.data.length; at += 4) {
        dots.data[at] = dots.data[at + 1] = dots.data[at + 2] = next() * 255
        dots.data[at + 3] = 22
      }
      grain.putImageData(dots, 0, 0)
      on.fillStyle = on.createPattern(tile, 'repeat')!
      on.fillRect(0, 0, width, height)
      const size = Math.min(width, height) / 4
      on.fillStyle = 'white'
      on.fillRect(size / 4, size / 4, size, size)
      on.fillStyle = 'black'
      on.font = `700 ${size * 0.8}px sans-serif`
      on.textAlign = 'center'
      on.textBaseline = 'middle'
      on.fillText(mark, size * 0.75, size * 0.8)
      const blob = await new Promise<Blob>((done) => canvas.toBlob((made) => done(made!), type, 0.92))
      const reader = new FileReader()
      return new Promise<string>((done) => {
        reader.onload = () => done((reader.result as string).split(',')[1]!)
        reader.readAsDataURL(blob)
      })
    },
    { width, height, type, mark, hue },
  )
  await own.close()
  return Buffer.from(text, 'base64')
}

/** What a phone writes in a photo it took, in the middle of Riyadh; `turned` is 6, held upright. */
export const PLACE = 'KatibCam 9000'
export function takenInRiyadh(jpeg: Buffer, turned = 1): Buffer {
  const tiff = Buffer.alloc(200)
  let at = 0
  const u16 = (value: number) => (at = tiff.writeUInt16LE(value, at))
  const u32 = (value: number) => (at = tiff.writeUInt32LE(value, at))
  const entry = (tag: number, type: number, count: number, value: number) => {
    u16(tag)
    u16(type)
    u32(count)
    u32(value)
  }
  at = tiff.write('II', 0)
  u16(42)
  u32(8)
  u16(3)
  entry(0x0110, 2, PLACE.length + 1, 50)
  entry(0x0112, 3, 1, turned)
  entry(0x8825, 4, 1, 70)
  u32(0)
  tiff.write(PLACE, 50)
  at = 70
  u16(4)
  entry(1, 2, 2, 'N'.charCodeAt(0))
  entry(2, 5, 3, 130)
  entry(3, 2, 2, 'E'.charCodeAt(0))
  entry(4, 5, 3, 154)
  u32(0)
  at = 130
  for (const degrees of [[24, 42, 49], [46, 40, 31]]) for (const part of degrees) {
    u32(part)
    u32(1)
  }
  const body = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff])
  const head = Buffer.from([0xff, 0xe1, 0, 0])
  head.writeUInt16BE(body.length + 2, 2)
  return Buffer.concat([jpeg.subarray(0, 2), head, body, jpeg.subarray(2)])
}
/** The parts a JPEG has before its picture, by their marks. */
function partsOf(jpeg: Buffer): string[] {
  const parts: string[] = []
  for (let at = 2; jpeg[at] === 0xff && jpeg[at + 1] !== 0xda; at += 2 + jpeg.readUInt16BE(at + 2)) parts.push(jpeg[at + 1]!.toString(16))
  return parts
}
/** Every tag of its EXIF, with those of the parts it leads to. */
function exifTags(jpeg: Buffer): number[] {
  const from = jpeg.indexOf('Exif\0\0', 0, 'latin1') + 6
  if (from < 6) return []
  const little = jpeg.toString('latin1', from, from + 2) === 'II'
  const u16 = (at: number) => (little ? jpeg.readUInt16LE(from + at) : jpeg.readUInt16BE(from + at))
  const u32 = (at: number) => (little ? jpeg.readUInt32LE(from + at) : jpeg.readUInt32BE(from + at))
  const read = (at: number): number[] =>
    Array.from({ length: u16(at) }, (_, one) => at + 2 + one * 12).flatMap((entry) => [u16(entry), ...([0x8769, 0x8825].includes(u16(entry)) ? read(u32(entry + 8)) : [])])
  return read(u32(4))
}
/** Whether it says anything of its camera, its day or its place. A browser writes a little of its own: Chromium
 *  the colours (e2), Safari an EXIF of the colours and the size (0xa001 to 0xa003) and a newsroom's part (ed)
 *  with no words in it. Any other tag, a comment (fe) or an XMP is the photo's. */
export const saysWhere = (jpeg: Buffer): boolean =>
  partsOf(jpeg).includes('fe') || [PLACE, 'http://ns.adobe.com/xap'].some((words) => jpeg.includes(words)) || exifTags(jpeg).some((tag) => ![0x8769, 0xa001, 0xa002, 0xa003].includes(tag))

/** A file dropped on a place, or pasted there, as a browser gives it. */
export async function give(place: Locator, how: 'drop' | 'paste', name: string, type: string, bytes: Buffer): Promise<void> {
  await place.evaluate(
    (element, { how, name, type, text }) => {
      const data = new DataTransfer()
      data.items.add(new File([Uint8Array.from(atob(text), (one) => one.charCodeAt(0))], name, { type }))
      if (how === 'drop') {
        element.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: data }))
        element.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data }))
      } else {
        const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data })
        // Firefox gives a made event a clipboard of its own, empty.
        if (event.clipboardData?.files.length !== 1) Object.defineProperty(event, 'clipboardData', { value: data })
        element.dispatchEvent(event)
      }
    },
    { how, name, type, text: bytes.toString('base64') },
  )
}

/** Chosen with the computer's own dialog, by the press that opens it. */
export async function chooseFrom(page: Page, press: Locator, name: string, mimeType: string, buffer: Buffer): Promise<void> {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), press.click()])
  await chooser.setFiles({ name, mimeType, buffer })
}

/** The one picture in a place, drawn. */
export async function drawn(within: Locator): Promise<{ width: number; height: number }> {
  const img = within.locator('img').first()
  await expect(img).toBeVisible({ timeout: 20_000 })
  return img.evaluate(async (one: HTMLImageElement) => {
    await one.decode()
    return { width: one.naturalWidth, height: one.naturalHeight }
  })
}
/** The colour of a picture at a place in it, in parts of its width and height. */
export const colourAt = (img: Locator, x: number, y: number): Promise<number[]> =>
  img.evaluate(
    (one: HTMLImageElement, [x, y]) => {
      const canvas = document.createElement('canvas')
      ;[canvas.width, canvas.height] = [one.naturalWidth, one.naturalHeight]
      const on = canvas.getContext('2d')!
      on.drawImage(one, 0, 0)
      return [...on.getImageData(Math.floor(x! * canvas.width), Math.floor(y! * canvas.height), 1, 1).data.slice(0, 3)]
    },
    [x, y],
  )

const SHOTS = new URL('../e2e-shots/C10-10/', import.meta.url)
export async function shot(page: Page, name: string, fullPage = false): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${test.info().project.name}-${name}.png`, SHOTS).pathname, fullPage })
}
export const theme = async (page: Page, value: 'ink' | 'paper') => {
  await page.locator('html').evaluate((element, now) => void ((element as HTMLElement).dataset.theme = now), value)
  await page.waitForTimeout(250)
}
