// A small mesh builder for the city model. It only writes plain arrays, so the same code runs in the
// browser and in the Node script that bakes the ambient light (scripts/bake-light.mts).

/** Point on an outline, with its outward normal. */
export type Edge = readonly [x: number, z: number, nx: number, nz: number];
/** Point on a turned profile: radius, height, and the normal in that plane. */
export type Turn = readonly [r: number, y: number, nr: number, ny: number];

/** Column-major 3x3 rotation followed by a translation. */
type Frame = readonly number[];
const HOME: Frame = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];

const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
] as const;

export class Solid {
  readonly position: number[] = [];
  readonly normal: number[] = [];
  /** Palette slot of each vertex. */
  readonly slot: number[] = [];
  readonly index: number[] = [];
  private frame: Frame = HOME;

  /** Draw inside a moved, turned (around y) and tilted (around x) frame. */
  place(x: number, y: number, z: number, turn: number, draw: () => void, tilt = 0) {
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    const k = Math.cos(tilt);
    const t = Math.sin(tilt);
    this.within([c, 0, -s, s * t, k, c * t, s * k, -t, c * k, x, y, z], draw);
  }

  /** Draw twice: once for the front and once mirrored for the back. The city is symmetric, so it can face either way. */
  both(draw: () => void) {
    draw();
    this.within([1, 0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 0], draw);
  }

