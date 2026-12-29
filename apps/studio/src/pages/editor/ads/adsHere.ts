/**
 * THE AD THAT IS PRESSED IN ADS, AND THE SHEET THAT CAME BACK (ADR 0259 point 9), until the writer keeps what it
 * says or leaves it. A sheet is held here and nowhere else: nothing of it is the project's before Keep.
 */
import { useSyncExternalStore } from 'react'
import { readReturned, type Ad, type Returned } from '@katib/core/adSheet'
import { projectIdOf } from '@katib/core'
import { formatFor } from '@katib/packs'
import { errorNotice } from '@/features/session/notice'
import { chooseFile } from '@/shared/chooseFile'
import type { TypeActs } from '../typeParts'

export const ADS_VIEW = 'type.ads'
export const isAdPage = (formatId: string) => formatFor(formatId)?.piece === 'ads'
/** What a sheet's file is, for the window that chooses one. */
export const SHEET_FILES = '.csv,.tsv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
export const isSheetFile = ({ name, type }: { name?: string; type: string }) => /\.(csv|tsv|xlsx?)$/i.test(name ?? '') || /csv|tab-separated|spreadsheetml|ms-excel/i.test(type)

export interface SheetHere {
  projectId: string
  /** The file's name. */
  name: string
  /** A workbook may have more than one. */
  tables: readonly (readonly (readonly string[])[])[]
}
let here: { ad: string | null; sheet: SheetHere | null } = { ad: null, sheet: null }
const listeners = new Set<() => void>()
const put = (next: Partial<typeof here>) => {
  here = { ...here, ...next }
  for (const tell of listeners) tell()
}
export const pickAd = (ad: string | null) => put({ ad })
export const putSheet = (sheet: SheetHere | null) => put({ sheet })
const listen = (tell: () => void) => {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}
export const useAdsHere = () => useSyncExternalStore(listen, () => here)

/** What the file's table with the most ads on it says, or null where none has one. */
export const tableWithAds = (tables: readonly (readonly (readonly string[])[])[], ads: readonly Ad[]): Returned | null =>
  tables.map((rows) => readReturned(rows, ads)).reduce<Returned | null>((best, one) => (one && (!best || one.rows.filter(({ ad }) => ad).length > best.rows.filter(({ ad }) => ad).length) ? one : best), null)

/** A file read as a sheet that came back: Ads opens with what it says. One dropped on the project that says
 *  nothing of its ads is `otherwise`'s. */
export async function takeSheet(file: File, acts: TypeActs, otherwise?: () => void): Promise<void> {
  const studio = acts.studio()
  const { activeProject: project, activeDocument, documents, readDocument, projectLanguage } = studio
  if (!project) return
  if (otherwise && !isSheetFile(file)) return otherwise()
  const { readSheets, TABLE_PROBLEMS } = await import('@/shared/tableFile')
  const read = await readSheets(file, new Uint8Array(await file.arrayBuffer()))
  if ('problem' in read) return otherwise ? otherwise() : studio.showNotice(errorNotice(TABLE_PROBLEMS[read.problem]))
  const tables = read.sheets.map(({ rows }) => rows)
  if (otherwise) {
    const { adsIn } = await import('./useAds')
    const wanted = documents.filter((doc) => projectIdOf(doc) === project.id && isAdPage(doc.formatId))
    const pages = await Promise.all(wanted.map(({ id }) => (id === activeDocument?.id ? Promise.resolve(activeDocument) : readDocument(id).catch(() => null))))
    if (!tableWithAds(tables, adsIn(project, pages.filter((page) => !!page), projectLanguage.language))) return otherwise()
  }
  putSheet({ projectId: project.id, name: file.name, tables })
  acts.showView(ADS_VIEW)
}

/** A file of rows chosen from the computer. */
export const bringSheet = (acts: TypeActs) => void chooseFile(SHEET_FILES).then((file) => file && takeSheet(file, acts))
