/**
 * THE LAST RECORDING OF EACH DOCUMENT (VD-9, ADR 0257): the writer's own voice reading it, section
 * by section, in a database of its own on this device. It is in no project file, no version, no
 * shared project and nothing the account keeps, because nothing else reads this store.
 *
 * One recording to a document: `keep` replaces the last one whole. What it holds is a row that
 * says which sections it has, and a row of sound for each, so that the facts beside a section are
 * read without the sound.
 *
 * Which documents have one is told to the door after each write (`listed`), because a section's
 * facts ask it before anything is fetched (`recordings.has`, `studioStorage.ts`).
 *
 * The bytes are ArrayBuffers, as a material's file is and for its reasons (`materialFilesStore.ts`).
 * Reached only through the storage door (`studioStorage.ts`, member `recordings`).
 */
import { type DBSchema } from 'idb'
import { keepConnection } from './keptConnection'

/** What a section's facts need of its sound. */
export interface RecordedSection {
  /** Whole seconds, as its time was measured. */
  seconds: number
  /** Which words were read (`wordsMark`), to tell when they have changed. */
  mark: number
  /** The media type the browser recorded. */
  type: string
}

export interface SectionSound extends RecordedSection {
  /** Played one after another as one sound. */
  pieces: ArrayBuffer[]
}

export interface Recording<Kind extends RecordedSection = RecordedSection> {
  documentId: string
  /** The project on the account the document was in, by the server's id. */
  sharedId: string | null
  sections: Record<string, Kind>
}

export interface RecordingStore {
  /** What was recorded, without the sound. */
  get: (documentId: string) => Promise<Recording | null>
  pieces: (documentId: string, sectionId: string) => Promise<ArrayBuffer[]>
  /** The whole of it, sound and all. */
  whole: (documentId: string) => Promise<Recording<SectionSound> | null>
  /** In place of the document's last one, whole, or not at all. */
  keep: (recording: Recording<SectionSound>) => Promise<void>
  /** Every recording `gone` names goes. */
  remove: (gone: (recording: Recording) => boolean) => Promise<void>
  /** The sections `gone` names go from a document's recording. */
  drop: (documentId: string, gone: (sectionId: string) => boolean) => Promise<void>
}

interface RecordingsSchema extends DBSchema {
  recordings: { key: string; value: Recording }
  sounds: { key: [string, string]; value: ArrayBuffer[] }
}

/** Every sound of one document: an array is after every string in IndexedDB's order. */
const soundsOf = (documentId: string) => IDBKeyRange.bound([documentId], [documentId, []])

const facts = ({ seconds, mark, type }: RecordedSection): RecordedSection => ({ seconds, mark, type })

/** A recording with its sound, from the row that lists it. */
async function withSound(store: Pick<RecordingStore, 'pieces'>, recording: Recording): Promise<Recording<SectionSound>> {
  const sections: Record<string, SectionSound> = {}
  for (const [id, section] of Object.entries(recording.sections)) {
    sections[id] = { ...section, pieces: await store.pieces(recording.documentId, id) }
  }
  return { ...recording, sections }
}

/** Told the documents that have a recording, as one text to look an id up in. */
type Listed = (documentIds: string) => void

function browserRecordings(listed: Listed): RecordingStore {
  const { run } = keepConnection<RecordingsSchema>('katib-recordings', 1, (db) => {
    db.createObjectStore('recordings', { keyPath: 'documentId' })
    db.createObjectStore('sounds')
  })
  const relist = async () => listed((await run((db) => db.getAllKeys('recordings'))).join(' '))
  const store: RecordingStore = {
    get: async (documentId) => (await run((db) => db.get('recordings', documentId))) ?? null,
    pieces: async (documentId, sectionId) => (await run((db) => db.get('sounds', [documentId, sectionId]))) ?? [],
    async whole(documentId) {
      const recording = await store.get(documentId)
      return recording && withSound(store, recording)
    },
    async keep({ documentId, sharedId, sections }) {
      await run(async (db) => {
        const tx = db.transaction(['recordings', 'sounds'], 'readwrite')
        tx.done.catch(() => {})
        // A write that fails takes the whole back, and leaves the last one.
        try {
          await tx.objectStore('sounds').delete(soundsOf(documentId))
          for (const [id, { pieces }] of Object.entries(sections)) await tx.objectStore('sounds').put(pieces, [documentId, id])
          await tx.objectStore('recordings').put({
            documentId,
            sharedId,
            sections: Object.fromEntries(Object.entries(sections).map(([id, section]) => [id, facts(section)])),
          })
        } catch (error) {
          try {
            tx.abort()
          } catch {
            // The browser took it back itself, and says why.
          }
          throw tx.error ?? error
        }
        await tx.done
      })
      await relist()
    },
    async remove(gone) {
      await run(async (db) => {
        const tx = db.transaction(['recordings', 'sounds'], 'readwrite')
        for (const recording of await tx.objectStore('recordings').getAll()) {
          if (!gone(recording)) continue
          await tx.objectStore('sounds').delete(soundsOf(recording.documentId))
          await tx.objectStore('recordings').delete(recording.documentId)
        }
        await tx.done
      })
      await relist()
    },
    async drop(documentId, gone) {
      await run(async (db) => {
        const tx = db.transaction(['recordings', 'sounds'], 'readwrite')
        const recording = await tx.objectStore('recordings').get(documentId)
        const left = Object.entries(recording?.sections ?? {}).filter(([id]) => !gone(id))
        if (recording && left.length < Object.keys(recording.sections).length) {
          for (const id of Object.keys(recording.sections)) if (gone(id)) await tx.objectStore('sounds').delete([documentId, id])
          if (left.length > 0) await tx.objectStore('recordings').put({ ...recording, sections: Object.fromEntries(left) })
          else await tx.objectStore('recordings').delete(documentId)
        }
        await tx.done
      })
      await relist()
    },
  }
  return store
}

/** The same, held in memory: a browser with no IndexedDB, a visit by a link, and the tests. */
function memoryRecordings(listed: Listed): RecordingStore {
  const kept = new Map<string, Recording<SectionSound>>()
  const told = () => {
    listed([...kept.keys()].join(' '))
    return Promise.resolve()
  }
  return {
    get(documentId) {
      const recording = kept.get(documentId)
      return Promise.resolve(
        recording ? { ...recording, sections: Object.fromEntries(Object.entries(recording.sections).map(([id, section]) => [id, facts(section)])) } : null,
      )
    },
    pieces: (documentId, sectionId) => Promise.resolve(kept.get(documentId)?.sections[sectionId]?.pieces ?? []),
    whole: (documentId) => Promise.resolve(kept.get(documentId) ?? null),
    keep(recording) {
      kept.set(recording.documentId, recording)
      return told()
    },
    remove(gone) {
      for (const recording of [...kept.values()]) if (gone(recording)) kept.delete(recording.documentId)
      return told()
    },
    drop(documentId, gone) {
      const recording = kept.get(documentId)
      const left = Object.entries(recording?.sections ?? {}).filter(([id]) => !gone(id))
      if (recording && left.length > 0) kept.set(documentId, { ...recording, sections: Object.fromEntries(left) })
      else kept.delete(documentId)
      return told()
    },
  }
}

export function createRecordings(inIndexedDb: boolean, listed: Listed): RecordingStore {
  return inIndexedDb ? browserRecordings(listed) : memoryRecordings(listed)
}
