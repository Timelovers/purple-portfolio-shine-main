/* Adapted from Janiecc/Accord-Release v1.0.0 (MIT). Import paths adjusted for this app. */
import { type EngineEvent, type Formula } from './contracts'
import { ingredients, measure } from './catalog'
import { blank, Invalid } from './formula'

export type Emit = (event: EngineEvent) => void
export class Mixer {
  formula = blank()
  override?: string
  private history: { formula: Formula; override?: string }[] = []
  constructor(private emit: Emit) {}

  get mix() {
    const info = measure(this.formula)
    return { ...info, color: this.override ?? info.color }
  }
  get canUndo() {
    return this.history.length > 0
  }
  private remember() {
    if (this.history.length >= 128) this.history.shift()
    this.history.push({ formula: structuredClone(this.formula), override: this.override })
  }
  private notify() {
    const { fraction, color } = this.mix
    this.emit({ type: 'fill', fraction, color })
  }
  replace(formula: Formula, color?: string) {
    this.history = []
    this.formula = structuredClone({ top: formula.top, heart: formula.heart, base: formula.base })
    this.override = color
    this.notify()
  }
  edit(id: string, change: 1 | -1 | 'remove') {
    const note = ingredients.get(id)
    if (!note) throw new Invalid('id', '未知香料')
    const items = this.formula[note.layer]
    const item = items.find((x) => x.id === id)
    if (!item && change !== 1) return
    if (change === 1 && item?.drops === 10) throw new Invalid(note.zh, '每种最多 10 滴')
    if (!item && items.length >= 3) throw new Invalid(note.zh, '每调最多三种，请先移除一种')
    this.remember()
    if (!item) items.push({ id, drops: 1 })
    else if (change === 'remove' || item.drops + change === 0) items.splice(items.indexOf(item), 1)
    else item.drops += change
    if (change === 1) this.emit({ type: 'key', midi: note.midi, velocity: 0.72 })
    this.notify()
  }
  tint(color?: string) {
    if (color && !/^#[0-9a-f]{6}$/i.test(color)) throw new Invalid('color', '请输入有效色值')
    this.remember()
    this.override = color
    this.notify()
  }
  clear() {
    this.remember()
    this.formula = blank()
    this.override = undefined
    this.notify()
  }
  undo() {
    const last = this.history.pop()
    if (!last) return
    this.formula = last.formula
    this.override = last.override
    this.notify()
  }
}
