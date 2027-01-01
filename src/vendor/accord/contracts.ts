/* Adapted from Janiecc/Accord-Release v1.0.0 (MIT). Import paths adjusted for this app. */
/** ACCORD v1. The editor may hold empty layers. Validate all input before sealing. */
export const layers = ['top', 'heart', 'base'] as const
export type Layer = (typeof layers)[number]
export const styles = {
  bottle: ['classic', 'rosette', 'droplet', 'crystal', 'letter', 'moon'],
  cap: ['crystal', 'champagne_gold', 'silver', 'black_lacquer', 'pearl', 'walnut'],
  decoration: ['ribbon', 'bow', 'tag', 'pearls', 'dried_flower', 'wax_seal', 'none'],
  label: ['ornate', 'minimal', 'handwritten', 'botanical', 'gold_plate', 'none'],
} as const
export type BottleAppearance = { [K in keyof typeof styles]: (typeof styles)[K][number] } & {
  name: string
  color: string
} // #RRGGBB
export interface Drop {
  id: string
  drops: number
}
export type Formula = Record<Layer, Drop[]>

export const blendLimits = { name: 48, creator: 32, recipient: 32 } as const

/** Complete v1 recipe after validation. */
export type BlendRecipe = Formula &
  BottleAppearance & {
    version: 1
    creator: string
    recipient: string
  }
type OptionalFields = 'name' | 'creator' | 'recipient' | 'color' | 'decoration'
export type BlendRecipeInput = Omit<BlendRecipe, OptionalFields> &
  Partial<Pick<BlendRecipe, OptionalFields>>

export interface BlendInput {
  recipe: BlendRecipeInput
  /** Optional order of application. Totals must match recipe exactly. */
  steps?: Drop[]
}

export interface Preview {
  resultType: 'preview'
  trackId: string
  color: string
}

// These server response types are provided for adapters. No server is contacted.
export interface ToolReceipt {
  id: string
  resultType: 'silence' | 'hidden'
  perfumeId: string
  displayName: string
  postcardId: string | null
  trackId: string
  ruleVersion: number
}

export interface Receipt extends ToolReceipt {
  sealNumber: number
  creator: string
  recipient: string
  firstUnlock: boolean
  slot: number | null
  canEdit: boolean
}

export type EngineEvent =
  { type: 'key'; midi: number; velocity: number } | { type: 'fill'; fraction: number; color: string }
