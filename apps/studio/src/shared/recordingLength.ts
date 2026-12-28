/**
 * HOW LONG A RECORDING IS, in seconds: by the file itself where it is a WhatsApp voice note, which Safari
 * guesses at (`@katib/core/oggOpus`), and by the browser that will play it for any other; `null` where it
 * plays none of its kind. A file written as it was recorded (a `.webm`) can begin without saying, and says so
 * once its end has been looked for.
 */
const WAIT_MS = 8000
/** Further than any recording goes: a player asked for it stops at the end. */
export const PAST_THE_END = 1e7

const tenth = (seconds: number): number => Math.round(seconds * 10) / 10

export async function recordingLength(file: Blob, type: string): Promise<number | null> {
  if (type.startsWith('audio/ogg')) {
    const { oggSeconds } = await import('@katib/core/oggOpus')
    const seconds = oggSeconds(new Uint8Array(await file.arrayBuffer()))
    if (seconds !== null) return tenth(seconds)
  }
  return lengthByPlaying(file, type)
}

function lengthByPlaying(file: Blob, type: string): Promise<number | null> {
  if (typeof Audio !== 'function') return Promise.resolve(null)
  const audio = new Audio()
  const url = URL.createObjectURL(file.type === type ? file : new Blob([file], { type }))
  return new Promise<number | null>((resolve) => {
    const late = setTimeout(() => resolve(null), WAIT_MS)
    const known = () => {
      if (Number.isFinite(audio.duration)) {
        clearTimeout(late)
        resolve(audio.duration > 0 ? tenth(audio.duration) : null)
      } else audio.currentTime = PAST_THE_END
    }
    audio.onloadedmetadata = known
    audio.ondurationchange = () => Number.isFinite(audio.duration) && known()
    audio.onerror = () => {
      clearTimeout(late)
      resolve(null)
    }
    audio.preload = 'metadata'
    audio.src = url
  }).finally(() => {
    audio.removeAttribute('src')
    URL.revokeObjectURL(url)
  })
}
