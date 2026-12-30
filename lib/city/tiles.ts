import { SLOT } from "./palette";
import { rectangle, rounded, Solid, type Edge } from "./solid";

// The city is three square tiles, one per project, like the modules of an architect's model.
// One unit is about three metres. Everything is mirrored front to back, so the city has two equal
// faces: English looks at the front, Arabic looks at the back.

/** Half the width of a tile. */
export const HALF = 4.1;
/** Distance between tile centres when the city stands together. */
export const PITCH = 8.34;

export type Lamp = readonly [x: number, y: number, z: number, r: number, g: number, b: number];
type Place = readonly [x: number, z: number, size?: number];

const QUARTER = Math.PI / 2;

function tree(s: Solid, x: number, z: number, size = 1) {
  s.cylinder(x, 0.09, z, 0.035 * size, 0.42 * size, SLOT.trunk, 8, 0.01);
  s.ball(x, 0.09 + 0.3 * size, z, 0.31 * size, SLOT.tree, 1.25);
}

function car(s: Solid, x: number, z: number, turn = 0) {
  s.place(x, 0, z, turn, () => {
    s.box(0, 0.02, 0, 0.72, 0.09, 0.32, SLOT.dark, 0.03);
    s.box(0, 0.08, 0, 0.8, 0.13, 0.36, SLOT.car, 0.05);
    s.box(-0.03, 0.2, 0, 0.44, 0.12, 0.31, SLOT.dark, 0.05);
    s.box(-0.03, 0.3, 0, 0.36, 0.03, 0.27, SLOT.car, 0.02);
  });
}

function streetLamp(s: Solid, x: number, z: number, reach: number) {
  s.cylinder(x, 0.09, z, 0.028, 1.42, SLOT.metal, 8, 0.01);
  s.box(x, 1.49, z + reach / 2, 0.035, 0.03, Math.abs(reach), SLOT.metal, 0.01);
  s.box(x, 1.45, z + reach, 0.09, 0.05, 0.22, SLOT.lamp, 0.015);
}

function ground(s: Solid, trees: readonly Place[], cars: readonly (readonly [x: number, z: number, turn?: number])[], lampsAt: readonly number[] = [-3.3, 3.3]) {
  s.plate(rounded(rectangle(HALF - 0.14, HALF - 0.14), 0.1), -0.66, -0.46, SLOT.plinth, SLOT.plinth, 0.01);
  s.plate(rounded(rectangle(HALF, HALF), 0.18), -0.48, 0, SLOT.road, SLOT.slab, 0.035);
  s.plate(rounded(rectangle(3.52, 3.22), 0.5), 0, 0.09, SLOT.pave, SLOT.curb, 0.025);
  s.both(() => {
    for (const x of [-2.75, 2.75]) for (let i = 0; i < 4; i++) s.mat(x, 0.008, 3.36 + i * 0.19, 0.5, 0.1, SLOT.paint);
    for (let i = -2; i <= 2; i++) s.mat(i * 0.8, 0.008, 4.02, 0.42, 0.035, SLOT.paint);
    for (const [x, z, size] of trees) tree(s, x, z, size);
    for (const [x, z, turn] of cars) car(s, x, z, turn);
    for (const x of lampsAt) streetLamp(s, x, 3.02, 0.3);
  });
}

const STREET_LAMPS: Lamp[] = [-3.3, 3.3].flatMap((x) => [-1, 1].map((k): Lamp => [x, 1.4, 3.3 * k, 0.55, 0.42, 0.24]));

// ── Sakan ────────────────────────────────────────────────────────────────────────────────────────
// An apartment building. Every home has its own light, and payments pile up as sheets by the door.

export const LEDGER = { x: 1.62, y: 0.09, z: 2.66 } as const;

