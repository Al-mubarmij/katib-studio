/**
 * A kept read in a phone's Properties (VD-8, ADR 0257): the Inspector's facts and acts
 * (`pages/editor/rehearsal/YourRead.tsx`) as the sheet's own rows.
 *
 * Precedent: `reference/patterns/timing-a-rehearsal.md`, in `propertiesSheet.tsx`'s rows.
 */
import { Suspense, lazy } from 'react'
import type { Section } from '@katib/core'
import { useDocumentRead, useSectionRead } from '@/pages/editor/rehearsal/YourRead'
import { FactRow } from '@/shared/phone/controls'
import { ListRow } from '@/shared/phone/rows'

function SectionRead({ section }: { section: Section }) {
  const read = useSectionRead(section)
  return read && <FactRow {...read} />
}

function DocumentRead() {
  const read = useDocumentRead()
  if (!read) return null
  return (
    <>
      <FactRow label={read.label} value={read.value} />
      <ListRow title={read.pace} />
      {read.acts.map(({ label, why, writes, run }) => (
        <ListRow key={label} title={label} tone="act" writes={writes} disabled={why !== null} reason={why ?? undefined} onPress={run} />
      ))}
    </>
  )
}

/** The recording of the read (VD-9), under its time. */
const KeptRecording = lazy(() => import('./phoneKeptRecording'))

/** The section's, or with none the document's. */
export default function PhoneKeptRead({ section }: { section?: Section }) {
  return (
    <>
      {section ? <SectionRead section={section} /> : <DocumentRead />}
      <Suspense>
        <KeptRecording section={section} />
      </Suspense>
    </>
  )
}
