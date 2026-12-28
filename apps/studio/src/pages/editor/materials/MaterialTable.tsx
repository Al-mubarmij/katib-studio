/**
 * A SPREADSHEET'S ROWS WHERE A MATERIAL'S WORDS STAND (ADR 0259 point 4): the desk's table or the phone's
 * list. One whose rows are not in its text yet is read from its file (`heldTable.ts`), and one that cannot be
 * read says why in a line; Download is on the material's ⋮.
 *
 * Precedent: `reference/patterns/a-table-read-and-filtered.md`. Fetched with the first table (ADR 0129).
 */
import { lazy, Suspense, useEffect, useState } from 'react'
import { chromeCount } from '@katib/core'
import { autoDir, Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { FactsDot } from '@/shared/FactsDot'
import { TABLE_LIMITS } from '@/shared/tableFile'
import { useWrites } from '@/shared/projectLimit'
import { fileFacts } from './fileFacts'
import { readHeld, withRows, type HeldTable } from './heldTable'
import type { MaterialPageProps } from './MaterialReader'
import { materialName } from './materialName'
import './tablePage.css'

const TablePage = lazy(() => import('./TablePage'))
const PhoneTable = lazy(() => import('./PhoneTable'))

const PROBLEM = {
  password: 'This file has a password.',
  long: `This table is over ${chromeCount(TABLE_LIMITS.rows)} rows, ${TABLE_LIMITS.columns} columns or ${TABLE_LIMITS.bytes / 1_000_000} MB of text.`,
  unreadable: 'This file could not be read.',
  missing: 'That file could not be opened. Try again.',
}

export default function MaterialTable(props: MaterialPageProps) {
  const { material, phone } = props
  const { materialSeam } = useStudio()
  const mayKeep = useWrites().limit === null
  const { key, table } = material.file!
  const [held, setHeld] = useState<{ key: string; read: HeldTable } | null>(null)
  useEffect(() => {
    if (table !== undefined) return
    let here = true
    void readHeld(materialSeam, material, mayKeep).then((read) => here && setHeld({ key, read }))
    return () => {
      here = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, table, mayKeep])

  const read = held && held.key === key ? held.read : null
  const whole = table !== undefined ? material : read && 'text' in read ? withRows(material, read.text) : null
  if (whole)
    return (
      <Suspense fallback={null}>
        {phone ? <PhoneTable {...props} material={whole} /> : <TablePage {...props} material={whole} />}
      </Suspense>
    )
  return (
    <div id={`${props.idPrefix}-body`} className="mr-page__unread">
      <p className="w-meta mr-page__file">
        {fileFacts(material.file!, materialName(material)).map((fact, index) => (
          <span key={`${index}-${fact}`}>
            {index > 0 ? <FactsDot /> : null}
            <Bidi>{fact}</Bidi>
          </span>
        ))}
      </p>
      {read && 'problem' in read ? (
        <p className="w-note" role="status">
          {PROBLEM[read.problem]}
        </p>
      ) : null}
      {material.body ? (
        <p className="w-prose mr-page" {...autoDir(material.body)}>
          {material.body}
        </p>
      ) : null}
    </div>
  )
}