function sakan() {
  const s = new Solid();
  const halfW = 2.4;
  const halfD = 1.72;
  const base = 1.22;
  const floor = 0.98;
  const floors = 6;
  const top = base + floors * floor;
  ground(s, [[-3.05, 2.55, 1.15], [-3.12, 1.1, 0.85], [3.1, 1.25, 1.2], [3.08, 0.42, 0.8]], [[-0.9, 3.72], [1.05, 3.72, Math.PI]]);

  // Ground floor: set back, with the lobby in the middle and shop windows beside it
  s.box(0, 0.09, 0, halfW * 2 - 0.36, base - 0.09, halfD * 2 - 0.36, SLOT.tealDeep, 0.02);
  s.box(0, base - 0.07, 0, halfW * 2 + 0.14, 0.15, halfD * 2 + 0.14, SLOT.ivory, 0.035);
  // Corner posts and floor lines
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) s.box(x * (halfW - 0.1), 0.09, z * (halfD - 0.1), 0.24, top - 0.09, 0.24, SLOT.ivory, 0.04);
  }
  for (let f = 1; f < floors; f++) s.box(0, base + f * floor - 0.035, 0, halfW * 2 + 0.02, 0.07, halfD * 2 + 0.02, SLOT.ivory, 0.02);

  s.both(() => {
    // Lobby door, canopy and steps
    s.box(0, 0.09, halfD - 0.12, 1.5, base - 0.16, 0.2, SLOT.ivory, 0.03);
    s.window(0, 0.13, halfD - 0.02, 1.16, 0.9, SLOT.metal, SLOT.door, 0.04, 0.04);
    s.beam(0, 0.15, 0, 1.01, halfD - 0.01, 0.035, 0.03, SLOT.metal);
    s.box(0, base - 0.14, halfD + 0.4, 1.86, 0.07, 0.94, SLOT.ivory, 0.025);
    for (const x of [-0.82, 0.82]) s.cylinder(x, 0.09, halfD + 0.76, 0.035, base - 0.23, SLOT.metal, 10, 0.01);
    s.box(0, 0.09, halfD + 0.32, 1.42, 0.05, 0.62, SLOT.curb, 0.02);
    for (const x of [-1.55, 1.55]) {
      s.window(x, 0.26, halfD - 0.18, 0.98, 0.68, SLOT.ivory, SLOT.shop, 0.05, 0.05);
      s.box(x + Math.sign(x) * 0.02, 0.09, halfD + 0.2, 0.96, 0.17, 0.26, SLOT.ivory, 0.03);
      s.box(x + Math.sign(x) * 0.02, 0.24, halfD + 0.2, 0.86, 0.13, 0.17, SLOT.plant, 0.06);
    }

    for (let f = 0; f < floors; f++) {
      const y = base + f * floor;
      s.wall(-halfW, halfW, y, y + floor, halfD, SLOT.teal, 16, 4);
      // Stair window in the middle, homes on both sides with deep and shallow balconies in turn
      s.window(0, y + 0.24, halfD, 0.58, 0.5, SLOT.ivory, SLOT.sakanWindow + f * 3 + 1, 0.05, 0.05);
      for (const bay of [-1, 1]) {
        const deep = (f + (bay > 0 ? 1 : 0)) % 2 === 0;
        const x = bay * 1.3;
        const reach = deep ? 0.66 : 0.3;
        const wide = deep ? 1.44 : 1.16;
        s.window(x, y + 0.07, halfD, 0.98, 0.72, SLOT.ivory, SLOT.sakanWindow + f * 3 + (bay < 0 ? 0 : 2), 0.05, 0.05);
        s.beam(x, y + 0.11, x, y + 0.75, halfD + 0.012, 0.035, 0.035, SLOT.ivory);
        s.box(x, y - 0.045, halfD + reach / 2, wide, 0.09, reach, SLOT.ivory, 0.025);
        s.box(x, y + 0.04, halfD + reach - 0.03, wide, 0.3, 0.06, SLOT.ivory, 0.022);
        for (const e of [-1, 1]) s.box(x + e * (wide / 2 - 0.03), y + 0.04, halfD + reach / 2 - 0.02, 0.06, 0.3, reach - 0.06, SLOT.ivory, 0.022);
        if (deep && f % 3 !== 1) {
          s.box(x - bay * 0.5, y + 0.045, halfD + 0.42, 0.18, 0.15, 0.18, SLOT.roof, 0.03);
          s.ball(x - bay * 0.5, y + 0.17, halfD + 0.42, 0.13, SLOT.plant, 1.15, 10);
        }
      }
    }
  });

  // Side walls: two windows per floor, each with its own light
  for (const [turn, first] of [[QUARTER, 18], [-QUARTER, 30]] as const) {
    s.place(0, 0, 0, turn, () => {
      for (let f = 0; f < floors; f++) {
        const y = base + f * floor;
        s.wall(-halfD, halfD, y, y + floor, halfW, SLOT.teal, 12, 4);
        for (const side of [-1, 1]) {
          // Slot order runs from the front of the building to the back
          const front = side * Math.sign(turn) < 0;
          s.window(side * 0.74, y + 0.2, halfW, 0.66, 0.56, SLOT.ivory, SLOT.sakanWindow + first + f * 2 + (front ? 0 : 1), 0.05, 0.05);
          s.box(side * 0.74, y + 0.145, halfW + 0.05, 0.78, 0.05, 0.14, SLOT.ivory, 0.018);
        }
        if (f % 2) s.box(0, y + 0.3, halfW + 0.07, 0.3, 0.2, 0.15, SLOT.fin, 0.025);
      }
    });
  }

  // Roof: parapet, stair core, water tanks, pergola and two dishes
  s.box(0, top - 0.04, 0, halfW * 2 + 0.16, 0.13, halfD * 2 + 0.16, SLOT.ivory, 0.03);
  s.box(0, top + 0.05, 0, halfW * 2 - 0.1, 0.05, halfD * 2 - 0.1, SLOT.roof, 0.01);
  s.both(() => s.box(0, top + 0.08, halfD + 0.02, halfW * 2 + 0.12, 0.25, 0.1, SLOT.ivory, 0.025));
  for (const x of [-1, 1]) s.box(x * (halfW + 0.01), top + 0.08, 0, 0.1, 0.25, halfD * 2, SLOT.ivory, 0.025);
  s.box(-0.1, top + 0.09, 0, 1.36, 0.74, 1.24, SLOT.teal, 0.03);
  s.box(-0.1, top + 0.8, 0, 1.52, 0.09, 1.4, SLOT.ivory, 0.03);
  s.both(() => {
    s.box(-1.6, top + 0.09, 0.5, 0.62, 0.12, 0.62, SLOT.metal, 0.02);
    s.cylinder(-1.6, top + 0.2, 0.5, 0.28, 0.5, SLOT.ivory, 20, 0.07);
    s.cylinder(-1.6, top + 0.68, 0.5, 0.1, 0.05, SLOT.roof, 12, 0.02);
    for (const x of [0.95, 2.05]) s.box(x, top + 0.09, 1.1, 0.06, 0.62, 0.06, SLOT.ivory, 0.012);
    s.box(1.5, top + 0.68, 1.1, 1.3, 0.05, 0.06, SLOT.ivory, 0.015);
    s.place(-0.95, top + 0.32, 1.32, 0.5, () => {
      s.lathe(0, 0, 0, [[0, 0, 0, 1], [0.1, 0.02, -0.3, 0.95], [0.2, 0.08, -0.6, 0.8]], SLOT.ivory, 16);
      s.lathe(0, -0.012, 0, [[0.2, 0.08, 0.6, -0.8], [0.1, 0.02, 0.3, -0.95], [0, 0, 0, -1]], SLOT.ivory, 16);
    }, 0.85);
    s.cylinder(-0.95, top + 0.09, 1.3, 0.02, 0.28, SLOT.metal, 8, 0.005);
  });
  for (let i = 0; i < 9; i++) s.box(0.96 + i * 0.136, top + 0.73, 0, 0.04, 0.05, 2.5, SLOT.ivory, 0.01);

  const lamps: Lamp[] = [[0, 0.8, 2.3, 1, 0.68, 0.32], [0, 0.8, -2.3, 1, 0.68, 0.32], ...STREET_LAMPS];
  return { solid: s, lamps };
}

