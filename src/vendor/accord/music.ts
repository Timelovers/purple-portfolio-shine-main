/* Adapted from Janiecc/Accord-Release v1.0.0 (MIT). Import paths adjusted for this app. */
import { catalog, checkProfile, createPalette, type Ingredient, type Profile } from './catalog'
import { demoTracks } from './demo'
import type { Formula } from './contracts'

export interface Track {
  id: string
  title: string
  titleEn?: string
  profile: Profile
}
export interface MatcherOptions {
  notes: readonly Ingredient[]
  tracks: readonly Track[]
  weights?: Profile
}

// Generic weighted mean absolute difference. Ties keep the supplied order.
export function createMatcher({ notes, tracks, weights = [1, 1, 1, 1, 1, 1] }: MatcherOptions) {
  const { measure } = createPalette(notes)
  const library = structuredClone(tracks)
  const ids = new Set<string>()
  if (!library.length) throw new RangeError('Empty track list')
  for (const t of library) {
    if (!t.id.trim() || ids.has(t.id)) throw new RangeError('Invalid or duplicate track')
    ids.add(t.id)
    checkProfile(t.profile)
  }
  const scale = Array.from(weights)
  const sum = scale.reduce((s, w) => s + w, 0)
  if (
    scale.length !== 6 ||
    scale.some((w) => !Number.isFinite(w) || w < 0) ||
    !Number.isFinite(sum) ||
    sum <= 0
  )
    throw new RangeError('Invalid weights')
  const coefficients = scale.map((w) => w / sum)
  function rank(formula: Formula) {
    const { profile, total } = measure(formula)
    if (total === 0) return []
    return library
      .map((track) => ({
        track: structuredClone(track),
        distance: coefficients.reduce((s, w, j) => s + w * Math.abs(profile[j] - track.profile[j]), 0),
      }))
      .sort((a, b) => a.distance - b.distance)
  }
  return { measure, rank }
}
export const tracks = demoTracks
export const { rank } = createMatcher({ notes: catalog, tracks })
