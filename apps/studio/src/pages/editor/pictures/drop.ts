/** A picture's file dropped where it goes, or pasted there (ADR 0258 point 4). One file at a time, as every file is
 *  chosen (`attaching-a-file.md`). */
import { useState, type ClipboardEvent, type DragEvent } from 'react'
import type { StudioDocument } from '@katib/core'
import { useWrites } from '@/shared/projectLimit'
import { useType } from '../typeParts'
import type { Change } from './putPicture'

/** The picture that is copied, where there are no words with it: a copy out of Word has a picture of them. */
export const pictureCopied = (data: DataTransfer | null): File | null =>
  data && !data.types.includes('text/plain') ? ([...data.files].find(({ type }) => type.startsWith('image/')) ?? null) : null

/** Handlers for the place, none where the person may not change it. `on` is null where there is no place. */
export function usePictureDrop(page: StudioDocument, on: string | null, change: Change) {
  const acts = useType()?.acts
  const { limit } = useWrites()
  const [over, setOver] = useState(false)
  if (!acts || on === null || limit !== null) return {}
  const put = (file: File) => void import('./putPicture').then(({ putFile }) => putFile(acts.studio(), page, change, on, file))
  const held = (event: DragEvent) => event.dataTransfer.types.includes('Files')
  return {
    ...(over && { 'data-over': '' }),
    onDragOver: (event: DragEvent) => {
      if (!held(event)) return
      // The pane it stands in would take the file as a material.
      event.preventDefault()
      event.stopPropagation()
      event.dataTransfer.dropEffect = 'copy'
      setOver(true)
    },
    onDragLeave: (event: DragEvent) => {
      if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setOver(false)
    },
    onDrop: (event: DragEvent) => {
      if (!held(event)) return
      event.preventDefault()
      event.stopPropagation()
      setOver(false)
      const file = event.dataTransfer.files[0]
      if (file) put(file)
    },
    onPaste: (event: ClipboardEvent) => {
      const file = pictureCopied(event.clipboardData)
      if (!file) return
      event.preventDefault()
      put(file)
    },
  }
}