/** One sheet of the ledger: paper with a header and a few written lines. */
export function sheet() {
  const s = new Solid();
  s.box(0, 0, 0, 0.72, 0.04, 0.52, SLOT.paper, 0.008);
  s.mat(-0.12, 0.0412, -0.17, 0.36, 0.06, SLOT.paperHead);
  for (let i = 0; i < 4; i++) {
    s.mat(-0.1, 0.0412, -0.07 + i * 0.08, 0.4, 0.022, SLOT.paperLine);
    s.mat(0.23, 0.0412, -0.07 + i * 0.08, 0.13, 0.022, SLOT.paperLine);
  }
  return s;
}

// ── HRFlow ───────────────────────────────────────────────────────────────────────────────────────
// An office tower with a real clock. People queue at the gates and check in one by one.

export const CLOCK = { y: 10.36, z: 1.93, r: 1.4 } as const;
/** The way people walk: along the pavement, then through the gates to the door. */
export const QUEUE = [[-3.1, 2.82], [-0.32, 2.82], [-0.32, 1.7]] as const;

function hrflow() {
  const s = new Solid();
  ground(s, [[3.05, 2.6, 1.2], [3.1, 1.75, 0.85], [-3.1, 1.2, 1.1], [3.1, 0.6, 1]], [[1.3, 3.72], [-1.5, 3.72]]);

  // Lobby: a wide glass base under a thin roof
  s.box(0, 0.09, 0, 4.3, 0.09, 3.7, SLOT.curb, 0.02);
  s.box(0, 0.16, 0, 4, 1.3, 3.4, SLOT.indigoDeep, 0.03);
  s.box(0, 1.44, 0, 4.56, 0.13, 3.96, SLOT.fin, 0.035);
  const lobbySide = (half: number, reach: number, panes: number) => {
    const w = (half * 2 - 0.3) / panes;
    for (let i = 0; i < panes; i++) {
      s.window(-half + 0.15 + w * (i + 0.5), 0.22, reach, w - 0.08, 1.12, SLOT.fin, SLOT.lobby, 0.035, 0.05);
    }
  };
  s.both(() => {
    lobbySide(2, 1.7, 5);
    // Doorway and check-in gates
    s.box(-0.32, 0.12, 1.78, 1, 1.16, 0.16, SLOT.fin, 0.03);
    s.window(-0.32, 0.14, 1.86, 0.84, 0.98, SLOT.indigo, SLOT.lobby, 0.05, 0.03);
    for (const x of [-0.72, 0.08]) {
      s.box(x, 0.09, 2.36, 0.12, 0.42, 0.34, SLOT.fin, 0.03);
      s.box(x, 0.5, 2.36, 0.08, 0.035, 0.26, SLOT.gate, 0.012);
    }
    s.mat(-1.7, 0.097, 2.82, 2.8, 0.34, SLOT.path);
    s.mat(-0.32, 0.098, 2.42, 0.6, 1.12, SLOT.path);
    s.box(1.35, 0.09, 2.5, 1.2, 0.2, 0.36, SLOT.fin, 0.04);
    s.box(1.35, 0.27, 2.5, 1.06, 0.14, 0.24, SLOT.plant, 0.06);
  });
  for (const t of [QUARTER, -QUARTER]) s.place(0, 0, 0, t, () => lobbySide(1.7, 2, 4));

  // Shaft: glass between white fins
  const half = 1.62;
  const base = 1.57;
  const floor = 0.98;
  const floors = 7;
  const top = base + floors * floor;
  for (const [turn, first] of [[0, 0], [Math.PI, 0], [QUARTER, 28], [-QUARTER, 56]] as const) {
    s.place(0, 0, 0, turn, () => {
      for (let f = 0; f < floors; f++) {
        const y = base + f * floor;
        s.wall(-half, half, y, y + floor, half, SLOT.indigo, 8, 3);
        for (let b = 0; b < 4; b++) {
          // Mirror the order on the back, so both faces show the same lights
          const bay = turn === Math.PI || turn > 0 ? 3 - b : b;
          const slot = SLOT.officeWindow + first + f * 4 + (turn === QUARTER ? 3 - bay : bay);
          s.window(-half + 0.405 + b * 0.81, y + 0.13, half, 0.66, 0.78, SLOT.indigoDeep, slot, 0.025, 0.02);
        }
      }
      for (let b = 0; b <= 4; b++) s.box(-half + b * 0.81, base, half + 0.09, 0.075, top - base, 0.2, SLOT.fin, 0.018);
    });
  }
  // Shadow gap, then the head that carries the clock
  s.box(0, top, 0, 2.9, 0.24, 2.9, SLOT.dark, 0.01);
  const head = top + 0.2;
  const headH = 3.3;
  s.box(0, head, 0, 3.72, headH, 3.72, SLOT.indigo, 0.09);
  s.box(0, head - 0.02, 0, 3.86, 0.1, 3.86, SLOT.fin, 0.03);
  s.box(0, head + headH - 0.05, 0, 3.86, 0.13, 3.86, SLOT.fin, 0.04);
  for (const t of [QUARTER, -QUARTER]) {
    s.place(0, 0, 0, t, () => {
      for (let i = -3; i <= 3; i++) s.box(i * 0.42, head + 0.42, 1.86, 0.13, headH - 0.86, 0.12, SLOT.indigoDeep, 0.03);
    });
  }
  s.both(() => {
    s.ring(0, CLOCK.y, 1.84, CLOCK.r + 0.12, CLOCK.r + 0.12, 0.16, 0.16, SLOT.fin, 0, 2, 56);
    s.arch(0, CLOCK.y, 1.9, CLOCK.r, CLOCK.r, 0, SLOT.face, 28);
    s.arch(0, CLOCK.y, 1.9, CLOCK.r, -CLOCK.r, 0, SLOT.face, 28);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const quarter = i % 3 === 0;
      const from = quarter ? 0.96 : 1.08;
      s.beam(Math.sin(a) * from, CLOCK.y + Math.cos(a) * from, Math.sin(a) * 1.24, CLOCK.y + Math.cos(a) * 1.24, 1.9, quarter ? 0.1 : 0.055, 0.02, SLOT.hand);
    }
  });
  // Roof
  const roof = head + headH + 0.07;
  s.box(0, roof, 0, 3.5, 0.03, 3.5, SLOT.roof, 0.01);
  s.box(0.35, roof, 0, 1.5, 0.42, 1.7, SLOT.fin, 0.04);
  s.both(() => {
    for (let i = 0; i < 4; i++) s.box(-0.1 + i * 0.3, roof + 0.42, 0.45, 0.2, 0.04, 0.5, SLOT.metal, 0.015);
    s.box(-1.05, roof, 0.95, 0.5, 0.26, 0.5, SLOT.fin, 0.03);
  });
  s.cylinder(-1.05, roof, 0, 0.035, 1.5, SLOT.metal, 10, 0.01);
  s.cylinder(-1.05, roof, 0, 0.1, 0.16, SLOT.metal, 12, 0.02);

  const lamps: Lamp[] = [[-0.32, 0.9, 2.3, 0.6, 0.58, 1], [-0.32, 0.9, -2.3, 0.6, 0.58, 1], ...STREET_LAMPS];
  return { solid: s, lamps };
}