  private within(m: Frame, draw: () => void) {
    const p = this.frame;
    const out: number[] = [];
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 3; row++) {
        let v = p[row] * m[col * 3] + p[row + 3] * m[col * 3 + 1] + p[row + 6] * m[col * 3 + 2];
        if (col === 3) v += p[row + 9];
        out.push(v);
      }
    }
    this.frame = out;
    draw();
    this.frame = p;
  }

  private vertex(x: number, y: number, z: number, nx: number, ny: number, nz: number, slot: number) {
    const f = this.frame;
    for (let r = 0; r < 3; r++) this.position.push(f[r] * x + f[r + 3] * y + f[r + 6] * z + f[r + 9]);
    for (let r = 0; r < 3; r++) this.normal.push(f[r] * nx + f[r + 3] * ny + f[r + 6] * nz);
    this.slot.push(slot);
    return this.slot.length - 1;
  }

  /** Adds a triangle and turns it to face its own normals, so mirrored frames need no special care. */
  private face(a: number, b: number, c: number) {
    const p = this.position;
    const n = this.normal;
    const e = (i: number, j: number, k: number) => p[j * 3 + k] - p[i * 3 + k];
    let facing = 0;
    for (let k = 0; k < 3; k++) {
      const u = (k + 1) % 3;
      const v = (k + 2) % 3;
      const cross = e(a, b, u) * e(a, c, v) - e(a, b, v) * e(a, c, u);
      facing += cross * (n[a * 3 + k] + n[b * 3 + k] + n[c * 3 + k]);
    }
    if (facing < 0) this.index.push(a, c, b);
    else this.index.push(a, b, c);
  }

  private quad(a: number, b: number, c: number, d: number) {
    this.face(a, b, c);
    this.face(a, c, d);
  }

  /** Box with softened edges. x and z are the centre, y is the base. The base itself is never seen, so it is left out. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, slot: number, bevel = 0.03) {
    const hx = w / 2;
    const hz = d / 2;
    const b = Math.min(bevel, hx, hz, h);
    const top = CORNERS.map(([sx, sz]) => this.vertex(x + sx * (hx - b), y + h, z + sz * (hz - b), 0, 1, 0, slot));
    const sides = CORNERS.map(([sx, sz], i) => {
      const [tx, tz] = CORNERS[(i + 1) % 4];
      const nx = (sx + tx) / 2;
      const nz = (sz + tz) / 2;
      const at = (cx: number, cz: number, py: number) =>
        this.vertex(x + (nx ? nx * hx : cx * (hx - b)), py, z + (nz ? nz * hz : cz * (hz - b)), nx, 0, nz, slot);
      return [at(sx, sz, y), at(tx, tz, y), at(tx, tz, y + h - b), at(sx, sz, y + h - b)] as const;
    });
    this.quad(top[0], top[1], top[2], top[3]);
    sides.forEach((s, i) => {
      const next = sides[(i + 1) % 4];
      const j = (i + 1) % 4;
      this.quad(s[0], s[1], s[2], s[3]);
      this.quad(top[i], top[j], s[2], s[3]);
      this.quad(s[1], next[0], next[3], s[2]);
      this.face(s[2], next[3], top[j]);
    });
  }

  /** Flat wall facing +z, split into a grid so baked light can vary across it. */
  wall(x0: number, x1: number, y0: number, y1: number, z: number, slot: number, nx = 1, ny = 1) {
    const at: number[] = [];
    for (let j = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++) {
        at.push(this.vertex(x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny, z, 0, 0, 1, slot));
      }
    }
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * (nx + 1) + i;
        this.quad(at[k], at[k + 1], at[k + nx + 2], at[k + nx + 1]);
      }
    }
  }

  /** Flat rectangle facing up, for paint, paper lines and paths. */
  mat(x: number, y: number, z: number, w: number, d: number, slot: number) {
    const v = CORNERS.map(([sx, sz]) => this.vertex(x + (sx * w) / 2, y, z + (sz * d) / 2, 0, 1, 0, slot));
    this.quad(v[0], v[1], v[2], v[3]);
  }

  /** Framed window facing +z: a real frame with depth, and the glass set back inside it. */
  window(x: number, y: number, z: number, w: number, h: number, frame: number, glass: number, border = 0.05, depth = 0.07) {
    const hw = w / 2;
    const ring = (inset: number, pz: number, normal: (i: number) => readonly [number, number, number], slot: number) =>
      CORNERS.map(([sx, sy], i) => {
        const n = normal(i);
        return this.vertex(x + sx * (hw - inset), y + h / 2 + sy * (h / 2 - inset), pz, n[0], n[1], n[2], slot);
      });
    const front = () => [0, 0, 1] as const;
    const outer = ring(0, z + depth, front, frame);
    const inner = ring(border, z + depth, front, frame);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.quad(outer[i], outer[j], inner[j], inner[i]);
      const [sx, sy] = CORNERS[i];
      const [tx, ty] = CORNERS[j];
      const nx = (sx + tx) / 2;
      const ny = (sy + ty) / 2;
      const edge = (inset: number, from: number, to: number, dir: number) => {
        const at = (cx: number, cy: number, pz: number) =>
          this.vertex(x + cx * (hw - inset), y + h / 2 + cy * (h / 2 - inset), pz, nx * dir, ny * dir, 0, frame);
        this.quad(at(sx, sy, from), at(tx, ty, from), at(tx, ty, to), at(sx, sy, to));
      };
      edge(0, z, z + depth, 1);
      edge(border, z + 0.012, z + depth, -1);
    }
    const pane = ring(border, z + 0.012, front, glass);
    this.quad(pane[0], pane[1], pane[2], pane[3]);
  }

  /** Turned shape around a vertical axis. */
  lathe(x: number, y: number, z: number, profile: readonly Turn[], slot: number, seg = 16) {
    let before: number[] = [];
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const ring = profile.map(([r, py, nr, ny]) => this.vertex(x + r * c, y + py, z + r * s, nr * c, ny, nr * s, slot));
      if (i) {
        for (let k = 0; k + 1 < ring.length; k++) {
          if (profile[k][0] > 0) this.face(before[k], ring[k], ring[k + 1]);
          if (profile[k + 1][0] > 0) this.face(before[k], ring[k + 1], before[k + 1]);
        }
      }
      before = ring;
    }
  }

  cylinder(x: number, y: number, z: number, r: number, h: number, slot: number, seg = 16, bevel = 0.03) {
    const b = Math.min(bevel, r, h);
    this.lathe(x, y, z, [[r, 0, 1, 0], [r, h - b, 1, 0], [r - b, h, 0, 1], [0, h, 0, 1]], slot, seg);
  }

  ball(x: number, y: number, z: number, r: number, slot: number, stretch = 1, seg = 14) {
    const rings = 7;
    const profile = Array.from({ length: rings + 1 }, (_, i): Turn => {
      const a = -Math.PI / 2 + (i / rings) * Math.PI;
      return [i % rings ? Math.cos(a) * r : 0, (Math.sin(a) + 1) * r * stretch, Math.cos(a), Math.sin(a)];
    });
    this.lathe(x, y, z, profile, slot, seg);
  }

  /** Solid plate from a convex outline, with a softened top edge. */
  plate(outline: readonly Edge[], y0: number, y1: number, top: number, side: number, bevel = 0.04) {
    const centre = this.vertex(0, y1, 0, 0, 1, 0, top);
    const rows = outline.map(([x, z, nx, nz]) => [
      this.vertex(x - nx * bevel, y1, z - nz * bevel, 0, 1, 0, top),
      this.vertex(x - nx * bevel, y1, z - nz * bevel, 0, 1, 0, side),
      this.vertex(x, y1 - bevel, z, nx, 0, nz, side),
      this.vertex(x, y0, z, nx, 0, nz, side),
    ]);
    rows.forEach((a, i) => {
      const b = rows[(i + 1) % rows.length];
      this.face(centre, a[0], b[0]);
      this.quad(a[1], b[1], b[2], a[2]);
      this.quad(a[2], b[2], b[3], a[3]);
    });
  }

  /** Raised strip that follows a closed or open path on the ground. */
  strip(path: readonly Edge[], half: number, y0: number, y1: number, slot: number, closed = true) {
    const rows = path.map(([x, z, nx, nz]) => {
      const out = [x + nx * half, z + nz * half] as const;
      const inn = [x - nx * half, z - nz * half] as const;
      return [
        this.vertex(out[0], y0, out[1], nx, 0, nz, slot),
        this.vertex(out[0], y1, out[1], nx * 0.5, 0.87, nz * 0.5, slot),
        this.vertex(inn[0], y1, inn[1], -nx * 0.5, 0.87, -nz * 0.5, slot),
        this.vertex(inn[0], y0, inn[1], -nx, 0, -nz, slot),
      ];
    });
    const last = closed ? rows.length : rows.length - 1;
    for (let i = 0; i < last; i++) {
      const a = rows[i];
      const b = rows[(i + 1) % rows.length];
      for (let k = 0; k < 3; k++) this.quad(a[k], b[k], b[k + 1], a[k + 1]);
    }
  }

  /** Barrel roof along x: an arch of the given half width and rise, between two angles (0 to 1 across the arch). */
  vault(x0: number, x1: number, y: number, half: number, rise: number, slot: number, from = 0, to = 1, seg = 20, nx = 1) {
    const rows: number[][] = [];
    for (let i = 0; i <= seg; i++) {
      const a = (from + ((to - from) * i) / seg) * Math.PI;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const len = Math.hypot(c * rise, s * half);
      const row: number[] = [];
      for (let k = 0; k <= nx; k++) {
        row.push(this.vertex(x0 + ((x1 - x0) * k) / nx, y + s * rise, c * half, 0, (s * half) / len, (c * rise) / len, slot));
      }
      if (i) for (let k = 0; k < nx; k++) this.quad(rows[i - 1][k], rows[i - 1][k + 1], row[k + 1], row[k]);
      rows.push(row);
    }
  }

  /** Flat half ellipse facing +z, with an optional straight part below it: arched windows and gable ends. */
  arch(x: number, y: number, z: number, half: number, rise: number, foot: number, slot: number, seg = 14) {
    const mid = this.vertex(x, y + foot, z, 0, 0, 1, slot);
    let before = this.vertex(x + half, y + foot, z, 0, 0, 1, slot);
    const right = before;
    for (let i = 1; i <= seg; i++) {
      const a = (i / seg) * Math.PI;
      const next = this.vertex(x + Math.cos(a) * half, y + foot + Math.sin(a) * rise, z, 0, 0, 1, slot);
      this.face(mid, before, next);
      before = next;
    }
    if (foot > 0) {
      const a = this.vertex(x - half, y, z, 0, 0, 1, slot);
      const b = this.vertex(x + half, y, z, 0, 0, 1, slot);
      this.quad(a, b, right, before);
    }
  }

  /** Straight bar on a wall facing +z, between two points: mullions, clock marks, clock hands. */
  beam(x0: number, y0: number, x1: number, y1: number, z: number, width: number, depth: number, slot: number) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / len;
    const uy = (y1 - y0) / len;
    const h = width / 2;
    const side = (nx: number, ny: number, ax: number, ay: number, bx: number, by: number) => {
      this.quad(
        this.vertex(ax, ay, z, nx, ny, 0, slot),
        this.vertex(bx, by, z, nx, ny, 0, slot),
        this.vertex(bx, by, z + depth, nx, ny, 0, slot),
        this.vertex(ax, ay, z + depth, nx, ny, 0, slot),
      );
    };
    const p = [
      [x0 - uy * h, y0 + ux * h],
      [x1 - uy * h, y1 + ux * h],
      [x1 + uy * h, y1 - ux * h],
      [x0 + uy * h, y0 - ux * h],
    ] as const;
    const v = p.map(([x, y]) => this.vertex(x, y, z + depth, 0, 0, 1, slot));
    this.quad(v[0], v[1], v[2], v[3]);
    side(-uy, ux, p[0][0], p[0][1], p[1][0], p[1][1]);
    side(uy, -ux, p[3][0], p[3][1], p[2][0], p[2][1]);
    side(ux, uy, p[1][0], p[1][1], p[2][0], p[2][1]);
    side(-ux, -uy, p[0][0], p[0][1], p[3][0], p[3][1]);
  }

  /** Raised ring or arch on a wall facing +z, with a rounded front edge. Angles go from 0 to 1 over half a turn. */
  ring(x: number, y: number, z: number, rx: number, ry: number, thick: number, depth: number, slot: number, from = 0, to = 2, seg = 40) {
    const b = Math.min(thick, depth) * 0.3;
    let before: number[] = [];
    for (let i = 0; i <= seg; i++) {
      const a = (from + ((to - from) * i) / seg) * Math.PI;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const at = (inset: number, pz: number, n: number, nz: number) =>
        this.vertex(x + c * (rx - inset), y + s * (ry - inset), z + pz, c * n, s * n, nz, slot);
      const row = [at(0, 0, 1, 0), at(0, depth - b, 1, 0), at(b, depth, 0, 1), at(thick - b, depth, 0, 1), at(thick, depth - b, -1, 0), at(thick, 0, -1, 0)];
      if (i) for (let k = 0; k < 5; k++) this.quad(before[k], row[k], row[k + 1], before[k + 1]);
      before = row;
    }
  }
}

