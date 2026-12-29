/** How much of a line a list of emails has room for: drawn on no page, measured in the letters it is drawn
 *  in, so an Arabic line is cut where Arabic is. `bold` is how many of its characters are in bold. */
let pen: CanvasRenderingContext2D | null | undefined

export function fitted(line: string, bold: number, { width, letters }: { width: number; letters: string }): string {
  pen ??= document.createElement('canvas').getContext('2d')
  if (!pen) return line
  const family = getComputedStyle(document.documentElement).getPropertyValue('--w-font-ui') || 'sans-serif'
  const of = (text: string, weight: number) => {
    pen!.font = `${weight} ${letters} ${family}`
    return pen!.measureText(text).width
  }
  const long = (end: number) => of(line.slice(0, Math.min(end, bold)), 600) + (end > bold ? of(line.slice(bold, end), 400) : 0)
  if (long(line.length) <= width) return line
  const room = width - of('…', 400)
  let [low, high] = [0, line.length]
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if (long(middle) <= room) low = middle
    else high = middle - 1
  }
  // Never between the halves of an emoji, or a letter and its mark.
  while (low > 0 && /^(?:\p{M}|\u200D|[\uDC00-\uDFFF])/u.test(line.slice(low))) low -= 1
  return line.slice(0, low).trimEnd()
}