/** A person, in the turned-wood style of model figures. */
export function person(slot: number) {
  const s = new Solid();
  s.lathe(0, 0, 0, [[0.115, 0, 1, 0.1], [0.12, 0.05, 0.98, 0.2], [0.085, 0.26, 0.98, 0.2], [0.062, 0.37, 0.8, 0.6], [0.03, 0.4, 0.2, 0.98]], slot, 14);
  s.ball(0, 0.385, 0, 0.082, slot, 1.05, 14);
  return s;
}

/** Clock hand pointing up from the centre, facing +z. */
export function hand(length: number, width: number, tail: number, lift: number, slot: number) {
  const s = new Solid();
  s.beam(0, -tail, 0, length, lift, width, 0.03, slot);
  s.ring(0, 0, lift, width * 0.95, width * 0.95, width * 0.9, 0.045, slot, 0, 2, 20);
  return s;
}

// ── CodeMap ──────────────────────────────────────────────────────────────────────────────────────
// A metro station on a real line: the amber JavaScript line runs around, the teal React line crosses.

const LINE_X = 3.14;
const LINE_Z = 2.78;
const CUT = 1.3;

/** The line the train follows, as one closed outline. It starts on the front side, going right. */
export const LINE: Edge[] = rounded(
  [
    [LINE_X - CUT, LINE_Z],
    [LINE_X, LINE_Z - CUT],
    [LINE_X, CUT - LINE_Z],
    [LINE_X - CUT, -LINE_Z],
    [CUT - LINE_X, -LINE_Z],
    [-LINE_X, CUT - LINE_Z],
    [-LINE_X, LINE_Z - CUT],
    [CUT - LINE_X, LINE_Z],
  ],
  1.1,
  0.1,
  0.3,
);

