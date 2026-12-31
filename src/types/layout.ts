export type ControlPanelType =
  | '1P_2BTN'
  | '1P_3BTN'
  | '2P_1BTN'
  | '2P_2BTN'
  | '2P_3BTN'
  | 'MAHJONG'
  | 'DUAL_1P_2BTN'
  | 'DUAL_1P_3BTN'
  | 'DUAL_TRACKBALL_1BTN'
  | 'SILVER_2P_2BTN'
  | 'VS_REDTENT_DUAL'
  | 'SDI_LEVER_TRACKBALL'
  | 'LOOP_2P_2BTN'
  | 'UPRIGHT_WHEEL'
  | 'COCKPIT_WHEEL'
  | null;

export interface UnitSpec {
  id: string;
  num: number | string;
  title: string;
  rom: string | null;
  core: string | null;
  cp: ControlPanelType;
  h_mm: number;
  inst: string[];
  rotation: string[];
  props?: string[];
  drinks?: string[];
  x_mm: number;
  y_mm: number;
  w_mm: number;
  d_mm: number;
  angle_deg: number;
}

export interface LayoutData {
  store: {
    name: string;
    address: string;
    era: string;
    unit: string;
    ceiling_height_mm: number;
  };
  room_polygon_mm: [number, number][];
  architecture_mm: {
    booth: {
      x: number;
      y: number;
      w: number;
      d: number;
      glass_face: string;
      door_face: string;
    };
    pillar: {
      x: number;
      y: number;
      w: number;
      d: number;
      notice_face: string;
    };
    landing: {
      x: number;
      y: number;
      w: number;
      d: number;
    };
    sliding_door: {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      material: string;
    };
    stairs: {
      x: number;
      y: number;
      w: number;
      d: number;
      style: string;
      under_stairs: string;
    };
    back_wall_poster: {
      x: number;
      y_center: number;
      w_mm: number;
      style: string;
    };
    back_wall_ac: {
      x: number;
      y_center: number;
      w_mm: number;
      mount: string;
    };
    upper_wall_bunting: {
      era: string;
      exclude_post_1991_flags: boolean;
    };
  };
  units: UnitSpec[];
}

export interface AABB2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  tag?: string;
}

export interface StoolCoord {
  id: string;
  x_mm: number;
  y_mm: number;
}

export const MM = 0.001;

export function mmToM(mm: number): number {
  return mm * MM;
}

/**
 * Converts SVG clockwise rotation (deg) in (+x right, +y down)
 * to Three.js rotation.y (rad) in (+X right/East, +Z down/South).
 */
export function angleDegToRotY(angleDeg: number): number {
  return (-angleDeg * Math.PI) / 180;
}

/**
 * Exact 32 red-velvet stool positions from reference/Mickey-01-floor.svg (in mm).
 */
export const ROUND_STOOL_MM: StoolCoord = { id: 'S-round-10', x_mm: 9300, y_mm: 450 };

export const STOOLS_MM: StoolCoord[] = [
  // West wall (top, 01-10, #01 flush to corner x=430, zero-gap 860mm pitch along y=280)
  { id: 'S1a', x_mm: 430, y_mm: 870 },
  { id: 'S2a', x_mm: 1290, y_mm: 870 },
  { id: 'S3a', x_mm: 2150, y_mm: 870 },
  { id: 'S4a', x_mm: 3010, y_mm: 870 },
  { id: 'S5a', x_mm: 3870, y_mm: 870 },
  { id: 'S6a', x_mm: 4730, y_mm: 870 },
  { id: 'S7a', x_mm: 5590, y_mm: 870 },
  { id: 'S8a', x_mm: 6450, y_mm: 870 },
  { id: 'S9a', x_mm: 7310, y_mm: 870 },
  { id: 'S10a', x_mm: 8170, y_mm: 870 },
  // Center island (y=2600: #11 at 1050, #12 at 2850, #13 at 4650, pillar 5600..5950, #14 at 6250, #15 at 8250)
  { id: 'S11a', x_mm: 490, y_mm: 2600 },
  { id: 'S11b', x_mm: 1610, y_mm: 2600 },
  { id: 'S12a', x_mm: 2290, y_mm: 2600 },
  { id: 'S12b', x_mm: 3410, y_mm: 2600 },
  { id: 'S13a', x_mm: 4090, y_mm: 2600 },
  { id: 'S13b', x_mm: 5210, y_mm: 2600 },
  { id: 'S14a', x_mm: 6930, y_mm: 2600 },
  { id: 'S15a', x_mm: 9020, y_mm: 2600 },
  { id: 'S15b', x_mm: 7480, y_mm: 2600 },
  // South-East dual-sided trio (#16 side flush to back wall; gap -> #17+#18 touching; away from east wall at y=4480)
  { id: 'S16a', x_mm: 430, y_mm: 3920 },
  { id: 'S16b', x_mm: 430, y_mm: 4990 },
  { id: 'S17a', x_mm: 1660, y_mm: 3920 },
  { id: 'S17b', x_mm: 1660, y_mm: 4990 },
  { id: 'S18a', x_mm: 2520, y_mm: 3920 },
  { id: 'S18b', x_mm: 2520, y_mm: 4990 },
  // East wall (bottom, 8 wall-attached tables #19-#26, tight 865mm pitch along y=4910)
  { id: 'S19a', x_mm: 3850, y_mm: 4310 },
  { id: 'S20a', x_mm: 4715, y_mm: 4310 },
  { id: 'S21a', x_mm: 5580, y_mm: 4310 },
  { id: 'S22a', x_mm: 6445, y_mm: 4310 },
  { id: 'S23a', x_mm: 7310, y_mm: 4310 },
  { id: 'S24a', x_mm: 8175, y_mm: 4310 },
  { id: 'S25a', x_mm: 9040, y_mm: 4310 },
  { id: 'S26a', x_mm: 9905, y_mm: 4310 }
];

export const CP_LABELS: Record<string, string> = {
  '1P_2BTN': '1P 1レバー＋2ボタン',
  '1P_3BTN': '1P 1レバー＋3ボタン',
  '2P_1BTN': '2P同時 2レバー＋各1ボタン',
  '2P_2BTN': '2P同時 2レバー＋各2ボタン',
  '2P_3BTN': '2P同時 2レバー＋各3ボタン',
  MAHJONG: '麻雀パネル（18キー）',
  DUAL_1P_2BTN: '両面 1レバー＋2ボタン',
  DUAL_1P_3BTN: '両面 1レバー＋3ボタン',
  DUAL_TRACKBALL_1BTN: '両面 トラックボール＋1ボタン',
  SILVER_2P_2BTN: 'コナミ銀色 2Pワイド（各2ボタン）',
  VS_REDTENT_DUAL: '任天堂VS.赤テント（対面2P・灰皿付）',
  SDI_LEVER_TRACKBALL: 'トリガー付8方向レバー＋トラックボール',
  LOOP_2P_2BTN: '2P同時 ループレバー＋各2ボタン',
  UPRIGHT_WHEEL: '立ち型アップライト（ハンドル＋シフター）',
  COCKPIT_WHEEL: '着座型コックピット（ハンドル＋シート）'
};
