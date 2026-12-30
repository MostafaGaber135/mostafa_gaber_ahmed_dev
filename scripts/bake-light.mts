// Bakes the soft sky light of the city model into lib/city/light.ts.
// Run it after changing a shape in lib/city/tiles.ts:  node scripts/bake-light.mts
import { writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";

// The city files import each other without an extension, as the site build expects.
registerHooks({
  resolve(name, context, next) {
    if (!context.parentURL?.includes("/lib/city/") && !name.includes("/lib/city/")) return next(name, context);
    return { ...next(name.endsWith(".ts") ? name : `${name}.ts`, context), format: "module-typescript" };
  },
});
const { TILES } = await import("../lib/city/tiles.ts");
const { SLOT } = await import("../lib/city/palette.ts");

const SIZE = 256; // ground picture, pixels per tile
const RAYS = 128;
const isGround = (slot: number) => slot <= SLOT.path;
const isFloor = (slot: number) => slot <= SLOT.plinth;

/** Triangles in a box tree, for fast ray tests. */
function tracer(position: number[], index: number[], keep: (first: number) => boolean) {
  const tris: number[] = [];
  for (let i = 0; i < index.length; i += 3) if (keep(index[i])) tris.push(i);
  const n = tris.length;
  const v = new Float64Array(n * 9);
  const mid = new Float64Array(n * 3);
  tris.forEach((t, i) => {
    for (let k = 0; k < 9; k++) v[i * 9 + k] = position[index[t + Math.floor(k / 3)] * 3 + (k % 3)];
    for (let k = 0; k < 3; k++) mid[i * 3 + k] = (v[i * 9 + k] + v[i * 9 + 3 + k] + v[i * 9 + 6 + k]) / 3;
  });
  const order = Array.from({ length: n }, (_, i) => i);
  const boxes: number[] = [];
  const nodes: number[] = []; // left child (or -count), right child (or start)
  const split = (from: number, to: number): number => {
    const id = nodes.length / 2;
    nodes.push(0, 0);
    const lo = [Infinity, Infinity, Infinity];
    const hi = [-Infinity, -Infinity, -Infinity];
    for (let i = from; i < to; i++) {
      for (let k = 0; k < 9; k++) {
        const p = v[order[i] * 9 + k];
        if (p < lo[k % 3]) lo[k % 3] = p;
        if (p > hi[k % 3]) hi[k % 3] = p;
      }
    }
    boxes.push(...lo, ...hi);
    if (to - from <= 4) {
      nodes[id * 2] = -(to - from);
      nodes[id * 2 + 1] = from;
      return id;
    }
    const size = hi.map((h, k) => h - lo[k]);
    const axis = size.indexOf(Math.max(...size));
    const part = order.slice(from, to).sort((a, b) => mid[a * 3 + axis] - mid[b * 3 + axis]);
    part.forEach((t, i) => (order[from + i] = t));
    const half = (from + to) >> 1;
    nodes[id * 2] = split(from, half);
    nodes[id * 2 + 1] = split(half, to);
    return id;
  };
  split(0, n);
  const tri = new Float64Array(n * 9);
  order.forEach((t, i) => tri.set(v.subarray(t * 9, t * 9 + 9), i * 9));
  const box = Float64Array.from(boxes);
  const node = Int32Array.from(nodes);
  const stack = new Int32Array(64);

  /** Distance to the first hit; negative when the ray meets the back of a surface, 0 for nothing. */
  return (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number) => {
    const ix = 1 / dx;
    const iy = 1 / dy;
    const iz = 1 / dz;
    let best = Infinity;
    let back = false;
    let top = 0;
    stack[top++] = 0;
    while (top) {
      const id = stack[--top];
      const b = id * 6;
      const x0 = (box[b] - ox) * ix, x1 = (box[b + 3] - ox) * ix;
      const y0 = (box[b + 1] - oy) * iy, y1 = (box[b + 4] - oy) * iy;
      const z0 = (box[b + 2] - oz) * iz, z1 = (box[b + 5] - oz) * iz;
      const near = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), 0);
      const far = Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), best);
      if (near > far) continue;
      const l = node[id * 2];
      const r = node[id * 2 + 1];
      if (l >= 0 && !(l === 0 && id !== 0 && r === 0)) {
        stack[top++] = l;
        stack[top++] = r;
        continue;
      }
      for (let i = r; i < r - l; i++) {
        const t = i * 9;
        const ax = tri[t], ay = tri[t + 1], az = tri[t + 2];
        const e1x = tri[t + 3] - ax, e1y = tri[t + 4] - ay, e1z = tri[t + 5] - az;
        const e2x = tri[t + 6] - ax, e2y = tri[t + 7] - ay, e2z = tri[t + 8] - az;
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
        const det = e1x * px + e1y * py + e1z * pz;
        if (Math.abs(det) < 1e-12) continue;
        const inv = 1 / det;
        const sx = ox - ax, sy = oy - ay, sz = oz - az;
        const u = (sx * px + sy * py + sz * pz) * inv;
        if (u < 0 || u > 1) continue;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const w = (dx * qx + dy * qy + dz * qz) * inv;
        if (w < 0 || u + w > 1) continue;
        const d = (e2x * qx + e2y * qy + e2z * qz) * inv;
        if (d > 1e-4 && d < best) {
          best = d;
          back = det < 0;
        }
      }
    }
    return best === Infinity ? 0 : back ? -best : best;
  };
}

