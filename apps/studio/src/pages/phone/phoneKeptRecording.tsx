/**
 * Hearing the read back in a phone's Properties (VD-9, ADR 0257): the Inspector's facts and acts
 * (`pages/editor/rehearsal/KeptRecording.tsx`) as the sheet's own rows.
 *
 * Precedent: `reference/patterns/recording-a-read.md`, in `propertiesSheet.tsx`'s rows.
 */
import type { Section } from '@katib/core'
import { useDocumentSound, useSectionSound } from '@/pages/editor/rehearsal/KeptRecording'
import { PauseIcon, PlayTriangleIcon } from '@/shared/onDemand/playerIcons'
import { FactRow } from '@/shared/phone/controls'
import { ListRow } from '@/shared/phone/rows'
import { BarIconButton } from '@/shared/phone/TopBar'

function SectionSound({ section }: { section: Section }) {
  const sound = useSectionSound(section)
  if (!sound) return null
  return (
    <ListRow
      title="Recording"
      value={sound.value}
      trailing={
        sound.playing ? (
          <BarIconButton label="Pause" icon={<PauseIcon size={24} />} onPress={sound.playOrPause} />
        ) : (
          <BarIconButton label="Play" icon={<PlayTriangleIcon size={24} />} onPress={sound.playOrPause} />
        )
      }
    />
  )
}

function DocumentSound() {
  const sound = useDocumentSound()
  if (!sound) return null
  return (
    <>
      <FactRow label="Recording" value={sound.value} />
      <ListRow title="Clear recording" tone="act" onPress={sound.clear} />
    </>
  )
}

/** The section's, or with none the document's. */
export default function PhoneKeptRecording({ section }: { section?: Section }) {
  return section ? <SectionSound key={section.id} section={section} /> : <DocumentSound />
}
