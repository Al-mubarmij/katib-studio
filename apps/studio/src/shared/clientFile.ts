/**
 * WHAT A FILE A CLIENT SENT IS, by its type or its name: a table, a recording, or neither (ADR 0259
 * point 4). A browser gives many of these no type at all, or a different one on each system, so the name's
 * ending is asked too.
 */
import type { MaterialFile } from '@katib/core'

type Named = Pick<MaterialFile, 'name' | 'type'>

const ending = (name: string): string => /\.([a-z0-9]{1,5})$/i.exec(name)?.[1]!.toLowerCase() ?? ''
const base = (type: string): string => type.split(';')[0]!.trim().toLowerCase()

/** An Excel workbook of the kind that is a package of XML. An older `.xls` is another format, and is
 *  kept with no rows read, as a Numbers file is. */
export const isWorkbook = (file: Named): boolean => /^xls[xm]$/.test(ending(file.name)) || base(file.type) === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

/** A file whose rows the studio opens. */
export const isTableFile = (file: Named): boolean => isWorkbook(file) || /^(?:csv|tsv)$/.test(ending(file.name)) || /^text\/(?:csv|tab-separated-values)$/.test(base(file.type))

const SOUNDS: Readonly<Record<string, string>> = {
  m4a: 'audio/mp4', mp3: 'audio/mpeg', wav: 'audio/wav', aac: 'audio/aac', opus: 'audio/ogg', ogg: 'audio/ogg', oga: 'audio/ogg', flac: 'audio/flac', weba: 'audio/webm', amr: 'audio/amr',
}

/** The type a recording is played as, or `null` for any other file, a film's too: it opens in the browser. */
export function recordingType(file: Named): string | null {
  const type = base(file.type)
  // The names these go by on some systems, said the way every browser knows them.
  if (type === 'audio/x-m4a' || type === 'audio/m4a') return 'audio/mp4'
  if (type === 'audio/opus' || type === 'application/ogg') return 'audio/ogg'
  return type.startsWith('audio/') ? type : type.startsWith('video/') ? null : (SOUNDS[ending(file.name)] ?? null)
}