/** Stops on the line, in the order the train meets them. */
export const STOPS: readonly Place[] = [[1.62, LINE_Z], [LINE_X, 0, 1.25], [1.62, -LINE_Z], [-1.62, -LINE_Z], [-LINE_X, 0, 1.25], [-1.62, LINE_Z]];

function codemap() {
  const s = new Solid();
  ground(s, [[3.05, 2.82, 0.75]], [[-1.1, 3.74], [1.9, 3.74]], [-3.3]);

  const cross: Edge[] = [[-LINE_X, 0, 0, 1], [LINE_X, 0, 0, 1]];
  s.strip(cross, 0.32, 0.085, 0.115, SLOT.casing, false);
  s.strip(cross, 0.18, 0.085, 0.145, SLOT.reactLine, false);
  s.strip(LINE, 0.32, 0.085, 0.12, SLOT.casing);
  s.strip(LINE, 0.18, 0.085, 0.15, SLOT.jsLine);
  STOPS.forEach(([x, z, size = 1], i) => {
    s.cylinder(x, 0.09, z, 0.3 * size, 0.08, SLOT.ink, 28, 0.02);
    s.cylinder(x, 0.1, z, 0.2 * size, 0.085, SLOT.station + i, 28, 0.015);
  });

  // Hall: low walls with arched windows under a long vault
  const long = 1.95;
  const deep = 1.42;
  const wall = 0.78;
  s.both(() => {
    s.box(0, 0.09, deep + 0.5, long * 2 + 0.3, 0.13, 0.86, SLOT.path, 0.02);
    s.mat(0, 0.223, deep + 0.86, long * 2 + 0.2, 0.05, SLOT.casing);
    s.box(0, 0.09, deep, long * 2, wall, 0.2, SLOT.shell, 0.025);
    s.box(0, 0.09 + wall - 0.03, deep + 0.03, long * 2 + 0.1, 0.09, 0.3, SLOT.ink, 0.02);
    for (let i = -2; i <= 2; i++) {
      s.arch(i * 0.74, 0.24, deep + 0.103, 0.25, 0.22, 0.26, SLOT.hallGlass, 14);
      s.ring(i * 0.74, 0.5, deep + 0.1, 0.29, 0.26, 0.05, 0.03, SLOT.ink, 0, 1, 14);
      for (const e of [-1, 1]) s.beam(i * 0.74 + e * 0.265, 0.24, i * 0.74 + e * 0.265, 0.5, deep + 0.1, 0.05, 0.03, SLOT.ink);
    }
    // Benches and a sign post with the station mark
    for (const x of [-1.1, 1.1]) s.box(x, 0.22, deep + 0.42, 0.5, 0.09, 0.14, SLOT.ink, 0.015);
  });
  for (const k of [1, -1]) {
    s.place(-2.5, 0, 1.75 * k, k > 0 ? 0 : Math.PI, () => {
      s.box(0, 0.09, 0, 0.44, 1.62, 0.12, SLOT.ink, 0.03);
      s.beam(-0.16, 1.36, 0.16, 1.36, 0.06, 0.07, 0.012, SLOT.jsLine);
      s.beam(0, 1.36, 0, 1.08, 0.06, 0.07, 0.012, SLOT.reactLine);
      s.ring(0, 1.36, 0.06, 0.105, 0.105, 0.105, 0.03, SLOT.sign, 0, 2, 24);
    });
  }

  const spring = 0.09 + wall + 0.03;
  const half = deep + 0.12;
  const rise = 1.28;
  s.vault(-long, long, spring, half, rise, SLOT.vault, 0, 1, 28, 6);
  s.vault(-long, long, spring, half - 0.1, rise - 0.1, SLOT.shell, 0, 1, 20, 1);
  s.vault(-long + 0.06, long - 0.06, spring, half + 0.012, rise + 0.012, SLOT.hallGlass, 0.39, 0.61, 8, 6);
  for (let i = 0; i <= 6; i++) {
    const x = -long + (i * long) / 3;
    s.vault(x - 0.04, x + 0.04, spring, half + 0.045, rise + 0.045, SLOT.ink, 0, 1, 28, 1);
    for (const e of [-1, 1]) {
      s.place(x, 0, 0, e * QUARTER, () => s.ring(0, spring, 0.02, half + 0.045, rise + 0.045, 0.06, 0.02, SLOT.ink, 0, 1, 28));
    }
  }
  for (const [i, e] of ([[0.39, 1], [0.61, 1]] as const)) s.vault(-long, long, spring, half + 0.03, rise + 0.03, SLOT.ink, i - 0.008 * e, i + 0.008 * e, 1, 1);

  // Glazed ends, with a gate for the React line
  for (const e of [-1, 1]) {
    s.place(0, 0, 0, e * QUARTER, () => {
      const z = long - 0.12;
      s.arch(0, spring, z, half - 0.08, rise - 0.08, 0, SLOT.hallGlass, 24);
      s.box(0, 0.09, z - 0.06, deep * 2, wall + 0.04, 0.12, SLOT.shell, 0.02);
      s.arch(0, 0.09, z + 0.064, 0.44, 0.3, 0.46, SLOT.dark, 14);
      s.ring(0, 0.55, z + 0.06, 0.5, 0.36, 0.06, 0.04, SLOT.ink, 0, 1, 16);
      for (const k of [-1, 1]) s.beam(k * 0.47, 0.09, k * 0.47, 0.55, z + 0.06, 0.06, 0.04, SLOT.ink);
      s.ring(0, spring, z, half - 0.05, rise - 0.05, 0.08, 0.1, SLOT.ink, 0, 1, 28);
      s.ring(0, spring, z, 0.62, 0.52, 0.05, 0.05, SLOT.ink, 0, 1, 18);
      for (let i = 1; i < 8; i++) {
        const a = (i / 8) * Math.PI;
        s.beam(Math.cos(a) * 0.6, spring + Math.sin(a) * 0.5, Math.cos(a) * (half - 0.1), spring + Math.sin(a) * (rise - 0.1), z, 0.035, 0.05, SLOT.ink);
      }
      s.box(0, spring - 0.04, z + 0.02, deep * 2 + 0.2, 0.08, 0.16, SLOT.ink, 0.015);
    });
  }

  const lamps: Lamp[] = [[0, 0.7, 2.1, 0.8, 0.56, 0.26], [0, 0.7, -2.1, 0.8, 0.56, 0.26], [2.5, 0.8, 0, 0.8, 0.56, 0.26], [-2.5, 0.8, 0, 0.8, 0.56, 0.26], ...STREET_LAMPS];
  return { solid: s, lamps };
}

