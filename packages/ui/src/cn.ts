import { clsx, type ClassValue } from 'clsx'

/**
 * Class composer. Thin by design — in the Warraq system meaning lives in tokens
 * and data attributes, not in class permutations.
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs)
}
