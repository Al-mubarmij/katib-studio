/**
 * Katib core: THE PICTURES ON A PAGE A CAMPAIGN SENDS (ADR 0258 point 4): the posts to approve, a creator's page
 * and the sheet to post from.
 *
 * THE WORDS FIRST. On a link a picture is not in the page: it is kept beside it under the page's own address,
 * by a name its bytes give it, and is asked for when its post is about to be read. Until it is here the words
 * stand in its place, in a box of its shape, so nothing moves when it comes. A file in Hand off has its
 * pictures in it. No picture is asked of anywhere else (`img-src 'self' data:`).
 *
 * Pure but for `picturesOnSheet`, which holds everything it uses, since the file carries it as text
 * (`postingSheetPage.ts`).
 */
import { escapeHtml } from './export'

/** One picture: `name` beside a page on a link, `src` in a file. */
export interface SheetPicture {
  name?: string
  src?: string
  width: number
  height: number
}

export const PICTURES_STYLE = [
  '[data-frame]{position:relative}',
  '[data-shown]{overflow:hidden}',
  '.picture{display:block;width:100%;height:auto}',
  '[data-shown]>.covered{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}',
  '.wait{font-size:1rem;color:#5b574c}',
  '.again{margin-block-start:.75rem}',
]

/** The frame's own attributes, with the shape it keeps until the picture is here. */
export const frameAttrs = ({ src, width, height }: SheetPicture, shaped = true): string =>
  ` data-frame${src ? ' data-shown' : ''}${shaped ? ` style="aspect-ratio:${width}/${height}"` : ''}`

/** `alt` is empty where the words it covers say it. */
export const pictureHtml = ({ name, src, width, height }: SheetPicture, alt: string, file = ''): string =>
  `<img class="picture"${src ? ` src="${escapeHtml(src)}"` : ` data-picture="${escapeHtml(name ?? '')}" hidden`}${file && ` data-file="${escapeHtml(file)}"`} width="${width}" height="${height}" alt="${escapeHtml(alt)}">`

/** What a page does with its pictures in a browser. */
export interface SheetPictures {
  /** The pictures that are on the page now are asked for as they are neared; `drawn` each time one is here, or is not. */
  lay: (drawn: () => void) => void
  /** Whether every picture in here can be seen. */
  here: (within: Element) => boolean
  /** Gives them to whoever asked, each whole: to the phone's own sheet, which can put them among its photos, or
   *  to the computer's downloads. False when nothing was taken. */
  save: (within: Element) => Promise<boolean>
}

export function picturesOnSheet(base: string | null, language: string): SheetPictures {
  const show = language.split('-')[0] === 'ar' ? 'عرض الصورة' : 'Show picture'
  const all = (within: ParentNode) => [...within.querySelectorAll<HTMLImageElement>('img.picture')]
  const isHere = (img: HTMLImageElement) => img.dataset.picture === undefined || (img.closest<HTMLElement>('[data-frame]')?.dataset.shown !== undefined)
  let tell = () => {}
  const load = (img: HTMLImageElement) => {
    if (img.dataset.picture === undefined || img.hasAttribute('src')) return
    img.closest('[data-frame]')?.querySelector('.again')?.remove()
    img.src = base + img.dataset.picture
  }
  const missed = () => {
    for (const img of all(document)) if (img.dataset.missed !== undefined) load(img)
  }
  addEventListener('online', missed)
  const watch =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(
          (seen) => {
            for (const { target, isIntersecting } of seen) {
              if (!isIntersecting) continue
              watch!.unobserve(target)
              for (const img of all(target)) load(img)
            }
          },
          { rootMargin: '100% 0px' },
        )
      : null
  return {
    here: (within) => all(within).every(isHere),
    lay: (drawn) => {
      tell = drawn
      watch?.disconnect()
      for (const img of all(document)) {
        if (isHere(img)) continue
        const frame = img.closest<HTMLElement>('[data-frame]')!
        img.addEventListener('load', () => {
          delete img.dataset.missed
          frame.dataset.shown = ''
          img.hidden = false
          tell()
        })
        img.addEventListener('error', () => {
          img.removeAttribute('src')
          img.dataset.missed = ''
          if (!frame.querySelector('.again')) {
            const again = document.createElement('button')
            again.type = 'button'
            again.className = 'again'
            again.textContent = show
            again.addEventListener('click', () => load(img))
            frame.append(again)
          }
          tell()
        })
        // A post's are asked for together: a slide off to the side is never neared by itself.
        const group = img.closest('[data-pictures]') ?? frame
        if (watch) watch.observe(group)
        else load(img)
      }
    },
    save: async (within) => {
      const files = await Promise.all(all(within).map(async (img) => new File([await (await fetch(img.src)).blob()], img.dataset.file || 'picture.jpg', { type: 'image/jpeg' })))
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files })) {
        try {
          await navigator.share({ files })
          return true
        } catch (reason) {
          if ((reason as DOMException).name === 'AbortError') return false
          // Refused, the press being too long ago: they are downloaded instead.
        }
      }
      for (const file of files) {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(file)
        link.download = file.name
        document.body.append(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
      }
      return true
    },
  }
}
