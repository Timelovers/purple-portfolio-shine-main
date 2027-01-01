/* Adapted from Janiecc/Accord-Release v1.0.0 (MIT). Import paths adjusted for this app. */
import { blendLimits, layers, styles, type BlendRecipe, type Drop, type Preview } from './contracts'
import { ingredients, layerNames, measure } from './catalog'
import { rank } from './music'
import { blank, Invalid } from './formula'

function object(input: unknown, path: string, keys: string[]): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw new Invalid(path, '需要 JSON 对象')
  const extra = Object.keys(input).find((k) => !keys.includes(k))
  if (extra !== undefined) throw new Invalid(path + '.' + extra.slice(0, 48), '请移除多余字段')
  return input as Record<string, unknown>
}

function drop(input: unknown, path: string): Drop {
  const { id, drops } = object(input, path, ['id', 'drops'])
  if (typeof id !== 'string' || !ingredients.has(id))
    throw new Invalid(path + '.id', '未知香料，请从目录选择')
  if (typeof drops !== 'number' || !Number.isInteger(drops) || drops < 1 || drops > 10)
    throw new Invalid(path + '.drops', '滴数应为 1–10 的整数')
  return { id, drops }
}

const blendKeys = ['version', ...layers, ...Object.keys(styles), ...Object.keys(blendLimits), 'color']

/** Validate untrusted v1 recipe JSON before using measure(), rank() or Mixer.replace(). */
export function validate(input: unknown, mode: 'blend' = 'blend'): BlendRecipe {
  if (mode !== 'blend') throw new Invalid('mode', '仅支持 blend')
  const obj = object(input, '配方', blendKeys)
  if (obj.version !== 1) throw new Invalid('version', '仅支持数字 1')
  function read(field: keyof typeof blendLimits) {
    const value = obj[field]
    if (value === undefined) return field === 'creator' ? '我' : field === 'recipient' ? '你' : ''
    if (
      typeof value !== 'string' ||
      (field !== 'name' && !value.trim()) ||
      [...value].length > blendLimits[field] ||
      // eslint-disable-next-line no-control-regex -- original MIT validator rejects control characters
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff]/u.test(value) ||
      (field !== 'name' && value.includes('\u007f'))
    ) {
      throw new Invalid(field, '请填写有效文本，最多 ' + blendLimits[field] + ' 个字符')
    }
    return value.trim()
  }

  const formula = blank()
  for (const layer of layers) {
    const list = obj[layer]
    if (!Array.isArray(list) || !list.length || list.length > 3)
      throw new Invalid(layer, '每调需要 1–3 种香料')
    const seen = new Set<string>()
    formula[layer] = Array.from(list, (item, i) => {
      const path = layer + '[' + i + ']'
      const note = drop(item, path)
      if (ingredients.get(note.id)!.layer !== layer)
        throw new Invalid(path + '.id', '此香料不属于' + layerNames[layer])
      if (seen.has(note.id)) throw new Invalid(path + '.id', '同调香料不能重复')
      seen.add(note.id)
      return note
    })
  }
  function choice<K extends keyof typeof styles>(field: K): (typeof styles)[K][number] {
    const value = obj[field] === undefined && field === 'decoration' ? 'none' : obj[field]
    const allowed: readonly string[] = styles[field]
    if (typeof value !== 'string' || !allowed.includes(value))
      throw new Invalid(field, '请选择 ' + allowed.join(' / '))
    return value as (typeof styles)[K][number]
  }
  const color = obj.color === undefined ? measure(formula).color : obj.color
  if (typeof color !== 'string' || !/^#[a-fA-F0-9]{6}$/.test(color))
    throw new Invalid('color', '颜色需要 #RRGGBB')
  return {
    ...formula,
    version: 1,
    name: read('name'),
    creator: read('creator'),
    recipient: read('recipient'),
    bottle: choice('bottle'),
    cap: choice('cap'),
    label: choice('label'),
    decoration: choice('decoration'),
    color: color.toUpperCase(),
  }
}

/** Local preview only. Validates the optional application order without drawing or sealing. */
export function preview(input: unknown): Preview {
  const data = object(input, 'input', ['recipe', 'steps'])
  const recipe = validate(data.recipe)
  const { steps } = data
  if (steps !== undefined) {
    if (!Array.isArray(steps) || steps.length < 1 || steps.length > 90)
      throw new Invalid('steps', '需要 1–90 步')
    const remaining = new Map(layers.flatMap((layer) => recipe[layer]).map((d) => [d.id, d.drops]))
    for (const [i, item] of steps.entries()) {
      const { id, drops } = drop(item, 'steps[' + i + ']')
      const n = remaining.get(id) ?? 0
      if (n < drops) throw new Invalid('steps', '加料步骤与配方不符')
      remaining.set(id, n - drops)
    }
    if ([...remaining.values()].some((n) => n !== 0)) throw new Invalid('steps', '加料步骤与配方不符')
  }
  return { resultType: 'preview', trackId: rank(recipe)[0].track.id, color: recipe.color }
}
