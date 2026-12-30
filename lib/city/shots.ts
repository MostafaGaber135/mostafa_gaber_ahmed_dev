import { HALF, OUTLINE, PITCH } from "./tiles";

// Where the camera stands. Each shot is an angle and a set of tiles; the distance is solved so the
// model fills its place in the layout exactly, at any size. The still pictures use the same maths,
// so the live scene starts on top of them without a jump.

export type Box = { x: number; y: number; w: number; h: number };
export type ShotName = "square" | "wide" | "ultra" | "sakan" | "hrflow" | "codemap";

type Shot = {
  /** Turn around the city and height above it, in degrees. */
  turn: number;
  rise: number;
  /** Tiles that must be in the picture. */
  focus: readonly number[];
  /** Extra space between tiles. */
  gap: number;
  /** Width / height of the still picture made from this shot. */
  aspect: number;
};

export const SHOTS: Record<ShotName, Shot> = {
  square: { turn: 46, rise: 29, focus: [0, 1, 2], gap: 0, aspect: 1.09 },
  wide: { turn: 31, rise: 23, focus: [0, 1, 2], gap: 0, aspect: 1.33 },
  ultra: { turn: 15, rise: 17, focus: [0, 1, 2], gap: 6, aspect: 2.13 },
  sakan: { turn: 34, rise: 21, focus: [0], gap: 16, aspect: 0.94 },
  hrflow: { turn: 38, rise: 20, focus: [1], gap: 16, aspect: 0.69 },
  codemap: { turn: 36, rise: 31, focus: [2], gap: 16, aspect: 1.55 },
};

export const LENS = Math.tan((18 / 2) * (Math.PI / 180));

export const tileX = (shot: Shot, i: number) => {
  // When one building is in focus it stays in place and the others move away from it.
  const anchor = shot.focus.length === 1 ? shot.focus[0] : 1;
  return (i - 1) * PITCH + (i - anchor) * shot.gap;
};

export type Rig = { pivot: number; right: number; up: number; back: number };

export function basis(turn: number, rise: number) {
  const t = (turn * Math.PI) / 180;
  const r = (rise * Math.PI) / 180;
  return {
    right: [Math.cos(t), 0, -Math.sin(t)],
    up: [-Math.sin(t) * Math.sin(r), Math.cos(r), -Math.cos(t) * Math.sin(r)],
    back: [Math.sin(t) * Math.cos(r), Math.sin(r), Math.cos(t) * Math.cos(r)],
  } as const;
}

const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Closest camera position that keeps every outline point inside the box, for a fixed angle. */
export function solve(shot: Shot, aspect: number, margin = 1.02): Rig {
  const { right, up, back } = basis(shot.turn, shot.rise);
  const pivot = shot.focus.reduce((sum, i) => sum + tileX(shot, i), 0) / shot.focus.length;
  const tx = (LENS * aspect) / margin;
  const ty = LENS / margin;
  let [l, r, b, t] = [-Infinity, -Infinity, -Infinity, -Infinity];
  for (const i of shot.focus) {
    for (const [x, y, z] of OUTLINE[i]) {
      const p = [x + tileX(shot, i) - pivot, y, z];
      const a = dot(p, right);
      const h = dot(p, up);
      const d = dot(p, back);
      r = Math.max(r, a + tx * d);
      l = Math.max(l, -a + tx * d);
      t = Math.max(t, h + ty * d);
      b = Math.max(b, -h + ty * d);
    }
  }
  return { pivot, right: (r - l) / 2, up: (t - b) / 2, back: Math.max((l + r) / (2 * tx), (t + b) / (2 * ty)) };
}

/** Largest box of the given shape inside a place in the layout, like object-fit: contain. */
export function contain(place: Box, aspect: number): Box {
  const w = Math.min(place.w, place.h * aspect);
  const h = w / aspect;
  return { x: place.x + (place.w - w) / 2, y: place.y + (place.h - h) / 2, w, h };
}

/** Buildings only, without their tiles: used to place the links that sit over the picture. */
export const buildingPoints = (i: number) => OUTLINE[i].filter(([x]) => Math.abs(x) < HALF).flatMap(([x, y, z]) => [[x, y, z], [x, 0, z]] as const);
