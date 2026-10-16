/**
 * A SHARED PROJECT'S SUGGESTIONS, FOR THE PAGE THAT IS UP (S-17; ADR 0236 §6). The shared
 * projects' door tells it the page's suggestions, and the corner (`app/suggesting.tsx`) adds its
 * menu rows. The menus, the margin and the corner read it. This file is in the first download,
 * so it is only the value and who listens; the rest loads with a shared project
 * (`.size-limit.json`).
 */
import { useSyncExternalStore } from 'react'
import type { RangeComment } from '@katib/core'
import type { PageSuggestion } from '@katib/core/sharedProject/suggestions'
import type { LiveSuggesting } from '@/shared/persistence/studioStorage'

/** A suggestion's card in the margin, standing where a comment's would (`CommentMargin.tsx`),
 *  with its suggester's colour, one of the carets' five (`null` before the server has said it). */
export type SuggestionCardItem = RangeComment & { suggested: PageSuggestion; colour: number | null }

export interface SuggestionBoard {
  documentId: string
  suggesting: LiveSuggesting
  /** One card a suggestion, in the page's order. */
  cards: readonly SuggestionCardItem[]
  /** The corner's menu rows (`Command`s, typed where they are made). */
  commands?: readonly unknown[]
}

let board: SuggestionBoard | null = null
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const suggestionBoard = (): SuggestionBoard | null => board

/** The page that is up, or none. */
export function tellSuggestions(next: SuggestionBoard | null): void {
  board = next
  listeners.forEach((listener) => listener())
}

export const useSuggestionBoard = (): SuggestionBoard | null => useSyncExternalStore(subscribe, suggestionBoard)