/** One train car, travelling towards +x. Both ends are the same, so it can run either way. */
export function trainCar() {
  const s = new Solid();
  s.box(0, 0, 0, 0.9, 0.08, 0.34, SLOT.dark, 0.02);
  s.box(0, 0.05, 0, 1.02, 0.4, 0.42, SLOT.train, 0.09);
  s.box(0, 0.44, 0, 0.7, 0.035, 0.24, SLOT.shell, 0.015);
  for (const t of [0, Math.PI]) {
    s.place(0, 0, 0, t, () => {
      s.wall(-0.42, 0.42, 0.1, 0.145, 0.212, SLOT.trainBand);
      for (let i = -1; i <= 1; i++) s.wall(i * 0.28 - 0.115, i * 0.28 + 0.115, 0.2, 0.36, 0.212, SLOT.trainGlass);
    });
  }
  for (const t of [QUARTER, -QUARTER]) s.place(0, 0, 0, t, () => s.wall(-0.11, 0.11, 0.2, 0.36, 0.512, SLOT.trainGlass));
  return s;
}

export const TILES = [sakan, hrflow, codemap] as const;

/** Points that must stay inside the picture: the corners of each tile and of its building. */
export const OUTLINE: readonly (readonly (readonly [number, number, number])[])[] = [
  [2.5, 8.05, 2.5],
  [2, 13.1, 2],
  [2, 2.4, 1.6],
].map(([x, y, z]) =>
  [-1, 1].flatMap((i) => [-1, 1].flatMap((k) => [[i * HALF, 0, k * HALF], [i * HALF, -0.6, k * HALF], [i * x, y, k * z]] as const)),
);
