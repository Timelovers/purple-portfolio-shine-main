/* Adapted from Janiecc/Accord-Release v1.0.0 (MIT). Import paths adjusted for this app. */
// Fictional materials and track labels for the offline studio. All axes run from 0 to 10.
import type { Layer } from './contracts'
import type { Profile, Ingredient } from './catalog'
import type { Track } from './music'

export const axes = ['漂浮', '棱角', '回旋', '透光', '颗粒', '张力'] as const
export const axesEn = ['Float', 'Edge', 'Swirl', 'Glow', 'Grain', 'Tension'] as const
type Row = [Layer, string, string, string, string, Profile]
const palette: Row[] = [
  ['top', 'wind_chime', '风铃', 'Wind chime', '#B1DCE4', [8, 6, 4, 9, 1, 3]],
  ['top', 'paper_lantern', '纸灯', 'Lantern', '#FEAE71', [6, 2, 5, 8, 4, 1]],
  ['top', 'blue_spark', '蓝焰', 'Blue spark', '#7096EF', [4, 9, 2, 7, 5, 10]],
  ['top', 'sun_sail', '日帆', 'Sun sail', '#FFE281', [9, 4, 3, 10, 0, 4]],
  ['top', 'silver_kite', '银鸢', 'Silver kite', '#C3CBDE', [10, 7, 3, 6, 3, 8]],
  ['top', 'foam_arc', '浪弧', 'Sea arc', '#82DEC7', [7, 1, 9, 6, 7, 5]],
  ['heart', 'ink_bloom', '墨花', 'Ink bloom', '#BB83BE', [5, 2, 9, 3, 3, 4]],
  ['heart', 'moss_bell', '苔钟', 'Moss bell', '#99C17A', [3, 3, 4, 5, 9, 0]],
  ['heart', 'cloud_book', '云笺', 'Cloud page', '#CBDFF9', [9, 0, 7, 8, 2, 2]],
  ['heart', 'kite_silk', '筝丝', 'Kite silk', '#FDA1A2', [7, 5, 6, 7, 1, 9]],
  ['heart', 'prism_dew', '棱露', 'Prism dew', '#63CBBB', [6, 9, 3, 9, 2, 6]],
  ['heart', 'dust_ring', '尘环', 'Dust ring', '#EEBD95', [1, 2, 10, 3, 10, 6]],
  ['base', 'quiet_echo', '静响', 'Echo', '#777DBC', [2, 1, 8, 2, 2, 3]],
  ['base', 'wool_star', '绒星', 'Wool star', '#BB977B', [3, 0, 3, 4, 10, 1]],
  ['base', 'oak_clock', '木刻钟', 'Wood clock', '#BA6859', [0, 8, 3, 1, 7, 9]],
  ['base', 'night_glass', '夜玻璃', 'Night glass', '#535491', [2, 9, 1, 4, 0, 8]],
  ['base', 'red_orbit', '赤轨', 'Red orbit', '#DC7374', [4, 6, 9, 3, 6, 7]],
  ['base', 'stone_pool', '石潭', 'Stone pool', '#629894', [1, 4, 6, 3, 8, 4]],
]
export const demoNotes: Ingredient[] = palette.map(([layer, id, zh, en, color, profile], i) => ({
  layer,
  id,
  zh,
  en,
  color,
  profile,
  midi: 48 + i,
}))
export const demoTracks: Track[] = [
  { id: 'demo-orbit', title: '弧光慢行', titleEn: 'Arc of Light', profile: [6, 3, 6, 6, 2, 3] },
  { id: 'demo-tide', title: '潮汐画册', titleEn: 'Tidal Sketches', profile: [3, 2, 8, 4, 7, 4] },
  { id: 'demo-dawn', title: '风筝升起时', titleEn: 'Kites Aloft', profile: [9, 5, 3, 9, 1, 6] },
  { id: 'demo-glass', title: '玻璃阶梯', titleEn: 'Glass Stairs', profile: [4, 8, 2, 6, 2, 9] },
  { id: 'demo-clay', title: '陶土年轮', titleEn: 'Rings of Clay', profile: [2, 4, 4, 3, 9, 2] },
]
