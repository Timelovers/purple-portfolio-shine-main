/* Adapted from Janiecc/Accord-Release v1.0.0 (MIT). Import paths adjusted for this app. */
// Never derive an ordinal from the save size, a UUID, or a Silence name.
// Older offline gifts carry no authenticated counter.
export function formatSealNumber(n?: number | null) {
  return typeof n === 'number' && Number.isSafeInteger(n) && n > 0
    ? 'No. ' + String(n).padStart(4, '0')
    : ''
}
