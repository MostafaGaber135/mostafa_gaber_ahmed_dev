// Every surface in the city points to one slot in this palette. Changing between day and night, or
// lighting a window, only rewrites a few colours: the geometry never changes.

export const SLOT = {
  // Ground: these four take their soft contact shading from the baked ground picture.
  road: 0,
  pave: 1,
  paint: 2,
  path: 3,
  // Neutral model parts
  slab: 4,
  curb: 5,
  plinth: 6,
  tree: 7,
  trunk: 8,
  metal: 9,
  car: 10,
  dark: 11,
  lamp: 12,
  // Sakan
  teal: 16,
  tealDeep: 17,
  ivory: 18,
  roof: 19,
  door: 20,
  shop: 21,
  paper: 22,
  paperLine: 23,
  paperHead: 24,
  plant: 25,
  // HRFlow
  indigo: 28,
  indigoDeep: 29,
  fin: 30,
  face: 31,
  hand: 32,
  second: 33,
  lobby: 34,
  personA: 35,
  personB: 36,
  gate: 37,
  // CodeMap
  shell: 40,
  ink: 41,
  casing: 42,
  jsLine: 43,
  reactLine: 44,
  hallGlass: 45,
  train: 46,
  trainGlass: 47,
  trainBand: 48,
  sign: 49,
  vault: 58,
  station: 50, // 50 to 57: one per stop
  // Windows, one slot each
  sakanWindow: 64, // 64 to 105
  officeWindow: 106, // 106 to 189
} as const;

export const SAKAN_WINDOWS = 42;
export const OFFICE_WINDOWS = 84;

type Paint = readonly [color: string, glow?: string, gloss?: number];
export type Theme = "light" | "dark";

/** Colour, glow and gloss for each slot. The three brand colours come from the live sites. */
const both = (theme: Theme): Record<number, Paint> => {
  const day = theme === "light";
  return {
    [SLOT.road]: [day ? "#d3d2ce" : "#b9bbbf"],
    [SLOT.pave]: [day ? "#f3f2ef" : "#dcdddf"],
    [SLOT.paint]: ["#fbfaf8"],
    [SLOT.path]: [day ? "#e6e4df" : "#cfd0d3"],
    [SLOT.slab]: [day ? "#eceae6" : "#c9cacd"],
    [SLOT.curb]: [day ? "#e3e1dc" : "#c4c5c9"],
    [SLOT.plinth]: [day ? "#b9b6b0" : "#5d5f64"],
    [SLOT.tree]: [day ? "#dddcd6" : "#a9adb1"],
    [SLOT.trunk]: ["#a9a69f"],
    [SLOT.metal]: ["#8f9092"],
    [SLOT.car]: [day ? "#f0efec" : "#bfc1c5", undefined, 0.35],
    [SLOT.dark]: ["#3b3d40", undefined, 0.4],
    [SLOT.lamp]: ["#f4f1ea", day ? undefined : "#ffe3b0"],

    // Lighter than the bands of the page, so that no building sinks into its own colour
    [SLOT.teal]: [day ? "#86cdc7" : "#9fdcd6", day ? undefined : "#2f7774"],
    [SLOT.tealDeep]: [day ? "#4fa3a0" : "#6cb5b1", day ? undefined : "#205c5b"],
    [SLOT.ivory]: ["#f7f4ec"],
    [SLOT.roof]: ["#dcd8ce"],
    [SLOT.door]: [day ? "#ffd9a0" : "#5a4a30", day ? "#5a3a12" : "#ffc878"],
    [SLOT.shop]: ["#1d4446", day ? undefined : "#7a5a30", 0.8],
    [SLOT.paper]: ["#ffffff", day ? undefined : "#3a3a38"],
    [SLOT.paperLine]: ["#8b9a9b"],
    [SLOT.paperHead]: ["#0e6b6f"],
    [SLOT.plant]: [day ? "#bfc9c4" : "#8d9a96"],

    [SLOT.indigo]: [day ? "#7a72f5" : "#a49eff", day ? undefined : "#4c45b8", 0.25],
    [SLOT.indigoDeep]: [day ? "#5a51dd" : "#6f67e6", day ? undefined : "#38319a", 0.2],
    [SLOT.fin]: ["#f4f4fa"],
    [SLOT.face]: ["#ffffff", day ? undefined : "#c9cbea"],
    [SLOT.hand]: ["#1e1b4b"],
    [SLOT.second]: [day ? "#4338ca" : "#5b50e6"],
    [SLOT.lobby]: [day ? "#5d57cf" : "#4a4590", day ? "#14122e" : "#c8c4ff", 0.6],
    [SLOT.personA]: [day ? "#4338ca" : "#a29cff"],
    [SLOT.personB]: ["#8b86e0"],
    [SLOT.gate]: ["#c7cbff"],

    [SLOT.shell]: ["#f7f3ea"],
    [SLOT.vault]: [day ? "#e0b566" : "#e0ac58", day ? undefined : "#5a4218"],
    [SLOT.ink]: ["#1c2321"],
    [SLOT.casing]: ["#fffdf8"],
    [SLOT.jsLine]: [day ? "#b8781b" : "#d99a3d"],
    [SLOT.reactLine]: [day ? "#10697a" : "#3a9fb0"],
    [SLOT.hallGlass]: [day ? "#5c6b67" : "#4b4638", day ? "#0a0c0b" : "#e8b565", 0.8],
    [SLOT.train]: ["#1c2321", undefined, 0.25],
    [SLOT.trainGlass]: [day ? "#efe3c8" : "#6b5a38", day ? "#3a2c10" : "#ffd48a", 0.4],
    [SLOT.trainBand]: [day ? "#b8781b" : "#d99a3d"],
    [SLOT.sign]: ["#fffdf8", day ? undefined : "#6b6350"],
  };
};

const hex = (value: string) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));

/** Two rows of 256 colours: surface colour with gloss, then glow. */
export function paint(theme: Theme): Uint8Array {
  const data = new Uint8Array(256 * 2 * 4);
  for (const [slot, [color, glow, gloss = 0]] of Object.entries(both(theme))) {
    data.set([...hex(color), Math.round(gloss * 255)], Number(slot) * 4);
    data.set([...(glow ? hex(glow) : [0, 0, 0]), 255], (256 + Number(slot)) * 4);
  }
  return data;
}

/** Window colours: dark glass when off, warm light when on. */
export const GLASS = {
  sakan: { light: { off: "#1f4346", on: "#ffd894", glow: "#c98f3d" }, dark: { off: "#16292b", on: "#7a5a2c", glow: "#ffc56e" } },
  office: { light: { off: "#3d36b0", on: "#cfccff", glow: "#2c2a66" }, dark: { off: "#2a2766", on: "#4d4aa0", glow: "#d7d4ff" } },
  station: { light: { off: "#fffdf8", on: "#e2a84f", glow: "#3d2705" }, dark: { off: "#d8d2c4", on: "#e2a84f", glow: "#a86f1c" } },
} as const;

export const rgb = hex;
