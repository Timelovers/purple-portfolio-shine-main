/* Adapted from Janiecc/Accord-Release v1.0.0 (MIT). Import paths adjusted for this app. */
import { layers, type Formula, type Layer } from './contracts'
import { demoNotes } from './demo'
export { axes, axesEn } from './demo'
export const layerNames = { top: '前调', heart: '中调', base: '后调' }
export type Profile = readonly [number, number, number, number, number, number]
export interface Ingredient {
  layer: Layer
  id: string
  zh: string
  en: string
  color: string
  profile: Profile
  midi: number
}
export function checkProfile(values: Profile) {
  if (
    !Array.isArray(values) ||
    values.length !== 6 ||
    Array.from(values).some((n) => !Number.isFinite(n) || n < 0 || n > 10)
  )
    throw new RangeError('Expected six values in [0,10]')
}
export function createPalette(notes: readonly Ingredient[]) {
  const byId = new Map<string, Ingredient>()
  if (!notes.length) throw new RangeError('Empty palette')
  for (const n of notes) {
    checkProfile(n.profile)
    if (
      !n.id.trim() ||
      byId.has(n.id) ||
      !layers.includes(n.layer) ||
      !/^#[a-f\d]{6}$/i.test(n.color) ||
      !Number.isInteger(n.midi) ||
      n.midi < 0 ||
      n.midi > 127
    )
      throw new RangeError('Invalid or duplicate note')
    byId.set(n.id, structuredClone(n))
  }
  function measure(formula: Formula) {
    const sums = [0, 0, 0, 0, 0, 0],
      rgb = [0, 0, 0]
    const counts = { top: 0, heart: 0, base: 0 }
    let total = 0
    for (const layer of layers) {
      const seen = new Set<string>()
      for (const { id, drops } of formula[layer]) {
        const note = byId.get(id)
        if (
          !note ||
          note.layer !== layer ||
          seen.has(id) ||
          seen.size >= 3 ||
          !Number.isInteger(drops) ||
          drops < 1 ||
          drops > 10
        )
          throw new RangeError('Invalid formula')
        seen.add(id)
        total += drops
        counts[layer] += drops
        for (let j = 0; j < 6; j++) sums[j] += drops * note.profile[j]
        for (let j = 0; j < 3; j++)
          rgb[j] += drops * parseInt(note.color.slice(j * 2 + 1, j * 2 + 3), 16)
      }
    }
    const profile = sums.map((x) => (total ? x / total : 0)) as unknown as Profile
    const color = total
      ? '#' +
        rgb
          .map((x) =>
            Math.round(x / total)
              .toString(16)
              .padStart(2, '0')
          )
          .join('')
          .toUpperCase()
      : '#FFFFFF'
    return { profile, color, total, counts, fraction: total / 90 }
  }
  return { measure }
}
export const catalog = demoNotes
export const ingredients: ReadonlyMap<string, Ingredient> = new Map(catalog.map((n) => [n.id, n]))
export const { measure } = createPalette(catalog)