/** Closed outline with rounded corners. Points must run in one direction around a convex shape. */
export function rounded(points: readonly (readonly [number, number])[], radius: number, step = 0.2, spacing = Infinity): Edge[] {
  const out: Edge[] = [];
  const n = points.length;
  const area = points.reduce((sum, [x, z], i) => {
    const [u, v] = points[(i + 1) % n];
    return sum + x * v - u * z;
  }, 0);
  const side = area > 0 ? 1 : -1;
  points.forEach(([x, z], i) => {
    const [px, pz] = points[(i + n - 1) % n];
    const [qx, qz] = points[(i + 1) % n];
    const inLen = Math.hypot(x - px, z - pz);
    const outLen = Math.hypot(qx - x, qz - z);
    const ax = (x - px) / inLen;
    const az = (z - pz) / inLen;
    const bx = (qx - x) / outLen;
    const bz = (qz - z) / outLen;
    const bend = Math.acos(Math.max(-1, Math.min(1, ax * bx + az * bz)));
    const cut = Math.min(radius * Math.tan(bend / 2), inLen / 2, outLen / 2);
    const r = cut / Math.tan(bend / 2);
    const nx = az * side;
    const nz = -ax * side;
    const cx = x - ax * cut - nx * r;
    const cz = z - az * cut - nz * r;
    const steps = Math.max(1, Math.ceil(bend / step));
    // Long straight parts get extra points when something has to travel along the outline.
    const last = out[out.length - 1];
    const fill = (from: Edge, tx: number, tz: number) => {
      const len = Math.hypot(tx - from[0], tz - from[1]);
      const count = Math.floor(len / spacing);
      for (let k = 1; k < count; k++) out.push([from[0] + ((tx - from[0]) * k) / count, from[1] + ((tz - from[1]) * k) / count, nx, nz]);
    };
    if (last && spacing !== Infinity) fill(last, x - ax * cut, z - az * cut);
    for (let k = 0; k <= steps; k++) {
      const a = (bend * k * side) / steps;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const mx = nx * c - nz * s;
      const mz = nx * s + nz * c;
      out.push([cx + mx * r, cz + mz * r, mx, mz]);
    }
    if (i === n - 1 && spacing !== Infinity) {
      const first = out[0];
      const ex = (first[0] - out[out.length - 1][0]) as number;
      const ez = (first[1] - out[out.length - 1][1]) as number;
      const len = Math.hypot(ex, ez);
      const count = Math.floor(len / spacing);
      const from = out[out.length - 1];
      for (let k = 1; k < count; k++) out.push([from[0] + (ex * k) / count, from[1] + (ez * k) / count, from[2], from[3]]);
    }
  });
  return out;
}

export const rectangle = (hx: number, hz: number) =>
  [
    [-hx, -hz],
    [hx, -hz],
    [hx, hz],
    [-hx, hz],
  ] as const;
