/**
 * A COPY OF A PICTURE, made on this device (ADR 0258 point 4): right way up, cropped to a shape where one is
 * asked for, no larger than is asked, on white where it has no ground of its own. It is drawn again from
 * nothing but what is seen, so where it was taken, when and with which camera are not in it. The file it is
 * made from is not changed.
 *
 * Fetched when there is a picture to draw or send, never at the start (ADR 0129).
 */

/** A picture this browser could read. `close` lets go of the room it takes: 48 MB for a phone's photo. */
export interface OpenPicture {
  source: CanvasImageSource
  width: number
  height: number
  close: () => void
}

/** Null where this browser cannot read it, as most cannot read HEIC. */
export async function openPicture(blob: Blob): Promise<OpenPicture | null> {
  try {
    const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' })
    return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() }
  } catch {
    // A drawing with no size in pixels, an SVG, is read by an image element and not by this.
  }
  const url = URL.createObjectURL(blob)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return image.naturalWidth > 0 ? { source: image, width: image.naturalWidth, height: image.naturalHeight, close: () => URL.revokeObjectURL(url) } : null
  } catch {
    URL.revokeObjectURL(url)
    return null
  }
}

export interface Made {
  blob: Blob
  width: number
  height: number
}

/** The narrowest and the widest shape a picture is shown in, its width over its height. */
export type Shape = readonly [number, number]
export const shapeWithin = (ratio: number, [narrow, wide]: Shape): number => Math.min(wide, Math.max(narrow, ratio))

/**
 * The copy, a JPEG of at most `most` bytes. It is made worse before it is made smaller, and never both more
 * than that needs. `shape` crops from the middle; `widest` and `longest` are pixels.
 */
export async function madeOf(picture: OpenPicture, { shape, widest = Infinity, longest = Infinity, most, best = 0.82 }: { shape?: number; widest?: number; longest?: number; most: number; best?: number }): Promise<Made | null> {
  const ratio = shape ?? picture.width / picture.height
  const [w, h] = picture.width / picture.height > ratio ? [picture.height * ratio, picture.height] : [picture.width, picture.width / ratio]
  let by = Math.min(1, widest / w, longest / Math.max(w, h))
  for (let quality = best, tries = 0; tries < 16; tries += 1) {
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(w * by))
    canvas.height = Math.max(1, Math.round(h * by))
    const draw = canvas.getContext('2d')
    if (!draw) return null
    draw.fillStyle = 'white'
    draw.fillRect(0, 0, canvas.width, canvas.height)
    draw.imageSmoothingQuality = 'high'
    draw.drawImage(picture.source, (picture.width - w) / 2, (picture.height - h) / 2, w, h, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality))
    const { width, height } = canvas
    canvas.width = canvas.height = 0
    // A canvas over what this browser can draw comes back empty: a smaller one is tried.
    if (blob && blob.size <= most) return { blob, width, height }
    if (blob && quality > 0.56) quality -= 0.09
    else by *= 0.8
  }
  return null
}

/** As an address a page can carry in itself. */
export const addressOf = (blob: Blob): Promise<string> =>
  new Promise((done, failed) => {
    const reader = new FileReader()
    reader.onload = () => done(reader.result as string)
    reader.onerror = () => failed(new Error('The picture could not be read'))
    reader.readAsDataURL(blob)
  })