type Trace = ReturnType<typeof tracer>;

/** Share of the sky a point can see, and how much of the view is the inside of something. */
function openness(trace: Trace, p: number[], n: number[], spin: number): [number, number] {
  const s = Math.sign(n[2]) || 1;
  const a = -1 / (s + n[2]);
  const b = n[0] * n[1] * a;
  const t = [1 + s * n[0] * n[0] * a, s * b, -s * n[0]];
  const u = [b, s + n[1] * n[1] * a, -n[1]];
  let open = 0;
  let inside = 0;
  for (let i = 0; i < RAYS; i++) {
    const r = Math.sqrt((i + 0.5) / RAYS);
    const angle = i * 2.39996323 + spin;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    const z = Math.sqrt(1 - r * r);
    const hit = trace(p[0], p[1], p[2], t[0] * x + u[0] * y + n[0] * z + 1e-9, t[1] * x + u[1] * y + n[1] * z + 1e-9, t[2] * x + u[2] * y + n[2] * z + 1e-9);
    if (hit === 0) open++;
    else if (hit < 0) inside++;
    else open += Math.min(1, (hit / 9) ** 2) * 0.6; // far walls still send some light back
  }
  return [open / RAYS, inside / RAYS];
}

if (!isMainThread) {
  const { tile, job, from, to } = workerData as { tile: number; job: "walls" | "ground"; from: number; to: number };
  const { solid } = TILES[tile]();
  const { position, normal, slot, index } = solid;
  const trace = tracer(position, index, (v) => !isFloor(slot[v]));
  const out = new Float32Array(to - from);
  if (job === "walls") {
    for (let i = from; i < to; i++) {
      if (isGround(slot[i])) {
        out[i - from] = 1;
        continue;
      }
      const n = [0, 1, 2].map((k) => normal[i * 3 + k]);
      const len = Math.hypot(...n) || 1;
      const dir = n.map((c) => c / len);
      const [open, inside] = openness(trace, [0, 1, 2].map((k) => position[i * 3 + k] + dir[k] * 0.015), dir, 0);
      out[i - from] = inside > 0.55 ? -1 : open / Math.max(0.2, 1 - inside);
    }
  } else {
    const floor = tracer(position, index, (v) => isGround(slot[v]));
    for (let i = from; i < to; i++) {
      const x = (((i % SIZE) + 0.5) / SIZE - 0.5) * 8.2;
      const z = ((Math.floor(i / SIZE) + 0.5) / SIZE - 0.5) * 8.2;
      const down = floor(x, 20, z, 1e-9, -1, 1e-9);
      const y = down ? 20 - Math.abs(down) : 0;
      const [open, inside] = openness(trace, [x, y + 0.012, z], [0, 1, 0], ((i % 4) * 4 + (Math.floor(i / SIZE) % 4)) * 0.3927);
      out[i - from] = inside > 0.3 ? -1 : open;
    }
  }
  parentPort!.postMessage(out);
} else {
  const start = performance.now();
  const threads = Math.max(2, availableParallelism() - 1);
  const jobs = TILES.flatMap((make, tile) => {
    const count = make().solid.slot.length;
    const half = (SIZE * SIZE) / 2; // the back half is a mirror of the front
    const cut = (job: "walls" | "ground", a: number, b: number, parts: number) =>
      Array.from({ length: parts }, (_, i) => ({ tile, job, from: Math.floor(a + ((b - a) * i) / parts), to: Math.floor(a + ((b - a) * (i + 1)) / parts) }));
    return [...cut("walls", 0, count, 6), ...cut("ground", half, half * 2, 6)];
  });
  const results: Float32Array[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: threads }, async () => {
      while (next < jobs.length) {
        const i = next++;
        results[i] = await new Promise((done, fail) => new Worker(new URL(import.meta.url), { workerData: jobs[i] }).once("message", done).once("error", fail));
      }
    }),
  );

  const sky = TILES.map((make, tile) => {
    const { solid } = make();
    const values = results.filter((_, i) => jobs[i].tile === tile && jobs[i].job === "walls").flatMap((r) => [...r]);
    // Corners hidden inside other parts take the light of the corners they connect to
    for (let pass = 0; pass < 3; pass++) {
      const sum = new Map<number, [number, number]>();
      for (let i = 0; i < solid.index.length; i += 3) {
        const t = solid.index.slice(i, i + 3);
        for (const a of t) {
          if (values[a] >= 0) continue;
          for (const b of t) {
            if (values[b] < 0) continue;
            const s = sum.get(a) ?? [0, 0];
            sum.set(a, [s[0] + values[b], s[1] + 1]);
          }
        }
      }
      sum.forEach(([s, c], a) => (values[a] = (s / c) * 0.8));
    }
    return Uint8Array.from(values, (v) => Math.round((Math.max(0, Math.min(1, v)) * 255) / 9) * 9);
  });

  const picture = Buffer.alloc(SIZE * 3 * SIZE);
  TILES.forEach((_, tile) => {
    let grid = Float32Array.from(results.filter((_, i) => jobs[i].tile === tile && jobs[i].job === "ground").flatMap((r) => [...r]));
    const rows = SIZE / 2;
    const at = (g: Float32Array, x: number, y: number) => (x < 0 || x >= SIZE || y >= rows ? -1 : g[(y < 0 ? -1 - y : y) * SIZE + x]);
    // Fill the area under buildings from the outside, then soften the ray pattern
    for (let pass = 0; pass < 12; pass++) {
      grid = grid.map((v, i) => {
        if (v >= 0) return v;
        const near = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => at(grid, (i % SIZE) + dx, Math.floor(i / SIZE) + dy))).filter((g) => g >= 0);
        return near.length ? near.reduce((a, b) => a + b) / near.length : v;
      });
    }
    const reach = [-2, -1, 0, 1, 2];
    const soft = grid.map((_, i) => {
      const near = reach.flatMap((dy) => reach.map((dx) => at(grid, (i % SIZE) + dx, Math.floor(i / SIZE) + dy))).filter((g) => g >= 0);
      return near.length ? near.reduce((a, b) => a + b) / near.length : 0.4;
    });
    soft.forEach((v, i) => {
      const value = Math.round(Math.max(0, Math.min(1, v)) * 255);
      const x = tile * SIZE + (i % SIZE);
      const y = Math.floor(i / SIZE);
      picture[(rows + y) * SIZE * 3 + x] = value;
      picture[(rows - 1 - y) * SIZE * 3 + x] = value;
    });
  });
  const { default: sharp } = await import("sharp");
  const webp = await sharp(picture, { raw: { width: SIZE * 3, height: SIZE, channels: 1 } }).webp({ quality: 82 }).toBuffer();

  const file = `// Generated by scripts/bake-light.mts. Do not edit by hand.
const SKY = ${JSON.stringify(sky.map((s) => Buffer.from(s.map((v) => v / 9)).toString("base64")))};
const GROUND = "data:image/webp;base64,${webp.toString("base64")}";

/** Soft light that was traced once, offline: a value per vertex, and a picture of the ground. */
export async function loadLight() {
  const sky = SKY.map((text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0) * 9));
  const ground = new Image();
  ground.src = GROUND;
  await ground.decode();
  return { sky, ground };
}
`;
  writeFileSync(new URL("../lib/city/light.ts", import.meta.url), file);
  console.log(`vertices ${sky.map((s) => s.length).join(" + ")}, ground ${webp.length} bytes, file ${file.length} bytes, ${((performance.now() - start) / 1000).toFixed(1)} s`);
}
