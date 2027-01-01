/* Adapted from Janiecc/Accord-Release v1.0.0 (MIT). Import paths adjusted for this app. */
import type { Formula } from './contracts'
export const blank = (): Formula => ({ top: [], heart: [], base: [] })

export class Invalid extends Error {
  constructor(
    public field: string,
    detail: string
  ) {
    super(field + ' · ' + detail)
  }
}
